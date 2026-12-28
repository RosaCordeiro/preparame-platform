<template>
  <div class="simulator-card-root">
    <div class="simulator-card-body">
      <div class="external-user-interview-simulator-card-title">
        Simulador de entrevista
      </div>
      <div class="row col-12 simulator-card-content">
        <div class="col-9">
          Simule uma entrevista com perguntas reais que você encontrará em suas
          próximas entrevistas.
          <div>
            <b><br />Perca o medo e aumente sua confiança!</b>
          </div>
          <div class="q-my-sm">
            <q-btn
              class="simulator-card-btn"
              label="Acessar simulador"
              unelevated
              no-caps
              @click="goURL()"
              :disable="expired"
            />
          </div>
        </div>
        <img
          class="external-user-interview-simulator-card-img col-3"
          src="./../../../../assets/imgs/mentorshipGirl.png"
        />
      </div>
    </div>

    <div
      v-if="expired"
      class="simulator-alert simulator-alert--expired"
    >
      O uso do Simulador de Entrevista está expirado. Caso necessite contrate
      mais dias para continuar seu uso.
    </div>
    <div
      v-else-if="expiring"
      class="simulator-alert simulator-alert--expiring"
    >
      <div v-if="daysToExpireUse > 0">
        {{
          `Faltam ${daysToExpireUse.toFixed(
            0
          )} dia(s) para o uso do seu Simulador de Entrevistas ser interrompido.`
        }}
      </div>
      <div v-else-if="daysToExpirePeriodTest > 0">
        {{
          `Faltam ${daysToExpirePeriodTest.toFixed(
            0
          )} dia(s) para o período de teste do seu Simulador de Entrevistas finalizar.`
        }}
      </div>
    </div>
  </div>
</template>

<script>
import { saveCrud } from "../../../../components/general/crud/utils/saveCrud";

export default {
  data() {
    return {
      mobile: false,
      daysToExpireUse: 0,
      daysToExpirePeriodTest: 0,
      expiring: false,
      expired: false,
    };
  },
  mounted() {
    this.mobile = window.mobileAndTabletCheck();

    this.daysToExpirePeriodTest =
      ((new Date() - new Date(localStorage.getItem("periodTest"))) /
        1000 /
        60 /
        60 /
        24) *
      -1;

    console.log(this.daysToExpirePeriodTest);

    this.daysToExpireUse =
      ((new Date() - new Date(localStorage.getItem("expiresDate"))) /
        1000 /
        60 /
        60 /
        24) *
      -1;

    console.log(this.daysToExpireUse);
    if (this.daysToExpireUse > 0) {
      this.expiring = this.daysToExpireUse < 7;
    } else if (this.daysToExpirePeriodTest > 0) {
      this.expiring = true;
    } else {
      this.expired = true;
    }
  },
  methods: {
    goURL: function () {
      this.$router.push({ path: `/interviewSimulator` });
      saveCrud("clicks", {
        name: "Simulador de entrevistas",
      });
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.simulator-card-root {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  height: 100%;
}

.simulator-card-body {
  @include vu-card;
  background: #fff;
  padding: $vu-space;
  flex: 1 1 auto;
}

.external-user-interview-simulator-card-title,
.external-user-most-common-questions-card-title,
.external-user-linkedin-cover-card-title {
  @include vu-card-title;
}

.simulator-card-btn {
  @include vu-btn-primary;
}

.simulator-card-content {
  margin-top: 8px;
  align-items: center;
}

.external-user-interview-simulator-card-img,
.external-user-most-common-questions-card-img,
.external-user-linkedin-cover-card-img {
  height: 100px;
  object-fit: contain;
}

.simulator-alert {
  border-radius: 6px;
  margin: 0;
  padding: 10px 12px;
  font-family: $vu-font;
  font-size: 0.85rem;
  line-height: 1.35;
}

.simulator-alert--expired {
  background: #f7f8fa;
  color: $vu-texto;
  border: 1px solid $vu-borda;
}

.simulator-alert--expiring {
  background: #fff8ef;
  color: #8a5a00;
  border: 1px solid #f0dfc0;
}
</style>
