<template>
  <q-page class="user-steps-page">
    <h1 class="user-steps-title">Agendar mentoria individual</h1>

    <div v-if="loading" class="user-steps-wait">
      <q-spinner color="primary" size="40px" />
    </div>

    <p v-else-if="loadFailed" class="user-steps-body">
      Não foi possível carregar os produtos.
    </p>

    <p v-else-if="products.length === 0" class="user-steps-body">
      Não há produto para agendar.
    </p>

    <template v-else>
      <template v-for="(product, index) in products">
        <div
          v-if="!canOpen(product)"
          :key="'product-' + index"
          class="user-steps-card"
        >
          <div class="user-steps-card-title">{{ productLabel(product) }}</div>
          <p v-if="product.scheduled" class="user-steps-body">
            Agendamento realizado
          </p>
        </div>
        <div
          v-else
          :key="'product-open-' + index"
          class="user-steps-card user-steps-card--link"
          @click="openSchedule(product)"
        >
          <div class="user-steps-card-title">{{ productLabel(product) }}</div>
        </div>
      </template>
    </template>
  </q-page>
</template>

<script>
import { filterCrud } from "src/components/general/crud/utils/filterCrud";

export default {
  data() {
    return {
      loading: true,
      loadFailed: false,
      products: [],
    };
  },
  methods: {
    productLabel(product) {
      if (
        !product ||
        product.name === null ||
        product.name === undefined ||
        product.name === ""
      ) {
        return "Serviço não identificado";
      }

      return product.name;
    },
    hasProductId(product) {
      return (
        product &&
        product.id !== undefined &&
        product.id !== null &&
        product.id !== ""
      );
    },
    canOpen(product) {
      return product && product.scheduled !== true && this.hasProductId(product);
    },
    openSchedule(product) {
      if (!this.canOpen(product)) {
        return;
      }

      this.$router
        .push({ path: "/products/schedule/" + product.id })
        .catch((err) => {
          console.error("[ScheduleIndividualPage] Erro na navegação:", err);
        });
    },
    unirProdutos(array) {
      const produtosUnicos = {};

      array.forEach((produto) => {
        if (produtosUnicos[produto.id]) {
          produtosUnicos[produto.id].availableQuantity +=
            produto.availableQuantity;
        } else {
          produtosUnicos[produto.id] = produto;
        }
      });

      return Object.values(produtosUnicos);
    },
    async loadProducts() {
      this.loading = true;
      this.loadFailed = false;
      this.products = [];

      try {
        const userProducts = await filterCrud(
          [
            {
              name: "userId",
              model: localStorage.getItem("userId"),
            },
          ],
          "users/products"
        );

        if (!Array.isArray(userProducts)) {
          this.loadFailed = true;
          return;
        }

        const collected = [];

        userProducts.forEach((userProduct) => {
          if (!userProduct || !userProduct.product) {
            return;
          }

          userProduct.product.availableQuantity = userProduct.availableQuantity;
          collected.push(userProduct.product);
        });

        // Soma por product.id como unirProdutos de HomeUser.vue (ADR-04).
        const merged = this.unirProdutos(collected).filter(
          (product) => product && product.type === "SCHEDULED"
        );

        merged.forEach((product) => {
          product.scheduled = !(product.availableQuantity > 0);
        });

        this.products = merged;
      } catch (error) {
        this.products = [];
        this.loadFailed = true;
      } finally {
        this.loading = false;
      }
    },
  },
  mounted() {
    this.loadProducts();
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
  margin: 0;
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

.user-steps-card-title {
  @include vu-card-title;
  margin-bottom: 8px;
}
</style>
