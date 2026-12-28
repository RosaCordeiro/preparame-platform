<template>
  <q-page class="channel-page">
    <h1 class="channel-title">Categorias de Canal de Denúncias</h1>
    <p class="channel-lead">
      Categorias globais usadas no formulário do Canal de Denúncia.
    </p>

    <div class="channel-toolbar">
      <q-btn
        class="channel-primary"
        unelevated
        no-caps
        label="Nova categoria"
        @click="openCreate"
      />
    </div>

    <UiFilterPanel :notice="countLabel" :selected-filters="selectedFilters">
      <q-input
        v-model="filters.name"
        outlined
        dense
        clearable
        label="Nome"
      />
      <q-select
        v-model="filters.status"
        :options="statusOptions"
        outlined
        dense
        clearable
        emit-value
        map-options
        label="Situação"
      />
    </UiFilterPanel>

    <q-table
      flat
      bordered
      no-data-label="Nenhuma categoria encontrada."
      :data="filteredCategories"
      :columns="columns"
      row-key="id"
      :loading="loading"
      hide-pagination
      :pagination="{ rowsPerPage: 0 }"
    >
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          {{ props.row.status === "ACTIVE" ? "Ativa" : "Inativa" }}
        </q-td>
      </template>
      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat dense no-caps label="Editar" @click="openEdit(props.row)" />
          <q-btn
            flat
            dense
            no-caps
            :label="props.row.status === 'ACTIVE' ? 'Desativar' : 'Ativar'"
            @click="toggleStatus(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <q-dialog v-model="dialogOpen">
      <q-card class="channel-dialog">
        <q-card-section>
          <div class="channel-dialog-title">
            {{ form.id ? "Editar categoria" : "Nova categoria" }}
          </div>
          <q-input v-model="form.name" outlined label="Nome" maxlength="120" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat no-caps label="Cancelar" v-close-popup />
          <q-btn
            class="channel-primary"
            unelevated
            no-caps
            label="Salvar"
            :loading="saving"
            @click="save"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { showError, showSuccess } from "src/global";
import UiFilterPanel from "../../general/ui/UiFilterPanel.vue";
import { ensureProfile, getAllPages, sendJson } from "./whistleblowingApi";
import { filterCategories } from "./whistleblowingFilters";

export default {
  components: { UiFilterPanel },
  data() {
    return {
      loading: false,
      saving: false,
      dialogOpen: false,
      categories: [],
      filters: { name: "", status: null },
      statusOptions: [
        { label: "Ativa", value: "ACTIVE" },
        { label: "Inativa", value: "INACTIVE" },
      ],
      form: { id: null, name: "" },
      columns: [
        { name: "name", label: "Nome", field: "name", align: "left" },
        { name: "status", label: "Situação", field: "status", align: "left" },
        { name: "actions", label: "Ações", field: "id", align: "right" },
      ],
    };
  },
  computed: {
    filteredCategories() {
      return filterCategories(this.categories, this.filters);
    },
    countLabel() {
      return `${this.filteredCategories.length} de ${this.categories.length} categorias`;
    },
    selectedFilters() {
      const status = this.statusOptions.find(
        (option) => option.value === this.filters.status
      );
      return [
        this.filters.name && `Nome: ${this.filters.name}`,
        status && `Situação: ${status.label}`,
      ].filter(Boolean);
    },
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        this.categories = await getAllPages("/whistleblowing/admin/categories");
      } catch (error) {
        showError(error);
      } finally {
        this.loading = false;
      }
    },
    openCreate() {
      this.form = { id: null, name: "" };
      this.dialogOpen = true;
    },
    openEdit(category) {
      this.form = { id: category.id, name: category.name };
      this.dialogOpen = true;
    },
    async save() {
      this.saving = true;
      try {
        if (this.form.id) {
          await sendJson(
            "put",
            `/whistleblowing/admin/categories/${this.form.id}`,
            { name: this.form.name }
          );
        } else {
          await sendJson("post", "/whistleblowing/admin/categories", {
            name: this.form.name,
          });
        }
        showSuccess("Categoria salva.");
        this.dialogOpen = false;
        await this.load();
      } catch (error) {
        showError(error);
      } finally {
        this.saving = false;
      }
    },
    async toggleStatus(category) {
      try {
        await sendJson(
          "patch",
          `/whistleblowing/admin/categories/${category.id}/status`,
          {
            status: category.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
          }
        );
        await this.load();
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

.channel-lead {
  @include vu-body;
}

.channel-toolbar {
  margin: 16px 0;
}

.channel-dialog {
  min-width: 320px;
  max-width: 480px;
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
