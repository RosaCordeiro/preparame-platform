<template>
  <q-page class="user-steps-page">
    <h1 class="user-steps-title">Dúvidas sobre a rescisão</h1>

    <div class="user-steps-card">
      <p v-if="alreadyRequested" class="user-steps-body">
        Seu pedido de contato já foi registrado.
      </p>
      <template v-else>
        <p class="user-steps-body">
          Conte qual é a sua dúvida ou pendência trabalhista com sua última
          empresa e entraremos em contato. O texto vai só para a equipe da
          Prepara.me.
        </p>
        <q-input
          v-model="question"
          class="labor-risk-question"
          type="textarea"
          label="Sua dúvida (opcional)"
          outlined
          counter
          maxlength="1000"
          :disable="submitting"
        />
        <q-btn
          class="user-steps-primary"
          label="Enviar"
          unelevated
          no-caps
          :loading="submitting"
          @click="confirm"
        />
      </template>
    </div>
  </q-page>
</template>

<script>
import { saveCrud } from "src/components/general/crud/utils/saveCrud";

export default {
  data() {
    return {
      alreadyRequested: false,
      submitting: false,
      question: "",
    };
  },
  methods: {
    async confirm() {
      if (this.alreadyRequested || this.submitting) {
        return;
      }

      this.submitting = true;

      try {
        const response = await saveCrud(
          "users/updateLaborRiskAlert",
          { laborRiskAlert: "ALERT", question: this.question.trim() },
          "put"
        );

        if (response && response.status == 204) {
          localStorage.setItem("laborRiskAlert", "ALERT");
          this.$q.notify({
            type: "success",
            message: "Pedido enviado. Entraremos em contato.",
          });
          this.alreadyRequested = true;
        }
      } finally {
        this.submitting = false;
      }
    },
  },
  created() {
    this.alreadyRequested = localStorage.getItem("laborRiskAlert") == "ALERT";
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

.user-steps-card {
  @include vu-card;
  padding: $vu-space;
  max-width: 640px;
}

.labor-risk-question {
  margin-bottom: 12px;
}

.user-steps-primary {
  @include vu-btn-primary;
}
</style>
