<template>
  <q-page>
    <Breadcrumbs :breadcrumbs="breadcrumbs" />
    <div class="crud-filter-content">
      <div class="q-mt-lg">
        <h4 class="dashboard-title q-mb-lg">Contrate Open to Work</h4>

        <q-card class="filter-card">
          <q-card-section class="row justify-center title-card">
            <b>Profissionais Open to Work</b>
          </q-card-section>
          <q-card-section>
            <p class="text-body2 text-grey-8 q-mb-md">
              Profissionais de outras empresas que autorizaram aparecer no
              programa de recolocação (LinkedIn opcional).
            </p>
            <div class="row q-gutter-md q-mb-md items-end">
              <RhFilterSelect
                v-for="field in filterFields"
                :key="field.key"
                v-model="openToWorkFilters[field.key]"
                multiple
                :label="field.label"
                :options="field.options"
                :disabled="field.options.length === 0"
                class="col-12 col-md-3"
              />
              <div class="col-12 col-md-auto row q-gutter-sm">
                <q-btn
                  label="Filtrar"
                  color="primary"
                  class="btn-generate"
                  @click="loadOpenToWorkCandidates"
                  :loading="loadingOpenToWork"
                />
                <q-btn
                  label="Limpar"
                  class="btn-clear-filters"
                  @click="clearOpenToWorkFilters"
                />
              </div>
            </div>
            <q-table
              :data="openToWorkCandidates"
              :columns="openToWorkColumns"
              row-key="id"
              flat
              bordered
              :loading="loadingOpenToWork"
              no-data-label="Nenhum profissional disponível no momento."
            >
              <template v-slot:body-cell-name="props">
                <q-td :props="props">
                  {{ formatPersonName(props.row.name) }}
                </q-td>
              </template>
              <template v-slot:body-cell-linkedinUrl="props">
                <q-td :props="props">
                  <q-btn
                    v-if="props.row.linkedinUrl"
                    tag="a"
                    :href="props.row.linkedinUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    label="Ver perfil"
                    color="primary"
                    dense
                    unelevated
                    no-caps
                    class="otw-btn-profile"
                  />
                  <q-btn
                    v-else
                    label="Ver perfil"
                    color="primary"
                    dense
                    unelevated
                    no-caps
                    class="otw-btn-profile"
                    @click="notifyMissingLinkedin"
                  />
                </q-td>
              </template>
            </q-table>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import axios from "axios";
import { baseApiUrl, showError } from "../../../global";
import Breadcrumbs from "../../general/Breacrumbs.vue";
import RhFilterSelect from "../home/company/RhFilterSelect.vue";
import { uniqueOptions } from "../../../utils/filterOptions";
import { toTitleCasePersonName } from "../../../utils/firstName";

const emptyFilters = () => ({
  position: [],
  department: [],
  city: [],
  state: [],
  segmentId: [],
  subsegmentId: [],
});

export default {
  name: 'OpenToWorkReport',
  components: {
    Breadcrumbs,
    RhFilterSelect,
  },
  data() {
    return {
      breadcrumbs: [{ title: "Open to Work", to: "" }],
      segments: [],
      subsegments: [],
      openToWorkFilters: emptyFilters(),
      candidateOptions: { position: [], department: [], city: [], state: [] },
      openToWorkCandidates: [],
      loadingOpenToWork: false,
      openToWorkColumns: [
        { name: 'name', label: 'Nome', align: 'left', field: 'name' },
        { name: 'position', label: 'Cargo', align: 'left', field: 'position' },
        { name: 'department', label: 'Área', align: 'left', field: 'department' },
        { name: 'segmentName', label: 'Segmento', align: 'left', field: 'segmentName' },
        { name: 'subsegmentName', label: 'Subsegmento', align: 'left', field: 'subsegmentName' },
        { name: 'city', label: 'Cidade', align: 'left', field: 'city' },
        { name: 'state', label: 'Estado', align: 'left', field: 'state' },
        { name: 'linkedinUrl', label: 'LinkedIn', align: 'center', field: 'linkedinUrl' },
      ]
    };
  },
  computed: {
    filteredSubsegments() {
      const { segmentId } = this.openToWorkFilters;

      return segmentId.length === 0
        ? this.subsegments
        : this.subsegments.filter((s) => segmentId.includes(s.segmentId));
    },
    filterFields() {
      const toOptions = (list) =>
        list.map(({ id, name }) => ({ label: name, value: id }));

      return [
        { key: 'position', label: 'Cargo', options: this.candidateOptions.position },
        { key: 'department', label: 'Área', options: this.candidateOptions.department },
        { key: 'city', label: 'Cidade', options: this.candidateOptions.city },
        { key: 'state', label: 'Estado', options: this.candidateOptions.state },
        { key: 'segmentId', label: 'Segmento', options: toOptions(this.segments) },
        { key: 'subsegmentId', label: 'Subsegmento', options: toOptions(this.filteredSubsegments) },
      ];
    },
  },
  watch: {
    "openToWorkFilters.segmentId"() {
      const available = this.filteredSubsegments.map(({ id }) => id);

      this.openToWorkFilters.subsegmentId =
        this.openToWorkFilters.subsegmentId.filter((id) => available.includes(id));
    },
  },
  methods: {
    formatPersonName(name) {
      return toTitleCasePersonName(name);
    },
    clearOpenToWorkFilters() {
      this.openToWorkFilters = emptyFilters();
      this.loadOpenToWorkCandidates();
    },
    notifyMissingLinkedin() {
      this.$q.notify({
        type: 'warning',
        message:
          'LinkedIn não informado. Atualize o perfil do colaborador para visualizar o link.',
        timeout: 4000,
      });
    },
    async loadSegmentsAndSubsegments() {
      try {
        const headers = {
          authorization: `Bearer ${localStorage.getItem("token")}`,
        };
        const [segmentsRes, subsegmentsRes] = await Promise.all([
          axios.get(`${baseApiUrl}/segments`, { headers }),
          axios.get(`${baseApiUrl}/subsegments`, { headers }),
        ]);
        this.segments = segmentsRes.data || [];
        this.subsegments = subsegmentsRes.data || [];
      } catch (error) {
        showError(error);
      }
    },
    async loadOpenToWorkCandidates() {
      this.loadingOpenToWork = true;

      try {
        const params = {};
        Object.entries(this.openToWorkFilters).forEach(([name, values]) => {
          if (values && values.length > 0) params[name] = JSON.stringify(values);
        });

        const response = await axios.get(
          `${baseApiUrl}/companies/employees/open-to-work`,
          {
            headers: {
              authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            params,
          }
        );

        this.openToWorkCandidates = response.data || [];

        // Sem filtro a lista vem completa: é dela que saem as opções.
        if (Object.keys(params).length === 0) {
          Object.keys(this.candidateOptions).forEach((field) => {
            this.candidateOptions[field] = uniqueOptions(this.openToWorkCandidates, field);
          });
        }
      } catch (error) {
        showError(error);
      } finally {
        this.loadingOpenToWork = false;
      }
    }
  },
  mounted() {
    this.loadSegmentsAndSubsegments();
    this.loadOpenToWorkCandidates();
  }
};
</script>

<style scoped>
.crud-filter-content {
  padding: 20px 50px;
}

.filter-card {
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
}

.btn-generate {
  border-radius: 5px;
  background-color: rgba(26, 39, 183, 1) !important;
  color: white !important;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
}

.btn-clear-filters {
  border-radius: 5px;
  background-color: #4CAF50 !important;
  color: white !important;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
}

.title-card {
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: rgba(26, 39, 183, 1);
}

.dashboard-title {
  background-color: rgba(26, 39, 183, 1);
  color: white;
  padding: 12px 20px;
  border-radius: 8px;
  font-weight: 700;
  font-family: "Montserrat", sans-serif;
  text-align: center;
}

.linkedin-missing {
  color: rgba(26, 39, 183, 1);
  text-decoration: underline;
  cursor: pointer;
}

.otw-btn-profile {
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
  border-radius: 5px;
  padding: 4px 14px !important;
  min-height: 28px;
}

@media (max-width: 768px) {
  .crud-filter-content {
    padding: 20px 15px;
  }
}
</style>
