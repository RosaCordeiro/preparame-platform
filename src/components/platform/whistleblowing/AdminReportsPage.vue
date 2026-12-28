<template>
  <q-page class="channel-page">
    <h1 class="channel-title">Registros do Canal</h1>
    <p class="channel-lead">
      Leitura dos registros com autor e empresa. Só o autor marca resolvido.
    </p>

    <q-table
      flat
      bordered
      :data="reports"
      :columns="columns"
      row-key="id"
      :loading="loading"
      hide-pagination
      :pagination="{ rowsPerPage: 0 }"
      @row-click="(_, row) => openDetail(row.id)"
    >
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          {{ props.row.status === "OPEN" ? "Aberto" : "Resolvido" }}
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="detailOpen">
      <q-card class="channel-dialog" v-if="selected">
        <q-card-section>
          <div class="channel-dialog-title">Registro</div>
          <p><strong>Autor:</strong> {{ selected.author.name }}</p>
          <p><strong>Empresa:</strong> {{ selected.company.name }}</p>
          <p><strong>Categoria:</strong> {{ selected.category.name }}</p>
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
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { showError } from "src/global";
import {
  ensureProfile,
  formatDate,
  getAllPages,
  getJson,
} from "./whistleblowingApi";

export default {
  data() {
    return {
      loading: false,
      reports: [],
      selected: null,
      detailOpen: false,
      columns: [
        {
          name: "author",
          label: "Autor",
          field: (row) => row.author && row.author.name,
          align: "left",
        },
        {
          name: "company",
          label: "Empresa",
          field: (row) => row.company && row.company.name,
          align: "left",
        },
        {
          name: "category",
          label: "Categoria",
          field: (row) => row.category && row.category.name,
          align: "left",
        },
        { name: "status", label: "Status", field: "status", align: "left" },
        {
          name: "createdAt",
          label: "Criado em",
          field: (row) => formatDate(row.createdAt),
          align: "left",
        },
      ],
    };
  },
  methods: {
    formatDate,
    async load() {
      this.loading = true;
      try {
        this.reports = await getAllPages("/whistleblowing/admin/reports");
      } catch (error) {
        showError(error);
      } finally {
        this.loading = false;
      }
    },
    async openDetail(id) {
      try {
        this.selected = await getJson(`/whistleblowing/admin/reports/${id}`);
        this.detailOpen = true;
      } catch (error) {
        showError(error);
      }
    },
  },
  mounted() {
    if (!ensureProfile(["ADMIN"])) {
      this.$router.replace("/platform");
      return;
    }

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

.channel-dialog {
  min-width: 320px;
  max-width: 560px;
  width: 100%;
}

.channel-dialog-title {
  @include vu-card-title;
  margin-bottom: 12px;
}
</style>
