<template>
  <div id="q-app" class="home-external-user">
    <q-page>
      <div class="home-user-page">
        <ExternalUserWelcomeCard
          v-if="loadUserCard && !mobile && !loadingPlanData"
          :products="products"
          :interviewSimulator="interviewSimulator"
          :isRetirementPlan="isRetirementPlan"
        />
        <ExternalUserWelcomeCardMobile
          v-else-if="loadUserCard && mobile && !loadingPlanData"
          :products="products"
          :interviewSimulator="interviewSimulator"
          :isRetirementPlan="isRetirementPlan"
        />
        <div v-if="loadingPlanData" class="skeleton-container">
          <q-skeleton height="200px" />
        </div>
        <div class="home-user-layout">
          <section class="disponivel-agora">
            <h2 class="home-user-section-title">Disponível agora</h2>
            <UserCard
              v-if="loadUserCard"
              :products="products"
              :interviewSimulator="interviewSimulator"
              :isRetirementPlan="isRetirementPlan"
              @open-mentoring-calendar="showMentoringCalendar = true"
              @close-mentoring-calendar="showMentoringCalendar = false"
            />
          </section>
          <div class="home-user-main">
            <section class="agenda">
              <h2 class="home-user-section-title">Agenda</h2>
              <Schedule
                :homeType="'USER'"
                ref="schedule"
                v-if="!showMentoringCalendar"
              />
              <div v-if="showMentoringCalendar">
                <ExternalUserMentoringSchedule
                  @update-schedule="updateSchedule"
                />
              </div>
            </section>
            <section v-if="!showMentoringCalendar" class="apoio">
              <h2 class="home-user-section-title">Apoio</h2>
              <ExternalSurvey
                v-if="!surveyAnswered && !isRetirementPlan"
                class="apoio-survey"
              />
              <UserLinkedinSettings v-if="!isRetirementPlan" />
              <div class="apoio-grid">
                <div class="apoio-cell apoio-cell--flush">
                  <ExternalUserInterviewSimulatorCard />
                </div>
                <div class="apoio-cell">
                  <ExternalUserMostCommonQuestions />
                </div>
                <div class="apoio-cell" v-if="!isRetirementPlan">
                  <ExternalUserResumeCreatorCard />
                </div>
                <div class="apoio-cell" v-if="!isRetirementPlan">
                  <ExternalUserLinkedinCover />
                </div>
              </div>
              <ExternalUserIndividualMentorshipCard v-if="false" />
            </section>
          </div>
        </div>
      </div>
      <q-dialog v-model="showSurveySuggestion" v-if="!isRetirementPlan">
        <div class="popup-recent-demission">
          <div class="container-img">
            <img src="../../../assets/imgs/popup-recent-demission.png" />
          </div>
          <div class="container-info">
            <img src="../../../assets/imgs/passou.png" />
            <div class="sub-title">Queremos saber como foi sua experiência</div>
            <div class="detail">é rapidinho</div>
            <div class="buton" @click="answerSurvey()">
              Avalie sua antiga empresa
            </div>
          </div>
        </div>
      </q-dialog>
    </q-page>
  </div>
</template>

<script>
import ExternalUserWelcomeCard from "./externalUser/ExternalUserWelcomeCard.vue";
import ExternalUserWelcomeCardMobile from "./externalUser/ExternalUserWelcomeCardMobile.vue";
import ExternalUserKitRealocationProCard from "./externalUser/ExternalUserKitRealocationProCard.vue";
import ExternalUserInterviewSimulatorCard from "./externalUser/ExternalUserInterviewSimulatorCard.vue";
import ExternalUserResumeCreatorCard from "./externalUser/ExternalUserResumeCreatorCard.vue";
import ExternalUserIndividualMentorshipCard from "./externalUser/ExternalUserIndividualMentorshipCard.vue";

import ExternalUserMostCommonQuestions from "./externalUser/ExternalUserMostCommonQuestions.vue";
import ExternalUserLinkedinCover from "./externalUser/ExternalUserLinkedinCover.vue";
import ExternalUserMentoringSchedule from "./externalUser/ExternalUserMentoringSchedule.vue";
import ExternalSurvey from "./externalUser/ExternalSurvey.vue";
import UserLinkedinSettings from "./UserLinkedinSettings.vue";

import Schedule from "./templates/Schedule.vue";
import UserCard from "./user/UserCard.vue";
import axios from "axios";
import { mapActions } from "vuex";
import { baseApiUrl, showError } from "../../../../src/global.js";

import { filterCrud } from "./../../general/crud/utils/filterCrud";

export default {
  data() {
    return {
      products: [],
      loadUserCard: false,
      mobile: false,
      interviewSimulator: false,
      periodTest: false,
      kitPro: false,
      daysToExpirePeriodTest: 0,
      daysToExpireUse: 0,
      b2cUser: false,
      surveyAnswered: false,
      showSurveySuggestion: false,
      surveyPopupShowed: false,
      showMentoringCalendar: false,
      isRetirementPlan: false,
      userPlanData: null,
      loadingPlanData: true,
    };
  },
  components: {
    ExternalUserWelcomeCard,
    /* ExternalUserKitRealocationProCard, */
    ExternalUserInterviewSimulatorCard,
    ExternalUserResumeCreatorCard,
    ExternalUserIndividualMentorshipCard,
    ExternalUserWelcomeCardMobile,
    ExternalUserMostCommonQuestions,
    ExternalUserLinkedinCover,
    ExternalUserMentoringSchedule,
    ExternalSurvey,
    UserLinkedinSettings,
    UserCard,
    Schedule,
  },
  mounted() {
    this.updateViewport();
    window.addEventListener("resize", this.updateViewport);

    this.b2cUser = localStorage.getItem("companyId") ? true : false;
    this.surveyAnswered = localStorage.getItem("surveyAnswered") == "true";
    this.surveyPopupShowed =
      localStorage.getItem("surveyPopupShowed") == "true";

    this.showSurveySuggestion = false;

    const userId = localStorage.getItem("userId");

    let config = {
      method: "GET",
      headers: { authorization: `Bearer ${localStorage.getItem("token")}` },
      url: `${baseApiUrl}/users/${userId}`,
    };

    axios(config)
      .then(async (user) => {
        await this.setUserDates(user.data[0]);
        this.getExpiresDate();
        this.fetchCompanyUserData();
      })
      .catch((err) => {
        console.log(err);
        showError(err);
      });
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.updateViewport);
  },
  async created() {
    const filters = [
      {
        name: "userId",
        model: localStorage.getItem("userId"),
      },
    ];

    const userProducts = await filterCrud(filters, "users/products");

    userProducts.forEach((userProduct) => {
      if (userProduct.availableQuantity > 0) {
        userProduct.scheduled = false;
      } else {
        userProduct.scheduled = true;
      }

      userProduct.product.availableQuantity = userProduct.availableQuantity;

      this.products.push(userProduct.product);
    });

    this.products = this.unirProdutos(this.products);

    this.loadUserCard = true;

    this.getExpiresDate();
  },
  methods: {
    ...mapActions("users", ["setUserDates"]),
    updateViewport() {
      const byWidth = window.innerWidth <= 768;
      const byUa =
        typeof window.mobileAndTabletCheck === "function" &&
        window.mobileAndTabletCheck();
      this.mobile = byWidth || byUa;
    },
    goUrl: function (url) {
      this.$router.push({ path: `${url}/${this.product.id}` });
    },
    unirProdutos(array) {
      const produtosUnicos = {};

      array.forEach((produto) => {
        if (produtosUnicos[produto.id]) {
          produtosUnicos[produto.id].availableQuantity +=
            produto.availableQuantity;
        } else {
          produtosUnicos[produto.id] = produto;
        }
      });

      return Object.values(produtosUnicos);
    },
    updateSchedule() {
      try {
        this.$refs.schedule.init();
      } catch (e) {
        console.log(e);
      }
    },
    answerSurvey: function () {
      this.$router.push({ path: `/survey` });
    },
    async fetchCompanyUserData() {
      const companyId = localStorage.getItem("companyId");
      const userId = localStorage.getItem("userId");

      if (companyId && companyId !== "null") {
        try {
          const config = {
            method: "GET",
            headers: {
              authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            url: `${baseApiUrl}/companies/employees?userId=${userId}`,
          };

          console.log("Fazendo requisição filtrada para userId:", userId);
          const response = await axios(config);
          console.log("Resposta completa da API filtrada:", response.data);

          if (response.data && response.data.length > 0) {
            const currentUser = response.data[0];
            console.log("Dados do usuário encontrado:", currentUser);
            console.log("PlanId completo:", currentUser.planId);
            console.log("Nome do plano:", currentUser.plan);

            this.userPlanData = currentUser;
            this.checkRetirementPlan();
          } else {
            console.log("Nenhum usuário encontrado na resposta filtrada");
          }
        } catch (err) {
          console.log("Erro ao buscar dados do usuário da empresa:", err);
        } finally {
          this.loadingPlanData = false;
        }
      } else {
        this.loadingPlanData = false;
      }
    },
    checkRetirementPlan() {
      console.log("Executando checkRetirementPlan", this.userPlanData);
      if (this.userPlanData && this.userPlanData.planId) {
        const planId = this.userPlanData.planId.id;
        const planName = this.userPlanData.planId.name;
        this.isRetirementPlan =
          planId === "491e313c-a9cc-4806-9a88-8b122e212b3d" ||
          planName === "Pacote Acompanha (Aposentadoria)";
        console.log("Plan check:", {
          planId,
          planName,
          isRetirementPlan: this.isRetirementPlan,
        });

        if (!this.isRetirementPlan) {
          this.showSurveySuggestion =
            this.b2cUser && !this.surveyAnswered && !this.surveyPopupShowed;
          if (this.showSurveySuggestion) {
            localStorage.setItem("surveyPopupShowed", true);
          }
        }
      } else {
        console.log("PlanId não encontrado ou userPlanData inválido");
      }
    },
    getExpiresDate: function () {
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

      this.periodTest = this.daysToExpirePeriodTest > 0;
      this.kitPro = this.daysToExpireUse > 0;
    },
  },
};
</script>

<style lang="scss">
@import "../../../css/platform/visao-usuarios-tokens";

.home-external-user {
  min-height: 100%;
  height: 100%;
  font-family: $vu-font;
  color: $vu-texto;
  background: $vu-fundo;
  box-sizing: border-box;

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .home-user-page {
    width: 100%;
    max-width: 1440px;
    margin: 0 auto;
    padding: $vu-page-pad;
  }

  .external-user-welcome-card {
    padding: 0;
    margin: 0 0 $vu-space;
    width: 100%;
    max-width: 100%;
  }

  .home-user-layout {
    display: grid;
    grid-template-columns: minmax(240px, $vu-sidebar-w) minmax(0, 1fr);
    gap: $vu-space;
    align-items: start;
    padding: 0;
    margin: 0;
  }

  .home-user-section-title {
    @include vu-section-title;
    margin-bottom: 12px;
  }

  .disponivel-agora,
  .agenda,
  .apoio {
    background: transparent;
    border: 0;
    box-shadow: none;
    padding: 0;
    margin: 0;
  }

  .home-user-main {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: $vu-space;
  }

  .schedule {
    margin-top: 0;
  }

  .schedule-container {
    @include vu-card;
    background: #fff;
    padding: $vu-space;
  }

  .apoio-survey {
    margin-bottom: $vu-space;
    width: 100%;
  }

  .apoio-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: $vu-space;
    align-items: stretch;
  }

  .apoio-cell {
    @include vu-card;
    background: #fff;
    padding: $vu-space;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;

    &--flush {
      background: transparent;
      border: 0;
      padding: 0;
      box-shadow: none;
    }

    > * {
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
    }

    .q-ma-md,
    .q-ma-sm,
    .q-mt-sm,
    .q-mb-sm {
      margin: 0 !important;
    }

    .q-my-sm {
      margin-top: 12px !important;
      margin-bottom: 0 !important;
    }

    .row {
      margin: 0;
      width: 100%;
    }

    img {
      max-width: 100%;
      height: auto;
      object-fit: contain;
    }
  }

  .skeleton-container {
    width: 100%;
    padding: 0;
    margin-bottom: $vu-space;
  }

  .popup-recent-demission {
    background-color: $vu-verde;
    height: 45vh;
    width: 60vw;
    display: flex;
    flex-direction: row;

    .container-img {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 50%;
      justify-content: center;
      align-items: center;
      padding: $vu-space;

      img {
        height: 80%;
        width: 80%;
        object-fit: contain;
      }
    }

    .container-info {
      display: flex;
      flex-direction: column;
      height: 100%;
      background-color: #fff;
      width: 50%;
      justify-content: center;
      padding: $vu-space;

      .sub-title {
        font-family: $vu-font;
        font-weight: 700;
        font-size: 1.1rem;
        text-align: center;
        width: 80%;
        margin: 0 auto;
        color: $vu-texto-forte;
      }

      .detail {
        font-family: $vu-font;
        font-weight: 600;
        font-size: 0.8rem;
        text-align: center;
        width: 80%;
        margin: 0 auto 10px;
        color: $vu-texto;
      }

      .buton {
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: $vu-font;
        font-weight: 700;
        font-size: 1.1rem;
        text-align: center;
        width: 80%;
        margin: 0 auto;
        background-color: $vu-azul;
        color: #fff;
        border-radius: 8px;
        height: 8vh;
        cursor: pointer;
        user-select: none;
      }
    }
  }

  @media screen and (max-width: $vu-bp-tablet) {
    .home-user-layout {
      grid-template-columns: 1fr;
    }

    .disponivel-agora {
      order: 1;
    }

    .home-user-main {
      order: 2;
    }
  }

  @media screen and (max-width: $vu-bp-mobile) {
    .home-user-page {
      padding: 12px;
    }

    .apoio-grid {
      grid-template-columns: 1fr;
    }

    .apoio-cell {
      padding: 14px;
    }

    .popup-recent-demission {
      height: 80vh;
      flex-direction: column;
      width: 90%;

      .container-img,
      .container-info {
        width: 100%;
      }

      .container-img {
        height: auto;
      }
    }
  }
}
</style>
