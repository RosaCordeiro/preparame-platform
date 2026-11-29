<template>
  <div class="fortune-cookie-phrases-crud">
    <CrudRegister
      :breadcrumbs="breadcrumbs"
      :title="title"
      :tables="tables"
      :registerType="registerType"
    />
  </div>
</template>

<script>
import CrudRegister from "../../general/crud/CrudRegister.vue";
import { openEditCrud } from "../../general/crud/utils/openEditCrud.js";
import { saveCrud } from "../../general/crud/utils/saveCrud.js";
import { showError } from "../../../global.js";

export default {
  components: {
    CrudRegister,
  },
  data: () => {
    return {
      registerType: "unique",
      editUrl: "/fortune-cookie-phrases",
      tables: {
        mainTable: {
          id: null,
          apiUrl: "/fortune-cookie-phrases",
          registerColumns: {
            id: {
              label: "Id",
              name: "id",
              size: "12",
              row: 1,
              col: 1,
              model: "",
              type: "Input",
              visible: false,
            },
            text: {
              label: "Texto",
              name: "text",
              size: "12",
              row: 2,
              col: 1,
              model: "",
              type: "Input",
              visible: true,
            },
            status: {
              label: "Situação",
              name: "status",
              size: "4",
              row: 3,
              col: 1,
              model: "ACTIVE",
              type: "Select",
              options: [
                {
                  label: "Ativo",
                  value: "ACTIVE",
                },
                {
                  label: "Inativo",
                  value: "INACTIVE",
                },
              ],
              visible: true,
            },
          },
        },
      },
      breadcrumbs: [
        {
          title: "Frases do Biscoito",
          to: "/fortune-cookie-phrases",
        },
        {
          title: "Cadastro de Frase",
          to: "",
        },
      ],
      title: "Cadastro de Frase do Biscoito",
    };
  },
  created() {
    this.id = this.$router.history.current.params.id;
    openEditCrud(this.id, this.editUrl, this.tables);
  },
  methods: {
    save: async function (data) {
      try {
        const created = await saveCrud(
          this.tables.mainTable.apiUrl,
          data.mainTable
        );
        return created;
      } catch (err) {
        showError(err);
        return false;
      }
    },
  },
};
</script>

<style></style>
