<template>
  <div>
    <div  class="q-ma-md">
      <div class="external-user-most-common-questions-card-title">
        50 perguntas mais comuns
      </div>
      <div class="row col-12">
        <div class="q-mt-sm col-8">
          Baixe o e-book e descubra o que os recrutadores querem avaliar com cada uma delas.
          <div v-if="!mobile" class="q-my-sm">
            <q-btn
              class="simulator-card-btn"
              unelevated
              no-caps
              label="Baixar e-book"
              @click="downloadFile()"
            />
          </div>
          <div v-if="mobile" class="q-my-md">
            <q-btn
              class="simulator-card-btn"
              unelevated
              no-caps
              label="Baixar e-book"
              @click="downloadFile()"
            />
          </div>
        </div>
        <img
          v-if="!mobile"
          class="external-user-most-common-questions-card-img col-4"
          src="./../../../../assets/imgs/most_common_questions.png"
        />
        <img
          v-if="mobile"
          class="external-user-most-common-questions-card-img col-4"
          src="./../../../../assets/imgs/most_common_questions.png"
        />
      </div>
    </div>
  </div>
</template>

<script>

import { downloadCommonQuestions } from "../../../../utils/extraMaterials";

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
    downloadFile: downloadCommonQuestions,
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.external-user-most-common-questions-card-title {
  @include vu-card-title;
}

.external-user-most-common-questions-card-img {
  height: 100px;
  margin: 10px auto;
  object-fit: contain;
}
</style>
