<template>
  <q-page class="channel-page">
    <h1 class="channel-title">Registro de Canal de Denúncias</h1>
    <p class="channel-lead">
      Leitura dos registros com autor e empresa. Só o autor marca resolvido.
    </p>

    <UiFilterPanel :notice="countLabel" :selected-filters="selectedFilters">
      <q-input
        v-model="filters.author"
        outlined
        dense
        clearable
        label="Autor"
      />
      <q-select
        v-for="field in selectFields"
        :key="field.key"
        v-model="filters[field.key]"
        :options="field.options"
        outlined
        dense
        clearable
        emit-value
        map-options
        options-dense
        :label="field.label"
      />
      <q-input
        v-model="filters.from"
        outlined
        dense
        clearable
        stack-label
        type="date"
        label="Criado de"
      />
      <q-input
        v-model="filters.to"
        outlined
        dense
        clearable
        stack-label
        type="date"
        label="Criado até"
      />
    </UiFilterPanel>

    <div v-if="filteredReports.length > 0" class="channel-chart">
      <div class="channel-chart-title">Registros por categoria</div>
      <p v-if="hiddenCategories > 0" class="channel-muted">
        As {{ chartTotals.length }} categorias com mais registros. Outras
        {{ hiddenCategories }} ficaram fora do gráfico.
      </p>
      <ChartApex
        type="bar"
        :height="chartHeight"
        :options="chartOptions"
        :series="chartSeries"
      />
    </div>

    <q-table
      flat
      bordered
      no-data-label="Nenhum registro encontrado."
      :data="filteredReports"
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
import ChartApex from "../../general/charts/ChartApex.vue";
import UiFilterPanel from "../../general/ui/UiFilterPanel.vue";
import {
  ensureProfile,
  formatDate,
  getAllPages,
  getJson,
} from "./whistleblowingApi";
import {
  STATUS_LABELS,
  filterReports,
  optionsFrom,
  totalsByCategory,
} from "./whistleblowingFilters";

const CHART_LIMIT = 10;

export default {
  components: { ChartApex, UiFilterPanel },
  data() {
    return {
      loading: false,
      reports: [],
      filters: {
        author: "",
        companyId: null,
        categoryId: null,
        status: null,
        from: "",
        to: "",
      },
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
  computed: {
    filteredReports() {
      return filterReports(this.reports, this.filters);
    },
    selectFields() {
      return [
        {
          key: "companyId",
          label: "Empresa",
          options: optionsFrom(this.reports, "company"),
        },
        {
          key: "categoryId",
          label: "Categoria",
          options: optionsFrom(this.reports, "category"),
        },
        {
          key: "status",
          label: "Status",
          options: Object.entries(STATUS_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
      ];
    },
    selectedFilters() {
      const { author, from, to } = this.filters;
      const formatDay = (day) => day.split("-").reverse().join("/");
      const selects = this.selectFields.map(({ key, label, options }) => {
        const option = options.find(({ value }) => value === this.filters[key]);
        return option && `${label}: ${option.label}`;
      });

      return [
        author && `Autor: ${author}`,
        ...selects,
        from && `De: ${formatDay(from)}`,
        to && `Até: ${formatDay(to)}`,
      ].filter(Boolean);
    },
    countLabel() {
      const open = this.filteredReports.filter(
        (report) => report.status === "OPEN"
      ).length;
      const total = this.filteredReports.length;
      return `${total} registros: ${open} abertos, ${total - open} resolvidos`;
    },
    allTotals() {
      return totalsByCategory(this.filteredReports);
    },
    chartTotals() {
      return this.allTotals.slice(0, CHART_LIMIT);
    },
    hiddenCategories() {
      return this.allTotals.length - this.chartTotals.length;
    },
    chartHeight() {
      return 110 + this.chartTotals.length * 34;
    },
    chartSeries() {
      return [
        { name: "Abertos", data: this.chartTotals.map((item) => item.open) },
        {
          name: "Resolvidos",
          data: this.chartTotals.map((item) => item.resolved),
        },
      ];
    },
    chartOptions() {
      const highest = Math.max(
        ...this.chartTotals.map((item) => item.open + item.resolved),
        1
      );
      // Passo inteiro, para a escala nao pular numeros.
      const step = Math.ceil(highest / 6);
      const ticks = Math.ceil(highest / step);

      return {
        chart: { stacked: true, toolbar: { show: false } },
        colors: ["#f5a623", "#15aa7c"],
        plotOptions: { bar: { horizontal: true, barHeight: "60%" } },
        xaxis: {
          categories: this.chartTotals.map((item) => item.name),
          min: 0,
          max: step * ticks,
          tickAmount: ticks,
          labels: { formatter: (value) => String(Math.round(value)) },
        },
        yaxis: { labels: { maxWidth: 260 } },
        dataLabels: { formatter: (value) => value || "" },
        legend: { position: "top", horizontalAlign: "left" },
        grid: { borderColor: "#e6eaf0" },
      };
    },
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

.channel-chart {
  @include vu-card;
  padding: 20px;
  margin-bottom: 24px;
}

.channel-chart-title {
  @include vu-card-title;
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
