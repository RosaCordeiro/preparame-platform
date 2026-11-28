<template>
  <div id="q-app" class="platform-toolbar">
    <q-header elevated class="platform-toolbar-header">
      <q-toolbar>
        <q-btn flat @click="toogleMenu()" round dense icon="menu"></q-btn>
        <q-toolbar-title
          class="platform-toolbar-title"
          @click="goHome()"
        >Prepara.me</q-toolbar-title>
        <q-space></q-space>
        <q-btn-dropdown stretch flat label="Perfil">
          <q-list class="toolbar-perfil">
            <q-item>
              <q-item-section avatar>
                <q-avatar>
                  <img :src="userAvatarUrl" alt="" />
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ userName }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-separator></q-separator>
            <q-item
              v-if="canAccessProfile"
              @click="goToProfile()"
              clickable
              v-close-popup
              tabindex="0"
            >
              <q-item-section avatar>
                <q-icon color="icon" name="mdi-account"></q-icon>
              </q-item-section>
              <q-item-section>
                <q-item-label>Meu perfil</q-item-label>
              </q-item-section>
            </q-item>
            <q-item @click="logout()" clickable v-close-popup tabindex="0">
              <q-item-section avatar>
                <q-icon color="icon" name="mdi-logout-variant"></q-icon>
              </q-item-section>
              <q-item-section>
                <q-item-label>Sair</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </q-toolbar>
    </q-header>
  </div>
</template>

<script>
import { logoutPlatform } from "src/utils/logoutPlatform";

export default {
  data() {
    return {
      userAvatarUrl: "",
      userName: "",
      userType: "",
    };
  },
  computed: {
    canAccessProfile() {
      return ["ADMIN", "USER", "SPECIALIST"].includes(this.userType);
    },
  },
  methods: {
    toogleMenu: function () {
      this.$parent.$parent.toogleMenu();
    },
    goHome: function () {
      if (this.$router.currentRoute.path !== "/platform") {
        this.$router.push({ path: "/platform" });
      }
    },
    goToProfile: function () {
      this.$router.push({ path: "/profile" });
    },
    onProfileUpdated: function (payload) {
      if (payload && payload.name) {
        this.userName = payload.name;
      }
    },
    logout: function () {
      logoutPlatform(this.$router);
    },
  },
  created() {
    this.userAvatarUrl = localStorage.getItem("userAvatarUrl");
    this.userName = localStorage.getItem("userName");
    this.userType = localStorage.getItem("userType");
    this.$root.$on("profile-updated", this.onProfileUpdated);
  },
  beforeDestroy() {
    this.$root.$off("profile-updated", this.onProfileUpdated);
  },
};
</script>

<style lang="scss">
.q-menu {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.platform-toolbar-header {
  background-color: #fff;
  color: $text-grey;
}

.q-toolbar__title,
.platform-toolbar-title {
  color: $prepara-me-blue;
  font-weight: 700;
  cursor: pointer;
  user-select: none;
}
</style>
