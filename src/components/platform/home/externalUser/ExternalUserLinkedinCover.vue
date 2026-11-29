<template>
  <div>
    <div class="q-ma-md">
      <div class="external-user-most-common-questions-card-title">
        100 CAPAS PARA LINKEDIN
      </div>
      <div class="row col-12">
        <div class="q-my-md col-9">
          Tenha um perfil de Linkedin muito mais bonito e profissional com
          nossas capas.
          <div v-if="!mobile" class="q-my-sm">
            <q-btn
              color="secondary"
              label="ACESSAR AGORA MESMO"
              @click="downloadFile()"
            />
          </div>
          <div v-if="mobile" class="q-my-md">
            <q-btn
              color="secondary"
              label="ACESSAR AGORA MESMO"
              @click="downloadFile()"
            />
          </div>
        </div>
        <img
          v-if="!mobile"
          class="external-user-most-common-questions-card-img col-3"
          src="./../../../../assets/imgs/linkedin_icon.png"
        />
        <img
          v-if="mobile"
          class="external-user-most-common-questions-card-img col-3"
          src="./../../../../assets/imgs/linkedin_icon.png"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { downloadFileFromPublic } from "../../../../utils/downloadFile";
import { saveCrud } from "../../../../components/general/crud/utils/saveCrud";

export default {
  data() {
    return {
      mobile: false,
    };
  },
  mounted() {
    this.mobile = window.mobileAndTabletCheck();
  },
  methods: {
    downloadFile: function () {
      downloadFileFromPublic("Capas.zip");
      saveCrud("clicks", {
        name: "Capas de Linkedin",
      });
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.external-user-linkedin-cover-card-title,
.external-user-most-common-questions-card-title {
  @include vu-card-title;
}

.external-user-linkedin-cover-card-img,
.external-user-most-common-questions-card-img {
  height: 100px;
  margin: 10px auto;
  object-fit: contain;
}
</style>
