<template>
  <q-page class="simulator-page">
    <Breadcrumbs :breadcrumbs="breadcrumbs" class="simulator-breadcrumbs" />
    <h1 class="simulator-page-title">Simulação de entrevista</h1>

    <div v-if="expired" class="simulator-notice simulator-notice--expired">
      O uso do Simulador de Entrevista está expirado. Caso necessite contrate
      mais dias para continuar seu uso.
    </div>
    <div v-else-if="expiring" class="simulator-notice simulator-notice--expiring">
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

    <div class="simulator-intro">
      <div v-if="!expired" class="simulator-intro-info">
        <h2 class="simulator-intro-title">Comece uma simulação de entrevista</h2>
        <p class="simulator-intro-text">
          Inicie uma videochamada de 50 minutos para
          <b>simular uma entrevista de emprego</b> com nossa inteligência
          artificial. Iremos te orientar ao longo de todo processo para que você
          se sinta seguro e confiante para avançar as etapas da entrevista!
        </p>
        <q-btn
          class="simulator-intro-btn"
          label="Começar"
          unelevated
          no-caps
          @click="goURL()"
        />
      </div>
      <p v-else class="simulator-intro-text">
        Ops, parece que você não tem acesso a esse produto. Caso tenha algum
        problema favor entrar em contato.
      </p>
      <img
        v-if="!expired"
        class="simulator-intro-img"
        src="../../../assets/imgs/mentorshipGirl.png"
        alt=""
      />
    </div>
  </q-page>
</template>

<script>
import Breadcrumbs from "../../general/Breacrumbs.vue";

export default {
  data() {
    return {
      daysToExpirePeriodTest: 0,
      daysToExpireUse: 0,
      expiring: false,
      expired: false,
      breadcrumbs: [
        {
          title: "Apresentação do Simulador de Entrevistas",
          to: "",
        },
      ],
      free: false,
    };
  },
  components: {
    Breadcrumbs,
  },
  mounted() {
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

    if (this.daysToExpireUse > 0) {
      this.expiring = this.daysToExpireUse < 7;
    } else if (this.daysToExpirePeriodTest > 0) {
      this.expiring = true;
    } else {
      this.expired = true;
    }
  },
  methods: {
    goURL() {
      this.$router.push({ path: `/${"interviewSimulator"}` });
    },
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

.simulator-page-title {
  @include vu-section-title;
}

.simulator-notice {
  border-radius: 6px;
  margin-bottom: $vu-space;
  padding: 10px 12px;
  font-size: 0.85rem;
  line-height: 1.35;
}

.simulator-notice--expired {
  background: #fff;
  border: 1px solid $vu-borda;
}

.simulator-notice--expiring {
  background: #fff8ef;
  color: #8a5a00;
  border: 1px solid #f0dfc0;
}

.simulator-intro {
  @include vu-card;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.simulator-intro-info {
  max-width: 640px;
}

.simulator-intro-title {
  @include vu-card-title;
  margin: 0 0 8px;
}

.simulator-intro-text {
  @include vu-body;
  margin: 0;
}

.simulator-intro-btn {
  @include vu-btn-primary;
  margin-top: 20px;
  min-width: 160px;
}

.simulator-intro-img {
  height: 200px;
  object-fit: contain;
  transform: scaleX(-1);
}

@media screen and (max-width: $vu-bp-mobile) {
  .simulator-intro {
    padding: $vu-space;
  }

  .simulator-intro-img {
    display: none;
  }

  .simulator-intro-btn {
    width: 100%;
  }
}
</style>
