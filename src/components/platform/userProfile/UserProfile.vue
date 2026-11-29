<template>
  <div class="user-profile">
    <q-page class="user-profile-page">
      <Breadcrumbs :breadcrumbs="breadcrumbs" />
      <div class="user-profile-card">
        <h1 class="user-profile-title">Meu perfil</h1>

        <div v-if="loading" class="q-pa-md">
          <q-spinner color="primary" size="40px" />
        </div>

        <div v-else-if="loadError" class="q-pa-md text-negative">
          Não foi possível carregar seus dados. Tente novamente mais tarde.
        </div>

        <q-form v-else class="user-profile-form" @submit.prevent="save">
          <label class="user-profile-label">Nome</label>
          <q-input
            v-model="form.name"
            outlined
            dense
            :disable="saving"
            :rules="[requiredRule]"
            lazy-rules
          />

          <label class="user-profile-label">E-mail</label>
          <q-input
            v-model="form.email"
            outlined
            dense
            type="email"
            :disable="saving"
            :rules="[requiredRule]"
            lazy-rules
          />

          <label class="user-profile-label">Documento</label>
          <q-input
            v-model="form.documentId"
            outlined
            dense
            :disable="saving"
            :rules="[requiredRule]"
            lazy-rules
          />

          <q-btn
            type="submit"
            class="user-profile-save"
            label="Salvar"
            :loading="saving"
            :disable="saving"
            unelevated
            no-caps
          />
        </q-form>
      </div>
    </q-page>
  </div>
</template>

<script>
import axios from "axios";
import { saveCrud } from "../../general/crud/utils/saveCrud.js";
import { baseApiUrl, showError, showSuccess } from "../../../global.js";
import Breadcrumbs from "../../general/Breacrumbs.vue";

export default {
  components: {
    Breadcrumbs,
  },
  data() {
    return {
      loading: true,
      loadError: false,
      saving: false,
      originalUser: null,
      breadcrumbs: [{ title: "Meu perfil", to: "" }],
      form: {
        name: "",
        email: "",
        documentId: "",
      },
    };
  },
  mounted() {
    this.loadUser();
  },
  methods: {
    requiredRule(val) {
      return !!(val && String(val).trim()) || "Campo obrigatório";
    },
    async loadUser() {
      this.loading = true;
      this.loadError = false;

      const userId = localStorage.getItem("userId");

      try {
        const config = {
          method: "GET",
          headers: {
            authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          url: `${baseApiUrl}/users/${userId}`,
        };

        const response = await axios(config);
        const data = response.data;
        const user = Array.isArray(data) ? data[0] : data;

        if (!user) {
          this.loadError = true;
          return;
        }

        this.originalUser = { ...user };
        this.form.name = user.name || "";
        this.form.email = user.email || "";
        this.form.documentId = user.documentId || "";
      } catch (err) {
        this.loadError = true;
        showError(err);
      } finally {
        this.loading = false;
      }
    },
    async save() {
      const name = (this.form.name || "").trim();
      const email = (this.form.email || "").trim();
      const documentId = (this.form.documentId || "").trim();

      if (!name || !email || !documentId) {
        return;
      }

      if (!this.originalUser) {
        return;
      }

      this.saving = true;

      try {
        const payload = {
          ...this.originalUser,
          name,
          email,
          documentId,
        };

        const result = await saveCrud("/users", payload);

        if (!result || result === false) {
          return;
        }

        this.form.name = name;
        this.form.email = email;
        this.form.documentId = documentId;
        this.originalUser = { ...payload };

        localStorage.setItem("userName", name);
        localStorage.setItem("userEmail", email);

        this.$root.$emit("profile-updated", { name });

        showSuccess("Perfil atualizado com sucesso.");
      } catch (err) {
        showError(err);
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style lang="scss">
@import "../../../css/platform/visao-usuarios-tokens";

.user-profile-page {
  min-height: 100%;
  padding: 24px;
  font-family: $vu-font;
  color: $vu-texto;
  background: $vu-fundo;

  .user-profile-card {
    @include vu-card;
    max-width: 520px;
    padding: 24px;
  }

  .user-profile-title {
    @include vu-section-title;
    margin-bottom: 8px;
  }

  .user-profile-label {
    display: block;
    font-family: $vu-font;
    font-size: 0.85rem;
    font-weight: 600;
    margin: 12px 0 6px;
    color: $vu-texto-forte;
  }

  .user-profile-save {
    @include vu-btn-primary;
    margin-top: 20px;
    padding: 12px 20px;
  }
}
</style>
