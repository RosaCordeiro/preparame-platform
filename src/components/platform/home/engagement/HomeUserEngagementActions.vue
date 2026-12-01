<template>
  <div class="home-user-engagement">
    <div class="home-user-engagement__bar">
      <p class="home-user-engagement__lead">
        O que você gostaria de fazer hoje?
      </p>
      <div class="home-user-engagement__actions">
        <q-btn
          outline
          no-caps
          unelevated
          class="home-user-engagement__btn home-user-engagement__btn--fortune"
          :disable="!fortuneAvailable"
          :loading="fortuneLoading"
          @click="openFortune"
        >
          <q-icon name="mdi-cookie" size="18px" class="q-mr-sm" />
          <span>{{ fortuneButtonLabel }}</span>
        </q-btn>
        <q-btn
          no-caps
          unelevated
          class="home-user-engagement__btn home-user-engagement__btn--job"
          @click="employmentOpen = true"
        >
          <q-icon name="mdi-party-popper" size="18px" class="q-mr-sm" />
          <span>Me Recoloquei</span>
        </q-btn>
        <q-btn
          outline
          no-caps
          unelevated
          class="home-user-engagement__btn home-user-engagement__btn--biz"
          @click="entrepreneurshipOpen = true"
        >
          <q-icon name="mdi-rocket-launch-outline" size="18px" class="q-mr-sm" />
          <span>Estou Empreendendo</span>
        </q-btn>
      </div>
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
  margin-top: 16px;

  &__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__lead {
    margin: 0;
    font-family: $vu-font;
    font-size: 0.95rem;
    font-weight: 500;
    color: $vu-texto-suave;
    letter-spacing: -0.01em;
  }

  &__actions {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 2px;
  }

  &__btn {
    font-family: $vu-font !important;
    font-weight: 600 !important;
    font-size: 0.875rem !important;
    line-height: 1.2 !important;
    border-radius: 12px !important;
    padding: 0 14px !important;
    min-height: 40px !important;
    white-space: nowrap;
    transition: background-color 0.15s ease, border-color 0.15s ease,
      color 0.15s ease, box-shadow 0.15s ease;

    &--fortune {
      color: #d97706 !important;
      border: 1px solid #f59e0b !important;
      background: #fff !important;

      &:hover:not(.disabled) {
        background: #fffbeb !important;
      }

      &.disabled,
      &[disabled] {
        opacity: 1 !important;
        color: #b45309 !important;
        border-color: #fbbf24 !important;
        background: #fffbeb !important;
      }
    }

    &--job {
      background: $vu-verde !important;
      color: #fff !important;
      border: 1px solid transparent !important;

      &:hover {
        filter: brightness(0.96);
        box-shadow: 0 4px 12px rgba(21, 170, 124, 0.28);
      }
    }

    &--biz {
      color: $vu-azul !important;
      border: 1px solid rgba(26, 39, 183, 0.35) !important;
      background: #fff !important;

      &:hover {
        background: rgba(26, 39, 183, 0.06) !important;
      }
    }
  }
}

@media screen and (max-width: $vu-bp-mobile) {
  .home-user-engagement {
    &__bar {
      flex-direction: column;
      align-items: stretch;
    }

    &__actions {
      width: 100%;
    }

    &__btn {
      flex: 1 1 auto;
    }
  }
}
</style>
