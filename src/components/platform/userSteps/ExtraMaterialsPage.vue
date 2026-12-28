<template>
  <q-page class="user-steps-page">
    <h1 class="user-steps-title">Materiais extras</h1>

    <div v-if="loading" class="user-steps-wait">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else class="extra-materials-grid">
      <div
        v-for="material in materials"
        :key="material.title"
        class="user-steps-card"
      >
        <q-icon :name="material.icon" size="32px" class="extra-materials-icon" />
        <h2 class="user-steps-card-title">{{ material.title }}</h2>
        <p class="user-steps-body extra-materials-text">{{ material.text }}</p>
        <q-btn
          v-if="material.href"
          class="user-steps-primary"
          type="a"
          :href="material.href"
          :label="material.action"
          unelevated
          no-caps
        />
        <q-btn
          v-else
          class="user-steps-primary"
          :label="material.action"
          unelevated
          no-caps
          @click="material.download()"
        />
      </div>
    </div>
  </q-page>
</template>

<script>
import {
  RESUME_MODEL_URL,
  downloadCommonQuestions,
  downloadLinkedinCovers,
} from "src/utils/extraMaterials";
import { loadIsRetirementPlan } from "src/utils/retirementPlan";

// Mesma regra do Início: no plano de aposentadoria só o e-book aparece.
const MATERIALS = [
  {
    title: "100 capas para LinkedIn",
    text: "Tenha um perfil de LinkedIn muito mais bonito e profissional com nossas capas.",
    icon: "mdi-linkedin",
    action: "Baixar capas",
    download: downloadLinkedinCovers,
    hideOnRetirement: true,
  },
  {
    title: "50 perguntas mais comuns",
    text: "Baixe o e-book e descubra o que os recrutadores querem avaliar com cada uma delas.",
    icon: "mdi-comment-question-outline",
    action: "Baixar e-book",
    download: downloadCommonQuestions,
  },
  {
    title: "Modelo de currículo grátis",
    text: "Aumente as chances de ter seu CV selecionado com nosso modelo e dicas para preenchimento.",
    icon: "mdi-file-document-outline",
    action: "Baixar modelo",
    href: RESUME_MODEL_URL,
    hideOnRetirement: true,
  },
];

export default {
  data() {
    return {
      loading: true,
      isRetirementPlan: false,
    };
  },
  computed: {
    materials() {
      return MATERIALS.filter(
        (material) => !this.isRetirementPlan || !material.hideOnRetirement
      );
    },
  },
  async mounted() {
    this.isRetirementPlan = await loadIsRetirementPlan();
    this.loading = false;
  },
};
</script>

<style lang="scss" scoped>
@import "../../../css/platform/visao-usuarios-tokens";

.user-steps-page {
  min-height: 100%;
  padding: $vu-page-pad;
  font-family: $vu-font;
  color: $vu-texto;
  background: $vu-fundo;
}

.user-steps-title {
  @include vu-section-title;
}

.user-steps-body {
  @include vu-body;
  margin: 0 0 16px;
}

.user-steps-wait {
  padding: $vu-space 0;
}

.extra-materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: $vu-space;
  max-width: 1100px;
}

.user-steps-card {
  @include vu-card;
  padding: $vu-space;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-steps-card-title {
  @include vu-card-title;
  margin: 12px 0 8px;
}

.extra-materials-icon {
  color: $vu-verde;
}

.extra-materials-text {
  flex: 1;
}

.user-steps-primary {
  @include vu-btn-primary;
}

@media screen and (max-width: $vu-bp-mobile) {
  .user-steps-card {
    max-width: none;
  }
}
</style>
