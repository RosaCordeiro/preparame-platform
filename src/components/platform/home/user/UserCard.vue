<template>
  <div class="row user-card q-mb-md">
    <q-card class="row col-12 user-card-container q-py-md">
      <q-card-section class="col-12 user-card-profile-level-info">
        <div class="user-card-actions">
          <button
            v-if="!surveyAnswered && !isRetirementPlanProp"
            type="button"
            class="user-card-action user-card-action--primary"
            @click="goUrl(`survey`)"
          >
            Avalie sua antiga empresa
          </button>

          <button
            v-if="productsSchedulables.length > 0"
            type="button"
            class="user-card-action user-card-action--primary"
            @click="goBlank(`https://forms.gle/jy5ymxH7X6j7Lr5Z7`)"
          >
            Preencha seus objetivos profissionais
          </button>

          <button
            v-if="
              userId !== '757a3d7b-d07a-4971-ab36-d4714d955e9a' &&
              userId !== '3b41ceb9-9466-42a4-b043-2e819194979c'
            "
            type="button"
            class="user-card-action user-card-action--primary"
            @click="$emit('open-mentoring-calendar')"
          >
            Calendário de mentorias coletivas
          </button>

          <button
            v-if="simulator"
            type="button"
            class="user-card-action user-card-action--primary"
            @click="goUrl(`interviewSimulatorPresentation`)"
          >
            Usar simulador de entrevistas
          </button>

          <template v-for="(product, index) in productsSchedulables">
            <button
              v-if="!product.scheduled"
              :key="'sched-' + index"
              type="button"
              class="user-card-action user-card-action--primary tooltip"
              @click="goUrl(`products/schedule/${product.id}`)"
            >
              Agendar {{ product.name }}
              <span
                class="tooltiptext"
                v-if="product.name === 'Orientação de Carreira'"
                ><img src="~assets/imgs/orientacao.png" alt=""
              /></span>
              <span class="badge">{{ product.availableQuantity * 1 }}</span>
            </button>
            <div
              v-else
              :key="'done-' + index"
              class="user-card-action user-card-action--done"
            >
              Agendamento {{ product.name }} realizado
              <span class="badge">{{ product.availableQuantity * 1 }}</span>
            </div>
          </template>

          <button
            type="button"
            class="user-card-action user-card-action--ghost"
            @click="goUrl(`ProductList`)"
          >
            Conheça outros serviços
          </button>

          <button
            type="button"
            class="user-card-action user-card-action--ghost"
            @click="goUrl(`mentoring/update`)"
          >
            Trocar algum dos seus serviços
          </button>

          <section
            class="section__companyName"
            v-if="showCompanySponsor"
          >
            <p>Mentoria coletiva é um patrocínio da:</p>
            <img :src="companyNameSignInLogo" alt="" />
          </section>

          <button
            v-if="
              !laborRiskAlert && companyId != 'null' && !isRetirementPlanFinal
            "
            type="button"
            class="user-card-action user-card-action--ghost"
            @click="laborRiskAlertDialog = true"
          >
            Dúvidas sobre encerramento de contrato
          </button>

          <div class="terms">
            Ver
            <a @click="goUrl('PrivacyTerms')">Políticas de Privacidade</a>
            e
            <a @click="goUrl('UseTerms')">Termos de uso</a>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <q-dialog v-model="laborRiskAlertDialog">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="row q-mt-sm">
            <div class="crud-title">
              Ao clicar em confirmar, entraremos em contato para esclarecer
              melhor suas pendências ou dúvidas trabalhistas com sua última
              empresa.
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn label="Cancelar" color="negative" v-close-popup />
          <q-btn
            label="Confirmar"
            color="primary"
            @click="laborRiskAlertUpdate()"
            v-close-popup
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import { saveCrud } from "./../../../general/crud/utils/saveCrud.js";

export default {
  props: ["products", "interviewSimulator", "isRetirementPlan"],
  data() {
    return {
      userAvatarUrl: "",
      userName: "",
      surveyAnswered: false,
      laborRiskAlertDialog: false,
      showExchange: false,
      laborRiskAlert: false,
      simulator: false,
      productsSchedulables: [],
      companyId: "",
      userId: "",
      companyNameSignIn: "",
      companyNameSignInLogo: "",

      planId: null,
      planName: null,
      RETIREMENT_PLAN_ID: "491e313c-a9cc-4806-9a88-8b122e212b3d",
      RETIREMENT_PLAN_NAME: "Pacote Acompanha (Aposentadoria)",
    };
  },
  created() {
    this.userAvatarUrl = localStorage.getItem("userAvatarUrl");
    this.userName = localStorage.getItem("userName");
    this.companyId = localStorage.getItem("companyId");
    this.userId = localStorage.getItem("userId");
    this.companyNameSignIn = localStorage.getItem("companyNameSignIn");
    this.companyNameSignInLogo = localStorage.getItem("companyNameSignInLogo");

    this.extractPlanInfoFromLocalStorage();
  },
  mounted() {
    console.log(this.products);

    this.productsSchedulables = Array.isArray(this.products)
      ? this.products.filter((product) => product.type === "SCHEDULED")
      : [];

    this.surveyAnswered = localStorage.getItem("surveyAnswered") == "true";
    this.laborRiskAlert = localStorage.getItem("laborRiskAlert") == "ALERT";

    this.extractPlanInfoFromLocalStorage();

    window.addEventListener("storage", this.onStorageChange);
  },
  beforeDestroy() {
    window.removeEventListener("storage", this.onStorageChange);
  },
  computed: {
    isRetirementPlanProp() {
      if (this.isRetirementPlan === true) return true;
      if (this.isRetirementPlan === false) return false;
      if (typeof this.isRetirementPlan === "string") {
        return this.isRetirementPlan === "true";
      }
      return false;
    },

    showCompanySponsor() {
      const name = this.companyNameSignIn;
      const logo = this.companyNameSignInLogo || "";
      const hasName =
        name && name !== "null" && String(name).trim() !== "";
      const hasLogo =
        logo &&
        logo !== "null" &&
        !String(logo).includes("undefined") &&
        /^https?:\/\//i.test(logo);
      return hasName && hasLogo;
    },

    isRetirementPlanComputed() {
      if (this.planId && this.planId === this.RETIREMENT_PLAN_ID) return true;

      if (this.planName) {
        const nm = String(this.planName).toLowerCase();
        if (
          nm === this.RETIREMENT_PLAN_NAME.toLowerCase() ||
          nm.includes("acompanha") ||
          nm.includes("aposentadoria")
        ) {
          return true;
        }
      }
      return false;
    },

    isRetirementPlanFinal() {
      const finalVal =
        this.isRetirementPlanProp || this.isRetirementPlanComputed;
      if (!this.isRetirementPlanProp && !this.planId && !this.planName) {
        console.warn(
          "[user-card] sem dados de plan detectados localmente e prop isRetirementPlan não foi informada. Banner seguirá visível por padrão."
        );
      }
      console.info("[user-card] plano detectado (final):", finalVal, {
        prop: this.isRetirementPlanProp,
        planId: this.planId,
        planName: this.planName,
      });
      return finalVal;
    },
  },
  methods: {
    goUrl: function (url) {
      this.$router.push({ path: `/${url}` });
      this.$emit("close-mentoring-calendar");
    },
    goBlank: function (url) {
      window.open(url, "_blank");
    },

    onStorageChange(e) {
      if (!e) return;
      if (
        e.key === "planId" ||
        e.key === "plan" ||
        e.key === "user" ||
        e.key === "userData" ||
        e.key === "loggedUser"
      ) {
        this.extractPlanInfoFromLocalStorage();
      }
    },

    extractPlanInfoFromLocalStorage() {
      const possibleKeys = [
        "planId",
        "plan",
        "user",
        "userData",
        "loggedUser",
        "currentUser",
      ];

      let foundId = null;
      let foundName = null;

      for (const key of possibleKeys) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;

        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (err) {
          parsed = raw;
        }

        if (parsed && typeof parsed === "object") {
          if (parsed.planId) {
            if (typeof parsed.planId === "object") {
              if (parsed.planId.id) foundId = parsed.planId.id;
              if (parsed.planId.name) foundName = parsed.planId.name;
            } else if (typeof parsed.planId === "string") {
              try {
                const p = JSON.parse(parsed.planId);
                if (p && p.id) foundId = p.id;
                if (p && p.name) foundName = p.name;
              } catch (e) {
                foundId = parsed.planId;
              }
            }
          }
          if (parsed.plan) {
            if (typeof parsed.plan === "string") foundName = parsed.plan;
            else if (typeof parsed.plan === "object") {
              if (parsed.plan.id) foundId = parsed.plan.id;
              if (parsed.plan.name) foundName = parsed.plan.name;
            }
          }

          if (parsed.id && parsed.name && !foundId) {
            foundId = parsed.id;
            foundName = parsed.name;
          }
        } else if (typeof parsed === "string") {
          if (parsed.includes("-") && parsed.length >= 30) foundId = parsed;
          else foundName = parsed;
        }

        if (foundId || foundName) break;
      }

      this.planId = foundId;
      this.planName = foundName;

      console.info("[user-card] plan info extraída:", {
        planId: this.planId,
        planName: this.planName,
      });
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

      if (userUpdated && userUpdated.status == 204) {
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

.user-card {
  width: 100%;
  max-width: 100%;
  margin: 0 !important;

  .user-card-container.q-card {
    @include vu-card;
    width: 100%;
    background: #fff !important;
    box-shadow: none !important;
  }

  .user-card-profile-level-info.q-card__section--vert {
    padding: 16px;
    width: 100%;
  }

  .user-card-actions {
    display: grid;
    gap: 8px;
    width: 100%;
  }

  .user-card-action {
    position: relative;
    width: 100%;
    min-height: 44px;
    padding: 12px 14px;
    border-radius: 6px;
    font-family: $vu-font;
    font-weight: 600;
    font-size: 0.9rem;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease,
      color 0.15s ease;
  }

  .user-card-action--primary {
    @include vu-btn-primary;
    text-align: center;
    border: 0;
  }

  .user-card-action--ghost {
    @include vu-btn-ghost;
    text-align: left;
  }

  .user-card-action--ghost:hover {
    border-color: $vu-verde !important;
    color: $vu-verde !important;
  }

  .user-card-action--done {
    background: #f3fbf7;
    color: $vu-verde;
    border: 1px solid rgba(21, 170, 124, 0.25);
    cursor: default;
    font-size: 0.85rem;
    text-align: center;
  }

  .tooltip {
    position: relative;
    display: inline-block;
    cursor: pointer;
  }

  .tooltip .tooltiptext {
    visibility: hidden;
    width: min(400px, 70vw);
    color: #fff;
    text-align: center;
    border-radius: 6px;
    padding: 5px;
    position: absolute;
    z-index: 100;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    opacity: 0;
    transition: opacity 0.3s;
  }

  .tooltip:hover .tooltiptext {
    visibility: visible;
    opacity: 1;
  }

  .tooltiptext img {
    width: 100%;
  }

  .section__companyName {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin: 12px 0 4px;
    padding: 12px;
    border: 1px dashed $vu-borda;
    border-radius: $vu-card-radius;

    > p {
      font-family: $vu-font;
      font-size: 0.85rem;
      font-weight: 600;
      margin: 0 0 8px;
      text-align: center;
      width: 100%;
      color: $vu-texto;
    }

    > img {
      width: 100%;
      max-width: 180px;
    }
  }

  .terms {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 4px;
    font-family: $vu-font;
    font-size: 0.8rem;
    color: $vu-texto;
    margin-top: 8px;

    a {
      color: $vu-azul;
      cursor: pointer;
      text-decoration: underline;
    }
  }

  .badge {
    position: absolute;
    top: 8px;
    right: 8px;
    border-radius: 999px;
    background-color: rgba(21, 170, 124, 0.12);
    color: $vu-verde;
    font-size: 0.7rem;
    padding: 2px 8px;
    min-width: 20px;
    height: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 700;
    z-index: 2;
    border: 0;
  }
}
</style>
