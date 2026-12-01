<template>
  <q-dialog
    :value="value"
    persistent
    @input="onDialogInput"
    @hide="resetState"
  >
    <q-card class="declare-employment-dialog q-pa-md" style="min-width: 320px; max-width: 440px">
      <q-card-section>
        <div class="declare-employment-dialog__title">Que ótima notícia!</div>
      </q-card-section>

      <q-card-section v-if="step === 'choose'">
        <p class="declare-employment-dialog__lead">
          Como você quer compartilhar?
        </p>
        <div class="declare-employment-dialog__stack">
          <q-btn
            outline
            color="primary"
            label="Informar empresa, cargo e setor"
            class="full-width"
            @click="step = 'form'"
          />
          <q-btn
            class="full-width declare-employment-dialog__primary"
            label="Prefiro não informar"
            :loading="saving"
            @click="confirmOmit"
          />
          <q-btn
            flat
            color="grey-7"
            label="Cliquei por engano"
            class="full-width"
            @click="closeWithoutSave"
          />
        </div>
      </q-card-section>

      <q-card-section v-else-if="step === 'form'">
        <q-input
          v-model="companyName"
          label="Empresa"
          outlined
          dense
          class="q-mb-sm"
        />
        <q-input
          v-model="jobTitle"
          label="Cargo"
          outlined
          dense
          class="q-mb-sm"
        />
        <q-input
          v-model="sector"
          label="Setor"
          outlined
          dense
          class="q-mb-md"
        />
        <div class="row justify-end q-gutter-sm">
          <q-btn flat label="Voltar" color="primary" @click="step = 'choose'" />
          <q-btn
            class="declare-employment-dialog__primary"
            label="Comemorar"
            :loading="saving"
            @click="confirmWithDetails"
          />
        </div>
      </q-card-section>

      <canvas
        v-show="celebrating"
        ref="confettiCanvas"
        class="declare-employment-dialog__confetti"
      />
    </q-card>
  </q-dialog>
</template>

<script>
import axios from "axios";
import { baseApiUrl, showError } from "src/global";

export default {
  name: "DeclareEmploymentDialog",
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      step: "choose",
      companyName: "",
      jobTitle: "",
      sector: "",
      saving: false,
      celebrating: false,
      confettiTimer: null,
      confettiRaf: null,
    };
  },
  beforeDestroy() {
    this.stopConfetti();
  },
  methods: {
    onDialogInput(val) {
      this.$emit("input", val);
    },
    resetState() {
      this.step = "choose";
      this.companyName = "";
      this.jobTitle = "";
      this.sector = "";
      this.saving = false;
      this.stopConfetti();
      this.celebrating = false;
    },
    closeWithoutSave() {
      this.$emit("input", false);
    },
    async confirmOmit() {
      await this.submit({ detailsOmitted: true });
    },
    async confirmWithDetails() {
      await this.submit({
        detailsOmitted: false,
        companyName: this.companyName.trim() || undefined,
        jobTitle: this.jobTitle.trim() || undefined,
        sector: this.sector.trim() || undefined,
      });
    },
    async submit(payload) {
      if (this.saving) {
        return;
      }
      this.saving = true;
      try {
        await axios({
          method: "POST",
          url: `${baseApiUrl}/users/me/declare-employment`,
          headers: {
            authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          data: payload,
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
      if (this.confettiTimer) {
        clearTimeout(this.confettiTimer);
        this.confettiTimer = null;
      }
    },
  },
};
</script>

<style lang="scss">
@import "../../../../css/platform/visao-usuarios-tokens";

.declare-employment-dialog {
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

  &__lead {
    margin: 0 0 14px;
    font-size: 0.9rem;
    color: $vu-texto-suave;
  }

  &__stack {
    display: flex;
    flex-direction: column;
    gap: 10px;

    .q-btn {
      border-radius: 12px !important;
      min-height: 48px !important;
      justify-content: flex-start !important;
      padding-left: 14px !important;
      font-weight: 600 !important;
      text-transform: none !important;
    }
  }

  &__primary {
    background: $vu-verde !important;
    color: #fff !important;
    border-radius: 12px !important;
    font-weight: 700 !important;
    text-transform: none !important;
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
