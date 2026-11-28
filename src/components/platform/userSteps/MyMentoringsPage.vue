<template>
  <q-page class="user-steps-page">
    <h1 class="user-steps-title">Minhas mentorias</h1>

    <div v-if="loading" class="user-steps-wait">
      <q-spinner color="primary" size="40px" />
    </div>

    <p v-else-if="schedules.length === 0" class="user-steps-body">
      Você ainda não tem mentorias marcadas.
    </p>

    <template v-else>
      <div
        v-for="(schedule, index) in schedules"
        :key="'mentoring-' + index"
        class="user-steps-card"
      >
        <div class="user-steps-card-title">{{ typeLabel(schedule) }}</div>
        <p class="user-steps-body">
          {{ formatDateToStringWithHour(schedule.dateSchedule) }}
        </p>
        <p class="user-steps-body">{{ productName(schedule) }}</p>
        <p v-if="conductorName(schedule)" class="user-steps-body">
          {{ conductorName(schedule) }}
        </p>
      </div>
    </template>
  </q-page>
</template>

<script>
import { filterCrud } from "src/components/general/crud/utils/filterCrud";
import {
  formatDateToStringMasked,
  formatDateToStringWithHour,
} from "src/utils/formatDate";

export default {
  data() {
    return {
      loading: true,
      schedules: [],
    };
  },
  methods: {
    formatDateToStringWithHour,
    typeLabel(schedule) {
      if (schedule && schedule.type === "group") {
        return "Mentoria coletiva";
      }

      return "Mentoria individual";
    },
    productName(schedule) {
      try {
        const name = schedule.product.name;
        if (name === null || name === undefined || name === "") {
          return "Serviço não identificado";
        }

        return name;
      } catch (error) {
        return "Serviço não identificado";
      }
    },
    conductorName(schedule) {
      try {
        const name = schedule.specialist.name;
        if (name === null || name === undefined || name === "") {
          return "";
        }

        return name;
      } catch (error) {
        return "";
      }
    },
    async readSchedules(filters, url, type) {
      try {
        const result = await filterCrud(filters, url);
        if (!Array.isArray(result)) {
          return [];
        }

        return result.map((schedule) => {
          schedule.type = type;
          return schedule;
        });
      } catch (error) {
        return [];
      }
    },
    async loadMentorings() {
      this.loading = true;

      const dateBegin = new Date();
      const dateEnd = new Date();

      // Janela do ramo USER de home/templates/Schedule.vue.
      dateBegin.setDate(dateBegin.getDate() - 1000);
      dateEnd.setDate(dateEnd.getDate() + 1000);

      const filters = [
        {
          name: "userId",
          model: localStorage.getItem("userId"),
        },
        {
          name: "status",
          model: "UNAVAILABLE",
        },
        {
          name: "dateBegin",
          model: formatDateToStringMasked(dateBegin, "yyyy-mm-dd"),
        },
        {
          name: "dateEnd",
          model: formatDateToStringMasked(dateEnd, "yyyy-mm-dd"),
        },
      ];

      const individual = await this.readSchedules(
        filters,
        "specialists/schedule",
        "individual"
      );
      const collective = await this.readSchedules(
        filters,
        "mentoring/schedule-list",
        "group"
      );

      let schedules = individual.concat(collective);
      schedules.sort((a, b) => (a.dateSchedule > b.dateSchedule ? 1 : -1));
      schedules = schedules.filter(
        (schedule, index, self) =>
          index === self.findIndex((item) => item.id === schedule.id)
      );

      this.schedules = schedules;
      this.loading = false;
    },
  },
  mounted() {
    this.loadMentorings();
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
  margin: 0 0 8px;
}

.user-steps-wait {
  padding: $vu-space 0;
}

.user-steps-card {
  @include vu-card;
  padding: $vu-space;
  margin-bottom: $vu-space;
}

.user-steps-card-title {
  @include vu-card-title;
  margin-bottom: 8px;
}
</style>
