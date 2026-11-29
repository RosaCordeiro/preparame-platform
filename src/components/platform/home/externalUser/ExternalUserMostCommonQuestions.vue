<template>
  <div>
    <div  class="q-ma-md">
      <div class="external-user-most-common-questions-card-title">
        50 PERGUNTAS MAIS COMUNS
      </div>
      <div class="row col-12">
        <div class="q-mt-sm col-8">
          Baixe o e-book e descubra o que os recrutadores querem avaliar com cada uma delas.
          <div v-if="!mobile" class="q-my-sm">
            <q-btn
              color="secondary"
              label="BAIXAR E-BOOK GRÁTIS"
              @click="downloadFile()"
            />
          </div>
          <div v-if="mobile" class="q-my-md">
            <q-btn
              color="secondary"
              label="BAIXAR E-BOOK GRÁTIS"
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
      downloadFileFromPublic("e-Book - 50 Perguntas Mais Comuns nas Entrevistas - Prepara.me.pdf");
      saveCrud("clicks", {
        name: "E-book 50 perguntas"
      });
    },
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
