<template>
  <q-page class="channel-page">
    <h1 class="channel-title">Relatório por categoria</h1>
    <p class="channel-lead">
      Totais da sua empresa. O texto e o autor não aparecem. Uma categoria só
      entra quando tem pelo menos 5 registros.
    </p>

    <div v-if="loading" class="channel-muted">Carregando…</div>

    <div v-else-if="items.length === 0" class="channel-card">
      Não há linha disponível. É preciso pelo menos 5 registros na mesma
      categoria.
    </div>

    <q-table
      v-else
      flat
      bordered
      :data="items"
      :columns="columns"
      row-key="categoryId"
      hide-pagination
      :pagination="{ rowsPerPage: 0 }"
    />
  </q-page>
</template>

<script>
import { showError } from "src/global";
import { ensureProfile, getJson } from "./whistleblowingApi";

export default {
  data() {
    return {
      loading: false,
      items: [],
      columns: [
        {
          name: "categoryName",
          label: "Categoria",
          field: "categoryName",
          align: "left",
        },
        { name: "total", label: "Total", field: "total", align: "left" },
        { name: "open", label: "Abertos", field: "open", align: "left" },
        {
          name: "resolved",
          label: "Resolvidos",
          field: "resolved",
          align: "left",
        },
      ],
    };
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const result = await getJson("/whistleblowing/report");
        this.items = result.items || [];
      } catch (error) {
        showError(error);
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    if (!ensureProfile(["COMPANY_ADMIN"])) {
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

.channel-card {
  @include vu-card;
  padding: $vu-space;
}
</style>
