<template>
  <q-dialog
    :value="value"
    persistent
    @input="$emit('input', $event)"
    @hide="resetState"
  >
    <q-card
      class="declare-entrepreneurship-dialog q-pa-md"
      style="min-width: 320px; max-width: 440px"
    >
      <q-card-section>
        <div class="declare-entrepreneurship-dialog__title">
          Estou empreendendo
        </div>
        <p class="declare-entrepreneurship-dialog__note">
          Isso não marca como empregado, mas conta na métrica de retorno.
        </p>
      </q-card-section>

      <q-card-section>
        <q-input
          v-model="description"
          type="textarea"
          outlined
          autogrow
          label="No que você está empreendendo?"
          :error="submitted && !description.trim()"
          error-message="Descrição obrigatória"
        />
      </q-card-section>

      <q-card-actions align="right" class="q-gutter-sm">
        <q-btn flat label="Cancelar" color="grey-7" @click="close" />
        <q-btn
          class="declare-entrepreneurship-dialog__primary"
          label="Comemorar"
          :loading="saving"
          @click="confirm"
        />
      </q-card-actions>

      <canvas
        v-show="celebrating"
        ref="confettiCanvas"
        class="declare-entrepreneurship-dialog__confetti"
      />
    </q-card>
  </q-dialog>
</template>

<script>
import axios from "axios";
import { baseApiUrl, showError } from "src/global";

export default {
  name: "DeclareEntrepreneurshipDialog",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      description: "",
      submitted: false,
      saving: false,
      celebrating: false,
      confettiRaf: null,
    };
  },
  beforeDestroy() {
    this.stopConfetti();
  },
  methods: {
    resetState() {
      this.description = "";
      this.submitted = false;
      this.saving = false;
      this.stopConfetti();
      this.celebrating = false;
    },
    close() {
      this.$emit("input", false);
    },
    async confirm() {
      this.submitted = true;
      if (!this.description.trim()) {
        return;
      }
      if (this.saving) {
        return;
      }
      this.saving = true;
      try {
        await axios({
          method: "POST",
          url: `${baseApiUrl}/users/me/declare-entrepreneurship`,
          headers: {
            authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          data: { description: this.description.trim() },
        });
        this.celebrating = true;
        this.$nextTick(() => this.burstConfetti());
        this.$emit("success");
        setTimeout(() => {
          this.$emit("input", false);
        }, 1400);
      } catch (error) {
        showError(error);
      } finally {
        this.saving = false;
      }
    },
    burstConfetti() {
      const canvas = this.$refs.confettiCanvas;
      if (!canvas) {
        return;
      }
      const ctx = canvas.getContext("2d");
      const parent = canvas.parentElement;
      const w = (parent && parent.clientWidth) || 400;
      const h = (parent && parent.clientHeight) || 320;
      canvas.width = w;
      canvas.height = h;

      const colors = ["#15aa7c", "#1a27b7", "#f59e0b", "#ff4690", "#38bdf8"];
      const pieces = [];
      for (let i = 0; i < 48; i += 1) {
        pieces.push({
          x: w / 2,
          y: h / 3,
          vx: (Math.random() - 0.5) * 10,
          vy: Math.random() * -8 - 2,
          size: Math.random() * 6 + 3,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
        });
      }

      const start = Date.now();
      const draw = () => {
        const elapsed = Date.now() - start;
        ctx.clearRect(0, 0, w, h);
        pieces.forEach((p) => {
          p.vy += 0.25;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        });
        if (elapsed < 1200) {
          this.confettiRaf = requestAnimationFrame(draw);
        } else {
          this.stopConfetti();
          this.celebrating = false;
        }
      };
      this.confettiRaf = requestAnimationFrame(draw);
    },
    stopConfetti() {
      if (this.confettiRaf) {
        cancelAnimationFrame(this.confettiRaf);
        this.confettiRaf = null;
      }
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.declare-entrepreneurship-dialog {
  position: relative;
  overflow: hidden;
  font-family: $vu-font;
  border-radius: 16px !important;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.12) !important;

  &__title {
    font-weight: 700;
    font-size: 1.25rem;
    color: $vu-texto-forte;
    letter-spacing: -0.02em;
  }

  &__note {
    margin: 8px 0 0;
    font-size: 0.85rem;
    color: $vu-texto-suave;
  }

  &__primary {
    background: $vu-verde !important;
    color: #fff !important;
    border-radius: 12px !important;
    font-weight: 700 !important;
    text-transform: none !important;
    min-height: 40px !important;
  }

  &__confetti {
    pointer-events: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
}
</style>
