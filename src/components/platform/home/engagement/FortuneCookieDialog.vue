<template>
  <q-dialog :value="value" @input="$emit('input', $event)">
    <q-card class="fortune-cookie-dialog q-pa-md" style="min-width: 320px; max-width: 420px">
      <q-card-section>
        <div class="fortune-cookie-dialog__title">Biscoito da Sorte</div>
      </q-card-section>
      <q-card-section>
        <div class="fortune-cookie-dialog__phrase">
          “{{ phrase }}”
        </div>
        <p class="fortune-cookie-dialog__note">Amanhã tem mais sorte</p>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat label="Fechar" color="primary" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
export default {
  name: "FortuneCookieDialog",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    phrase: {
      type: String,
      default: "",
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.fortune-cookie-dialog {
  font-family: $vu-font;
  border-radius: 16px !important;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.12) !important;

  &__title {
    font-weight: 700;
    font-size: 1.25rem;
    text-align: center;
    color: $vu-texto-forte;
    letter-spacing: -0.02em;
  }

  &__phrase {
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-radius: 14px;
    padding: 22px 18px;
    font-style: italic;
    font-size: 1.05rem;
    font-weight: 500;
    color: #78350f;
    line-height: 1.55;
    text-align: center;
  }

  &__note {
    margin: 14px 0 0;
    font-size: 0.8rem;
    color: $vu-texto-suave;
    text-align: center;
  }
}
</style>
