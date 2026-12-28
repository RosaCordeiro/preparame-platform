<template>
  <q-page class="channel-page">
    <h1 class="channel-title">Canal de Denúncia</h1>
    <p class="channel-lead">
      Registre um problema com a empresa. O RH não vê o texto nem o seu nome.
    </p>

    <div v-if="!hasCompany" class="channel-warn">
      O canal é só para quem está vinculado a uma empresa.
    </div>

    <template v-else>
      <div class="channel-toolbar">
        <q-btn
          class="channel-primary"
          unelevated
          no-caps
          label="Novo registro"
          :disable="categories.length === 0"
          @click="openCreate"
        />
      </div>

      <p v-if="categories.length === 0" class="channel-muted">
        Não há categoria disponível.
      </p>

      <div v-if="loading" class="channel-muted">Carregando…</div>

      <div v-else-if="reports.length === 0" class="channel-card">
        Você ainda não registrou nenhum problema.
      </div>

      <div
        v-for="report in reports"
        :key="report.id"
        class="channel-card channel-card--clickable"
        @click="openDetail(report.id)"
      >
        <div class="channel-row">
          <strong>{{ report.categoryName }}</strong>
          <span
            class="channel-tag"
            :class="report.status === 'OPEN' ? 'open' : 'done'"
          >
            {{ report.status === "OPEN" ? "Aberto" : "Resolvido" }}
          </span>
        </div>
        <p class="channel-muted">Criado em {{ formatDate(report.createdAt) }}</p>
      </div>
    </template>

    <q-dialog v-model="createOpen">
      <q-card class="channel-dialog">
        <q-card-section>
          <div class="channel-dialog-title">Novo registro</div>
          <q-select
            v-model="form.categoryId"
            :options="categoryOptions"
            emit-value
            map-options
            outlined
            label="Categoria"
          />
          <q-input
            v-model="form.description"
            type="textarea"
            outlined
            class="q-mt-md"
            label="Descrição"
            maxlength="5000"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps label="Cancelar" v-close-popup />
          <q-btn
            class="channel-primary"
            unelevated
            no-caps
            label="Enviar"
            :loading="saving"
            @click="submitCreate"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="detailOpen">
      <q-card class="channel-dialog" v-if="selected">
        <q-card-section>
          <div class="channel-dialog-title">{{ selected.categoryName }}</div>
          <p>{{ selected.description }}</p>
          <p class="channel-muted">
            Status:
            {{ selected.status === "OPEN" ? "Aberto" : "Resolvido" }}
          </p>
          <p class="channel-muted">
            Criado em {{ formatDate(selected.createdAt) }}
          </p>
          <p v-if="selected.resolvedAt" class="channel-muted">
            Resolvido em {{ formatDate(selected.resolvedAt) }}
          </p>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps label="Fechar" v-close-popup />
          <q-btn
            v-if="selected.status === 'OPEN'"
            class="channel-primary"
            unelevated
            no-caps
            label="Marcar resolvido"
            :loading="saving"
            @click="resolveSelected"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { showError, showSuccess } from "src/global";
import {
  ensureProfile,
  formatDate,
  getAllPages,
  getJson,
  hasCompanyLink,
  sendJson,
} from "./whistleblowingApi";

export default {
  data() {
    return {
      hasCompany: false,
      loading: false,
      saving: false,
      reports: [],
      categories: [],
      createOpen: false,
      detailOpen: false,
      selected: null,
      form: {
        categoryId: null,
        description: "",
      },
    };
  },
  computed: {
    categoryOptions() {
      return this.categories.map((category) => ({
        label: category.name,
        value: category.id,
      }));
    },
  },
  methods: {
    formatDate,
    async load() {
      if (!this.hasCompany) {
        return;
      }

      this.loading = true;
      try {
        const [categories, reports] = await Promise.all([
          getJson("/whistleblowing/categories"),
          getAllPages("/whistleblowing/reports/mine"),
        ]);
        this.categories = categories;
        this.reports = reports;
      } catch (error) {
        showError(error);
      } finally {
        this.loading = false;
      }
    },
    openCreate() {
      this.form = { categoryId: null, description: "" };
      this.createOpen = true;
    },
    async submitCreate() {
      this.saving = true;
      try {
        await sendJson("post", "/whistleblowing/reports", this.form);
        showSuccess("Registro enviado.");
        this.createOpen = false;
        await this.load();
      } catch (error) {
        showError(error);
      } finally {
        this.saving = false;
      }
    },
    async openDetail(id) {
      try {
        this.selected = await getJson(`/whistleblowing/reports/mine/${id}`);
        this.detailOpen = true;
      } catch (error) {
        showError(error);
      }
    },
    async resolveSelected() {
      this.saving = true;
      try {
        this.selected = await sendJson(
          "put",
          `/whistleblowing/reports/mine/${this.selected.id}/resolve`,
          {}
        );
        showSuccess("Registro marcado como resolvido.");
        await this.load();
      } catch (error) {
        showError(error);
      } finally {
        this.saving = false;
      }
    },
  },
  mounted() {
    if (!ensureProfile(["USER"])) {
      this.$router.replace("/platform");
      return;
    }

    this.hasCompany = hasCompanyLink();
    this.load();
  },
};
</script>

<style lang="scss" scoped>
@import "../../../css/platform/visao-usuarios-tokens";

.channel-page {
  min-height: 100%;
  padding: $vu-page-pad;
  font-family: $vu-font;
  color: $vu-texto;
  background: $vu-fundo;
}

.channel-title {
  @include vu-section-title;
}

.channel-lead,
.channel-muted {
  @include vu-body;
}

.channel-toolbar {
  margin: 16px 0;
}

.channel-card {
  @include vu-card;
  padding: $vu-space;
  margin-bottom: 12px;
}

.channel-card--clickable {
  cursor: pointer;
}

.channel-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.channel-tag {
  font-size: 12px;
  border-radius: 99px;
  padding: 2px 8px;
}

.channel-tag.open {
  background: #fff4e5;
  color: #9a5b00;
}

.channel-tag.done {
  background: #e8f7f2;
  color: #0f7a58;
}

.channel-warn {
  background: #fff4e5;
  border: 1px solid #f3d2a2;
  border-radius: 8px;
  padding: 12px;
}

.channel-dialog {
  min-width: 320px;
  max-width: 520px;
  width: 100%;
}

.channel-dialog-title {
  @include vu-card-title;
  margin-bottom: 12px;
}

.channel-primary {
  @include vu-btn-primary;
}
</style>
