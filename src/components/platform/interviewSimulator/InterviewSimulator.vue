<template>
  <q-page class="simulator-page">
    <Breadcrumbs :breadcrumbs="breadcrumbs" class="simulator-breadcrumbs" />

    <div v-if="expired" class="simulator-card simulator-card--message">
      <h1 class="simulator-message-title">Simulador indisponível</h1>
      <p class="simulator-text">
        O uso do Simulador de Entrevista está expirado. Caso necessite, contrate
        mais dias para continuar seu uso.
      </p>
      <div class="simulator-message-actions">
        <q-btn
          class="simulator-btn-primary"
          label="Voltar para a apresentação"
          unelevated
          no-caps
          @click="goToPresentation()"
        />
        <q-btn
          class="simulator-btn-ghost"
          label="Ir para o início"
          unelevated
          no-caps
          @click="goHome()"
        />
      </div>
    </div>

    <div v-else-if="simulatorVideos.length > 0" class="simulator-card">
      <div class="simulator-progress">
        <div
          class="simulator-progress-bar"
          :style="{ width: `${interviewPercent}%` }"
        ></div>
      </div>

      <div class="simulator-group">
        {{ simulatorVideosGroup[videoGroupNumber].name }}
      </div>
      <h1 class="simulator-question">
        {{ simulatorVideos[videoNumber].question }}
      </h1>

      <div class="simulator-videos">
        <video autoplay id="video" class="simulator-video"></video>
        <video
          class="simulator-video interview-simulator-video"
          controls
          autoplay
          controlsList="nodownload"
          oncontextmenu="return false;"
        >
          <source
            :src="simulatorVideos[videoNumber].linkVideo"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>
      </div>

      <div class="simulator-controls">
        <q-btn
          class="simulator-btn-ghost"
          label="Anterior"
          unelevated
          no-caps
          @click="priorVideo()"
        />
        <q-btn
          class="simulator-btn-ghost simulator-controls-tip"
          label="Apoio de resposta"
          icon="mdi-lightbulb-on-outline"
          unelevated
          no-caps
          @click="showTipDialog()"
        />
        <q-btn
          class="simulator-btn-primary"
          :label="
            videoNumber + 1 == simulatorVideos.length
              ? videoGroupNumber + 1 == simulatorVideosGroup.length
                ? 'Finalizar entrevista'
                : 'Finalizar grupo'
              : 'Próxima'
          "
          unelevated
          no-caps
          @click="
            videoNumber + 1 == simulatorVideos.length &&
            videoGroupNumber + 1 == simulatorVideosGroup.length
              ? showEndInterviewDialog()
              : nextVideo()
          "
        />
      </div>

      <q-dialog v-model="showTip">
        <q-card flat class="simulator-dialog">
          <h2 class="simulator-dialog-title">Apoio de resposta</h2>
          <div
            class="simulator-dialog-text"
            v-html="simulatorVideos[videoNumber].tip"
          ></div>
          <div class="simulator-dialog-actions">
            <q-btn
              class="simulator-dialog-btn"
              label="Estou pronto"
              unelevated
              no-caps
              @click="closeTipDialog()"
            />
          </div>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showQuestionNextGroup">
        <q-card flat class="simulator-dialog">
          <h2 class="simulator-dialog-title">Você finalizou parte da entrevista!</h2>
          <p class="simulator-dialog-text">
            Deseja continuar e seguir para as próximas questões?
          </p>
          <div class="simulator-dialog-actions">
            <q-btn
              class="simulator-dialog-btn"
              label="Estou pronto"
              unelevated
              no-caps
              @click="nextGroup()"
            />
          </div>
        </q-card>
      </q-dialog>

      <q-dialog v-model="showEndInterview">
        <q-card flat class="simulator-dialog">
          <h2 class="simulator-dialog-title">Você finalizou a nossa entrevista!</h2>
          <p class="simulator-dialog-text">
            Parabéns por chegar até aqui, continue a praticar para atingir a
            excelência.
          </p>
          <div class="simulator-dialog-actions">
            <q-btn
              class="simulator-dialog-btn"
              label="Finalizar"
              unelevated
              no-caps
              @click="endInterview()"
            />
          </div>
        </q-card>
      </q-dialog>

      <InterviewDialog ref="modal" />
    </div>

    <div v-else class="simulator-card simulator-card--message">
      <h1 class="simulator-message-title">Carregando simulador...</h1>
      <div class="simulator-message-actions">
        <q-btn
          class="simulator-btn-ghost"
          label="Ir para o início"
          unelevated
          no-caps
          @click="goHome()"
        />
      </div>
    </div>
  </q-page>
</template>

<script>
import { saveCrud } from "src/components/general/crud/utils/saveCrud";
import Breadcrumbs from "../../general/Breacrumbs.vue";
import { filterCrud } from "./../../general/crud/utils/filterCrud";
import InterviewDialog from "src/components/InterviewDialog.vue";

export default {
  components: {
    Breadcrumbs,
    InterviewDialog,
  },

  data() {
    return {
      simulatorVideos: [],
      expired: false,
      simulatorVideosGroup: [],
      showTip: false,
      showQuestionNextGroup: false,
      showEndInterview: false,
      interviewPercent: 0,
      videoNumber: 0,
      videoGroupNumber: 0,
      daysToExpirePeriodTest: 0,
      daysToExpireUse: 0,
      breadcrumbs: [
        {
          title: "Apresentação do Simulador de Entrevistas",
          to: "/interviewSimulatorPresentation",
        },
        {
          title: "Simulador de Entrevistas",
          to: "",
        },
      ],
      free: false,
    };
  },
  watch: {
    videoNumber: function () {
      this.saveProgress();
    },
    videoGroupNumber: function () {
      this.saveProgress();
    },
  },
  methods: {
    goHome: function () {
      this.$router.push({ path: "/platform" });
    },
    goToPresentation: function () {
      this.$router.push({ path: "/interviewSimulatorPresentation" });
    },
    checkExpiration: function () {
      this.daysToExpirePeriodTest =
        ((new Date() - new Date(localStorage.getItem("periodTest"))) /
          1000 /
          60 /
          60 /
          24) *
        -1;

      this.daysToExpireUse =
        ((new Date() - new Date(localStorage.getItem("expiresDate"))) /
          1000 /
          60 /
          60 /
          24) *
        -1;

      if (!(this.daysToExpireUse > 0) && !(this.daysToExpirePeriodTest > 0)) {
        this.expired = true;
      }
    },
    showTipDialog: function () {
      this.pauseVideo();

      console.log(this.videoGroupNumber);
      console.log(this.videoNumber);

      if (this.free) {
        if (this.videoGroupNumber === 0 && this.videoNumber === 0) {
          this.showTip = true;
          return;
        }

        this.$refs.modal.show();

        return;
      }

      this.showTip = true;

      //this.loadTip();
    },
    closeTipDialog: function () {
      this.playVideo();

      this.showTip = false;
    },
    async showEndInterviewDialog() {
      this.showEndInterview = true;
    },
    async endInterview() {
      this.$router.push({ path: `/platform` });
    },
    async loadGroupVideos() {
      this.simulatorVideosGroup = await filterCrud(
        [],
        "products/simulatorVideosGroup"
      );
    },
    async loadVideos() {
      const filters = [
        {
          name: "simulatorVideosGroupId",
          model: this.simulatorVideosGroup[this.videoGroupNumber].id,
        },
      ];

      this.simulatorVideos = await filterCrud(
        filters,
        "products/simulatorVideos"
      );

      this.free = localStorage.getItem("expiresDate") === "null";

      /* if (actualDate < periodTest && !(expiresDate > periodTest)) {
        this.simulatorVideos.forEach((simulatorVideo) => {
          simulatorVideo.tip = "Dicas disponíveis apenas na versão paga.";
        });
      } */

      this.calculatePercent();

      setTimeout(() => {
        this.startVideo();
      }, 1000);
    },
    nextGroup() {
      this.videoGroupNumber = this.videoGroupNumber + 1;

      this.loadVideos();

      this.videoNumber = 0;
      this.showQuestionNextGroup = false;
    },
    nextVideo() {
      if (this.videoNumber + 1 < this.simulatorVideos.length) {
        this.videoNumber = this.videoNumber + 1;
      } else {
        if (this.videoGroupNumber + 1 < this.simulatorVideosGroup.length) {
          this.pauseVideo();

          this.showQuestionNextGroup = true;

          return;
        }
      }

      this.startVideo();
      this.calculatePercent();
    },
    priorVideo() {
      if (this.videoNumber > 0) {
        this.videoNumber = this.videoNumber - 1;
      } else {
        if (this.videoGroupNumber > 0) {
          this.videoGroupNumber = this.videoGroupNumber - 1;

          this.loadVideos();

          this.videoNumber = this.simulatorVideos.length - 1;

          return;
        }
      }

      this.startVideo();
      this.calculatePercent();
    },
    startVideo() {
      setTimeout(function () {
        var video = document.querySelector(".interview-simulator-video");

        if (video) {
          video.pause();

          video.load();
          video.play();
        }
      }, 1000);
    },
    pauseVideo() {
      var video = document.querySelector(".interview-simulator-video");

      video.pause();
    },
    playVideo() {
      var video = document.querySelector(".interview-simulator-video");

      video.play();
    },
    calculatePercent() {
      this.interviewPercent =
        ((this.videoNumber + 1) / this.simulatorVideos.length) * 100;
    },
    initiateWebCam() {
      const videoStartInterval = setInterval(() => {
        var video = document.getElementById("video");

        if (video) {
          clearInterval(videoStartInterval);

          setTimeout(() => {
            {
              var video = document.getElementById("video");

              if (navigator.mediaDevices.getUserMedia) {
                navigator.mediaDevices
                  .getUserMedia({
                    video: true,
                  })
                  .then(function (stream) {
                    video.srcObject = stream;
                  })
                  .catch(function (error) {
                    console.log(error);
                  });
              }
            }
          }, 1000);
        }
      }, 1000);
    },
    async getProgress() {
      const response = await filterCrud(
        [],
        "interview/" + localStorage.getItem("userId")
      );

      if (response === "") return;

      this.videoGroupNumber = response.group;
      this.videoNumber = response.video;
    },

    async saveProgress() {
      const body = {
        user_id: localStorage.getItem("userId"),
        group: this.videoGroupNumber,
        video: this.videoNumber,
      };

      const response = await saveCrud("interview", body, "post");
      console.log(response);
    },
  },
  async created() {
    this.checkExpiration();

    if (this.expired) {
      return;
    }

    await this.loadGroupVideos();
    this.loadVideos();
  },
  mounted() {
    if (this.expired) {
      return;
    }

    this.initiateWebCam();
    this.getProgress();
  },
};
</script>

<style lang="scss" scoped>
@import "../../../css/platform/visao-usuarios-tokens";

.simulator-page {
  min-height: 100%;
  padding: $vu-page-pad;
  font-family: $vu-font;
  color: $vu-texto;
  background: $vu-fundo;
}

.simulator-breadcrumbs {
  padding: 0 0 12px;
}

.simulator-card {
  @include vu-card;
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.simulator-card--message {
  max-width: 640px;
  margin: 0;
}

.simulator-message-title {
  @include vu-card-title;
  margin: 0 0 8px;
}

.simulator-text {
  @include vu-body;
  margin: 0 0 16px;
}

.simulator-message-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.simulator-progress {
  height: 8px;
  border-radius: 4px;
  background: $vu-borda;
  overflow: hidden;
  margin-bottom: 20px;
}

.simulator-progress-bar {
  height: 100%;
  border-radius: 4px;
  background: $vu-verde;
  transition: width 0.3s ease;
}

.simulator-group {
  font-size: 0.85rem;
  font-weight: 600;
  color: $vu-texto-suave;
  text-align: center;
}

.simulator-question {
  @include vu-section-title;
  margin: 4px 0 20px;
  text-align: center;
}

.simulator-videos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $vu-space;
}

.simulator-video {
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 55vh;
  border-radius: $vu-card-radius;
  background: $vu-texto-forte;
}

.simulator-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 220px));
  justify-content: space-between;
  gap: $vu-space;
  margin-top: 20px;
}

.simulator-btn-primary,
.simulator-dialog-btn {
  @include vu-btn-primary;
}

.simulator-btn-ghost {
  @include vu-btn-ghost;
}

.simulator-dialog {
  width: 560px;
  max-width: 92vw;
  padding: 24px;
  border-radius: $vu-card-radius;
  font-family: $vu-font;
}

.simulator-dialog-title {
  @include vu-section-title;
  margin-bottom: 12px;
}

.simulator-dialog-text {
  @include vu-body;
  margin: 0;
}

.simulator-dialog-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

@media screen and (max-width: $vu-bp-mobile) {
  .simulator-card {
    padding: $vu-space;
  }

  .simulator-videos {
    grid-template-columns: 1fr;
  }

  .simulator-video {
    max-height: 32vh;
  }

  .simulator-controls {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .simulator-controls-tip {
    grid-column: 1 / -1;
    order: 1;
  }
}
</style>
