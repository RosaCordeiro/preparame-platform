<template>
  <div class="home-user-engagement">
    <p class="home-user-engagement__lead">
      O que você gostaria de fazer hoje?
    </p>
    <div class="home-user-engagement__actions">
      <q-btn
        outline
        class="home-user-engagement__btn home-user-engagement__btn--fortune"
        :label="fortuneButtonLabel"
        :disable="!fortuneAvailable"
        :loading="fortuneLoading"
        @click="openFortune"
      />
      <q-btn
        class="home-user-engagement__btn home-user-engagement__btn--job"
        label="Me Recoloquei"
        @click="employmentOpen = true"
      />
      <q-btn
        outline
        class="home-user-engagement__btn home-user-engagement__btn--biz"
        label="Estou Empreendendo"
        @click="entrepreneurshipOpen = true"
      />
    </div>

    <FortuneCookieDialog
      :value="fortuneOpen"
      :phrase="fortunePhrase"
      @input="fortuneOpen = $event"
    />

    <DeclareEmploymentDialog
      :value="employmentOpen"
      @input="employmentOpen = $event"
      @success="onEmploymentSuccess"
    />

    <DeclareEntrepreneurshipDialog
      :value="entrepreneurshipOpen"
      @input="entrepreneurshipOpen = $event"
      @success="onEntrepreneurshipSuccess"
    />
  </div>
</template>

<script>
import axios from "axios";
import { baseApiUrl, showError, showSuccess } from "src/global";
import FortuneCookieDialog from "./FortuneCookieDialog.vue";
import DeclareEmploymentDialog from "./DeclareEmploymentDialog.vue";
import DeclareEntrepreneurshipDialog from "./DeclareEntrepreneurshipDialog.vue";

export default {
  name: "HomeUserEngagementActions",
  components: {
    FortuneCookieDialog,
    DeclareEmploymentDialog,
    DeclareEntrepreneurshipDialog,
  },
  data() {
    return {
      fortuneAvailable: false,
      fortuneReason: null,
      fortuneMessage: "",
      fortuneLoading: false,
      fortuneOpen: false,
      fortunePhrase: "",
      employmentOpen: false,
      entrepreneurshipOpen: false,
      statusLoaded: false,
    };
  },
  computed: {
    fortuneButtonLabel() {
      if (!this.statusLoaded) {
        return "Biscoito da Sorte";
      }
      if (this.fortuneAvailable) {
        return "Biscoito da Sorte";
      }
      if (this.fortuneReason === "ALREADY_OPENED") {
        return this.fortuneMessage || "Amanhã tem mais sorte";
      }
      return this.fortuneMessage || "Indisponível";
    },
  },
  mounted() {
    this.fetchFortuneStatus();
  },
  methods: {
    authHeaders() {
      return {
        authorization: `Bearer ${localStorage.getItem("token")}`,
      };
    },
    async fetchFortuneStatus() {
      try {
        const { data } = await axios({
          method: "GET",
          url: `${baseApiUrl}/fortune-cookie/status`,
          headers: this.authHeaders(),
        });
        this.fortuneAvailable = !!data.available;
        this.fortuneReason = data.reason || null;
        this.fortuneMessage = data.message || "";
      } catch (error) {
        this.fortuneAvailable = false;
        this.fortuneReason = "ERROR";
        this.fortuneMessage = "Indisponível";
        showError(error);
      } finally {
        this.statusLoaded = true;
      }
    },
    async openFortune() {
      if (!this.fortuneAvailable || this.fortuneLoading) {
        return;
      }
      this.fortuneLoading = true;
      try {
        const { data } = await axios({
          method: "POST",
          url: `${baseApiUrl}/fortune-cookie/open`,
          headers: this.authHeaders(),
          data: {},
        });
        this.fortunePhrase =
          (data.phrase && data.phrase.text) || data.text || "";
        this.fortuneAvailable = false;
        this.fortuneReason = "ALREADY_OPENED";
        this.fortuneMessage = "Amanhã tem mais sorte";
        this.fortuneOpen = true;
      } catch (error) {
        const status = error.response && error.response.status;
        if (status === 409) {
          this.fortuneAvailable = false;
          this.fortuneReason = "ALREADY_OPENED";
          this.fortuneMessage = "Amanhã tem mais sorte";
        } else if (status === 400) {
          this.fortuneAvailable = false;
          this.fortuneReason = "NO_ACTIVE_PHRASES";
          this.fortuneMessage = "Indisponível";
        }
        showError(error);
      } finally {
        this.fortuneLoading = false;
      }
    },
    onEmploymentSuccess() {
      showSuccess("Parabéns pela recolocação!");
    },
    onEntrepreneurshipSuccess() {
      showSuccess("Parabéns pelo empreendimento!");
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.home-user-engagement {
  width: 100%;
  margin-top: 12px;

  &__lead {
    @include vu-body;
    font-weight: 600;
    color: $vu-texto-forte;
    margin: 0 0 10px;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__btn {
    font-family: $vu-font;
    font-weight: 700;
    text-transform: none;
    border-radius: 8px;

    &--fortune {
      color: #d97706 !important;
      border-color: #f59e0b !important;
    }

    &--job {
      @include vu-btn-primary;
    }

    &--biz {
      color: $vu-azul !important;
      border-color: $vu-borda !important;
    }
  }
}
</style>
