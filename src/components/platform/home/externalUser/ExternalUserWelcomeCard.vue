<template>
  <div class="row external-user-welcome-card">
    <q-card class="row col-12 external-user-welcome-card-container q-pa-md">
      <q-card-section class="col-12 row external-user-welcome-card-header">
        <div class="external-user-welcome-card-info col-12">
          <div class="external-user-welcome-card-first-msg">
            Olá, {{ firstName }}
          </div>
          <div class="external-user-welcome-card-lead">
            Aqui no Prepara.me, orientação de carreira é pra todo mundo.
          </div>
          <div
            class="external-user-welcome-card-second-msg q-mt-sm"
            v-if="!isRetirementPlan"
          >
            É preciso de um final pra poder recomeçar, como é preciso cair pra
            poder se levantar. Nem sempre engatar a ré significa voltar.
          </div>
          <div
            class="external-user-welcome-card-third-msg q-mt-sm"
            v-if="!isRetirementPlan"
          >
            Trecho da poesia Recomece, do Bráulio Bessa
          </div>
          <HomeUserEngagementActions class="q-mt-md" />
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script>
import { saveCrud } from "../../../general/crud/utils/saveCrud.js";
import HomeUserEngagementActions from "../engagement/HomeUserEngagementActions.vue";
import { firstNameFromFullName } from "src/utils/firstName";

export default {
  components: {
    HomeUserEngagementActions,
  },
  props: ["products", "interviewSimulator", "isRetirementPlan"],
  data() {
    return {
      userAvatarUrl: "",
      userName: "",
      surveyAnswered: false,
      laborRiskAlertDialog: false,
      laborRiskAlert: false,
      simulator: false,
    };
  },
  computed: {
    firstName() {
      return firstNameFromFullName(this.userName);
    },
  },
  created() {
    this.userAvatarUrl = localStorage.getItem("userAvatarUrl");

    this.userName = localStorage.getItem("userName");
  },
  mounted() {
    this.surveyAnswered =
      localStorage.getItem("surveyAnswered") == "true" ? true : false;

    this.laborRiskAlert =
      localStorage.getItem("laborRiskAlert") == "ALERT" ? true : false;

    const createdAt = new Date(localStorage.getItem("createdAt"));
    const actualDate = new Date();

    const dayDiff = parseInt(
      ((actualDate - createdAt) / 1000 / 60 / 60 / 24).toFixed(0)
    );

    this.simulator = dayDiff <= 70;
  },
  methods: {
    goUrl: function (url) {
      this.$router.push({ path: `/${url}` });
    },
    laborRiskAlertUpdate: async function () {
      const userUpdate = {
        laborRiskAlert: "ALERT",
      };

      const userUpdated = await saveCrud(
        "users/updateLaborRiskAlert",
        userUpdate,
        "put"
      );

      if (userUpdated.status == 204) {
        localStorage.setItem("laborRiskAlert", "ALERT");

        this.$q.notify({
          type: "success",
          message: "Conversa sobre conciliação solicitada.",
        });

        this.laborRiskAlert = true;
      }
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.external-user-welcome-card {
  width: 100%;
  max-width: 100%;
  padding: 0;
  margin: 0;

  .external-user-welcome-card-container.q-card {
    @include vu-card;
    border-radius: 16px !important;
    border: 1px solid $vu-borda !important;
    border-left: 4px solid $vu-verde !important;
    background: #fff !important;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04) !important;
    overflow: visible;
  }

  .external-user-welcome-card-first-msg {
    font-family: $vu-font;
    font-weight: 700;
    font-size: clamp(1.5rem, 2.4vw, 1.95rem);
    line-height: 1.2;
    letter-spacing: -0.03em;
    color: $vu-texto-forte;
    max-width: 100%;
  }

  .external-user-welcome-card-lead {
    @include vu-body;
    margin-top: 6px;
    font-weight: 500;
    color: $vu-texto-suave;
  }

  .external-user-welcome-card-second-msg {
    @include vu-body;
    font-weight: 500;
    max-width: 52rem;
  }

  .external-user-welcome-card-third-msg {
    font-family: $vu-font;
    font-weight: 500;
    font-size: 0.8rem;
    color: $vu-texto-suave;
  }
}

</style>
