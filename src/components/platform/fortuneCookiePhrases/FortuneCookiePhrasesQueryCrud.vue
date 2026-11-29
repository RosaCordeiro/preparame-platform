<template>
  <div class="fortune-cookie-phrases-crud">
    <CrudQuery
      :title="title"
      :breadcrumbs="breadcrumbs"
      :filters="filters"
      :columns="columns"
      :url="url"
    />
  </div>
</template>

<script>
import CrudQuery from "../../general/crud/CrudQuery.vue";

export default {
  components: {
    CrudQuery,
  },
  data() {
    return {
      title: "Frases do Biscoito",
      url: "fortune-cookie-phrases",
      breadcrumbs: [
        {
          title: "Frases do Biscoito",
          to: "",
        },
      ],
      filters: {
        text: {
          label: "Texto",
          name: "text",
          size: "6",
          row: 1,
          col: 1,
          model: "",
          type: "Input",
          visible: true,
        },
        status: {
          label: "Situação",
          name: "status",
          size: "3",
          row: 1,
          col: 2,
          model: "",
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
            {
              label: "Todos",
              value: "",
            },
          ],
          visible: true,
        },
      },
      columns: [
        {
          name: "id",
          label: "Id",
          align: "left",
          field: "id",
          sortable: true,
          visible: false,
        },
        {
          name: "text",
          label: "Texto",
          align: "left",
          field: "text",
          sortable: true,
          visible: true,
        },
        {
          name: "status",
          label: "Situação",
          align: "left",
          field: "status",
          sortable: true,
          visible: true,
        },
        {
          name: "actions",
          label: "Ações",
          align: "center",
          field: "actions",
          sortable: false,
          style: "width: 10px;",
          visible: true,
        },
      ],
    };
  },
};
</script>

<style></style>
