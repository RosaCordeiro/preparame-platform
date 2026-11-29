<template>
  <div>
    <div  class="q-ma-md">
      <div class="external-user-most-common-questions-card-title">
        MODELO DE CURRÍCULO GRÁTIS
      </div>
      <div class="row col-12">
        <div class="q-mt-sm col-9">
          Aumente as chances de ter seu CV selecionado com nosso modelo e dicas para preenchimento!
          <div>
            <b><br>É fácil. É rápido. É gratuito!</b>
          </div>
          <div v-if="!mobile" class="q-my-sm">
            <q-btn
              color="secondary"
              label="BAIXAR MODELO"
              href="https://preparame-backend.s3.sa-east-1.amazonaws.com/others/Modelo+1+-+CV+Nome+Sobrenome+-+%C3%81rea++(1).docx"
            />
          </div>
          <div v-if="mobile" class="q-my-sm">
            <q-btn
              color="secondary"
              label="BAIXAR MODELO"
              href="https://preparame-backend.s3.sa-east-1.amazonaws.com/others/Modelo+1+-+CV+Nome+Sobrenome+-+%C3%81rea++(1).docx"
            />
          </div>
        </div>
        <img
          v-if="!mobile"
          class="external-user-most-common-questions-card-img col-3"
          src="./../../../../assets/imgs/check.png"
        />
        <img
          v-if="mobile"
          class="external-user-most-common-questions-card-img col-3"
          src="./../../../../assets/imgs/check.png"
        />
      </div>
    </div>
  </div>
</template>

<script>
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
    goURL: function () {
      this.$router.push({ path: `/` });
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
