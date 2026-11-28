<template>
  <q-page class="user-steps-page">
    <h1 class="user-steps-title">Mentorias coletivas</h1>

    <div v-if="loading" class="user-steps-wait">
      <q-spinner color="primary" size="40px" />
    </div>

    <template v-else-if="loadFailed">
      <p class="user-steps-body">Não foi possível carregar as sessões.</p>
    </template>

    <template v-else>
      <p v-if="sessions.length === 0" class="user-steps-body">
        Não há sessão de mentoria coletiva.
      </p>

      <div
        v-for="(session, index) in sessions"
        :key="'session-' + index"
        class="user-steps-card user-steps-card--link"
        :class="{ 'user-steps-card--selected': isSelected(session) }"
        @click="selectSession(session)"
      >
        <div class="user-steps-card-title">{{ sessionTitle(session) }}</div>
        <p class="user-steps-body">{{ mentorName(session) }}</p>
        <p class="user-steps-body">{{ formatDateToStringWithHour(session.date) }}</p>
      </div>

      <div v-if="selectedSession" class="user-steps-card">
        <div class="user-steps-card-title">{{ sessionTitle(selectedSession) }}</div>
        <p class="user-steps-body">{{ mentorName(selectedSession) }}</p>
        <p class="user-steps-body">
          {{ formatDateToStringWithHour(selectedSession.date) }}
        </p>
        <q-img
          v-if="sessionImage(selectedSession)"
          :src="sessionImage(selectedSession)"
          :ratio="16 / 9"
          class="user-steps-image"
        />
        <div class="user-steps-participate">
          <q-btn
            class="user-steps-primary"
            label="Participar"
            unelevated
            no-caps
            :disable="participateDisabled(selectedSession)"
            @click="participate(selectedSession)"
          />
          <q-tooltip v-if="selectedSession.participating">
            <div>Você já está participando dessa mentoria!</div>
          </q-tooltip>
        </div>
      </div>

      <p v-else-if="sessionMissing && sessions.length > 0" class="user-steps-body">
        Esta sessão não está na lista.
      </p>
    </template>
  </q-page>
</template>

<script>
import { filterCrud } from "src/components/general/crud/utils/filterCrud";
import { saveCrud } from "src/components/general/crud/utils/saveCrud";
import { formatDateToStringWithHour } from "src/utils/formatDate";

function readAdept() {
  return (
    (localStorage.getItem("companyId") !== "" &&
      localStorage.getItem("companyId") !== null &&
      localStorage.getItem("companyId") !== "null") ||
    (localStorage.getItem("companyNameSignIn") !== "" &&
      localStorage.getItem("companyNameSignIn") !== null &&
      localStorage.getItem("companyNameSignIn") !== "null")
  );
}

export default {
  data() {
    return {
      loading: true,
      loadFailed: false,
      submitting: false,
      sessions: [],
      adept: readAdept(),
    };
  },
  computed: {
    selectedSession() {
      const queryId = this.$route.query.sessao;
      if (queryId === undefined || queryId === null || queryId === "") {
        return null;
      }

      return (
        this.sessions.find(
          (session) => String(session.id) === String(queryId)
        ) || null
      );
    },
    sessionMissing() {
      const queryId = this.$route.query.sessao;
      if (queryId === undefined || queryId === null || queryId === "") {
        return false;
      }

      return !this.selectedSession;
    },
  },
  methods: {
    formatDateToStringWithHour,
    sessionTitle(session) {
      if (
        !session ||
        session.title === null ||
        session.title === undefined ||
        session.title === ""
      ) {
        return "N/A";
      }

      return session.title;
    },
    mentorName(session) {
      if (!session || session.mentor === null || session.mentor === undefined) {
        return "N/A";
      }

      if (
        session.mentor.name === null ||
        session.mentor.name === undefined ||
        session.mentor.name === ""
      ) {
        return "N/A";
      }

      return session.mentor.name;
    },
    sessionImage(session) {
      if (!session || typeof session.image !== "string" || session.image === "") {
        return "";
      }

      return session.image;
    },
    isSelected(session) {
      return (
        this.selectedSession &&
        String(session.id) === String(this.selectedSession.id)
      );
    },
    participateDisabled(session) {
      return (
        !this.adept ||
        !session.available ||
        session.participating ||
        this.submitting
      );
    },
    selectSession(session) {
      if (String(this.$route.query.sessao) === String(session.id)) {
        return;
      }

      this.$router.replace({ query: { sessao: session.id } }).catch((err) => {
        console.error("[CollectiveMentoringPage] Erro na navegação:", err);
      });
    },
    applyAvailability(sessions) {
      return sessions.map((session) => {
        // Conta copiada de ExternalUserMentoringSchedule.listSchedule (ADR-05).
        const eventDate = new Date(session.date).setHours(
          new Date(session.date).getHours() + 3
        );
        const dateNow = new Date().setHours(new Date().getHours());
        session.available = !(eventDate < dateNow);

        return {
          ...session,
        };
      });
    },
    async loadSessions(keepPreviousOnFailure) {
      this.loading = true;
      if (!keepPreviousOnFailure) {
        this.loadFailed = false;
      }

      try {
        const response = await filterCrud([], "mentoring");

        if (!response || !Array.isArray(response.data)) {
          if (!keepPreviousOnFailure) {
            this.sessions = [];
            this.loadFailed = true;
          }
          return;
        }

        this.sessions = this.applyAvailability(response.data);
        this.loadFailed = false;
      } catch (error) {
        if (!keepPreviousOnFailure) {
          this.sessions = [];
          this.loadFailed = true;
        }
      } finally {
        this.loading = false;
      }
    },
    async participate(session) {
      const adept = readAdept();
      this.adept = adept;

      if (
        !adept ||
        !session ||
        !session.available ||
        session.participating ||
        this.submitting
      ) {
        return;
      }

      this.submitting = true;

      try {
        const response = await saveCrud("mentoring/addParticipant", {
          email: localStorage.getItem("userEmail"),
          mentoringId: session.id,
        });

        if (response && response.status == 200) {
          this.$q.notify({
            message: "Participação confirmada com sucesso!",
            color: "positive",
            icon: "check",
          });
          session.participating = true;
          await this.loadSessions(true);
        } else {
          this.$q.notify({
            message: "Erro ao confirmar participação!",
            color: "negative",
            icon: "warning",
          });
        }
      } finally {
        this.submitting = false;
      }
    },
  },
  mounted() {
    this.loadSessions(false);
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

.user-steps-card--link {
  cursor: pointer;
}

.user-steps-card--selected {
  border-color: $vu-azul;
}

.user-steps-card-title {
  @include vu-card-title;
  margin-bottom: 8px;
}

.user-steps-image {
  border-radius: $vu-card-radius;
  margin: 8px 0 16px;
  max-width: 280px;
}

.user-steps-participate {
  display: inline-block;
  margin-top: 8px;
}

.user-steps-primary {
  @include vu-btn-primary;
}
</style>
