<template>
  <div
    class="rh-filter-select"
    :class="{
      'rh-filter-select--disabled': disabled,
      'rh-filter-select--active': hasSelection,
    }"
  >
    <label class="rh-filter-select__label">{{ label }}</label>

    <q-select
      v-if="!disabled"
      :value="currentValue"
      :options="visibleOptions"
      :display-value="displayValue"
      display-value-sanitize
      outlined
      dense
      clearable
      emit-value
      map-options
      options-dense
      :multiple="multiple"
      :use-input="searchable"
      input-debounce="0"
      class="rh-filter-select__control"
      popup-content-class="rh-filter-select__popup"
      @input="onInput"
      @filter="onFilter"
      @popup-show="onPopupShow"
      @popup-hide="onPopupHide"
    >
      <template v-if="multiple && visibleOptions.length > 1" v-slot:before-options>
        <q-item clickable dense @click="toggleAll">
          <q-item-section side>
            <q-checkbox
              dense
              class="rh-filter-select__check"
              tabindex="-1"
              :value="allVisibleSelected"
            />
          </q-item-section>
          <q-item-section>Selecionar todos</q-item-section>
        </q-item>
        <q-separator />
      </template>

      <template v-slot:option="scope">
        <q-item v-bind="scope.itemProps" v-on="scope.itemEvents">
          <q-item-section v-if="multiple" side>
            <q-checkbox
              dense
              class="rh-filter-select__check"
              tabindex="-1"
              :value="scope.selected"
            />
          </q-item-section>
          <q-item-section>{{ scope.opt.label }}</q-item-section>
        </q-item>
      </template>

      <template v-slot:no-option>
        <q-item dense>
          <q-item-section class="text-grey-7">Nada encontrado</q-item-section>
        </q-item>
      </template>
    </q-select>

    <div v-else class="rh-filter-select__empty">
      Sem opções
    </div>
  </div>
</template>

<script>
const SEARCH_FROM = 8;

export default {
  props: {
    label: {
      type: String,
      required: true,
    },
    options: {
      type: Array,
      default: () => [],
    },
    value: {
      default: null,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    optionLabelFn: {
      type: Function,
      default: null,
    },
  },
  data() {
    return {
      popupOpen: false,
      draft: [],
      search: "",
    };
  },
  computed: {
    selectedValues() {
      return Array.isArray(this.value) ? this.value : [];
    },
    /* Com a lista aberta, as marcações ficam no rascunho e só valem ao fechar. */
    currentValue() {
      if (!this.multiple) {
        return this.value;
      }

      return this.popupOpen ? this.draft : this.selectedValues;
    },
    searchable() {
      return this.selectOptions.length > SEARCH_FROM;
    },
    visibleOptions() {
      const needle = this.search.trim().toLowerCase();

      return needle
        ? this.selectOptions.filter(({ label }) =>
            label.toLowerCase().includes(needle)
          )
        : this.selectOptions;
    },
    allVisibleSelected() {
      return this.visibleOptions.every(({ value }) =>
        this.currentValue.includes(value)
      );
    },
    displayValue() {
      if (this.popupOpen && this.searchable) {
        return "";
      }

      const selected = this.multiple ? this.currentValue : [this.value];

      if (selected.length > 1) {
        return `${selected.length} selecionados`;
      }

      const option = this.selectOptions.find(
        ({ value }) => value === selected[0]
      );

      return option ? option.label : String(selected[0] || "Todos");
    },
    selectOptions() {
      return (this.options || []).map((option) => {
        if (
          typeof option === "object" &&
          option !== null &&
          Object.prototype.hasOwnProperty.call(option, "value")
        ) {
          return {
            label:
              option.label ||
              (this.optionLabelFn
                ? this.optionLabelFn(option.value)
                : String(option.value)),
            value: option.value,
          };
        }

        return {
          label: this.optionLabelFn
            ? this.optionLabelFn(option)
            : String(option),
          value: option,
        };
      });
    },
    hasSelection() {
      if (this.multiple) {
        return Array.isArray(this.value) && this.value.length > 0;
      }

      return this.value !== null && this.value !== undefined && this.value !== "";
    },
  },
  methods: {
    onInput(nextValue) {
      if (this.multiple && this.popupOpen) {
        this.draft = nextValue || [];
        return;
      }

      this.$emit("input", this.multiple ? nextValue || [] : nextValue);
    },
    onFilter(search, update) {
      update(() => {
        this.search = search;
      });
    },
    onPopupShow() {
      this.draft = this.selectedValues.slice();
      this.popupOpen = true;
    },
    onPopupHide() {
      const before = this.selectedValues;
      const changed =
        this.draft.length !== before.length ||
        this.draft.some((item) => !before.includes(item));

      this.popupOpen = false;
      this.search = "";

      if (this.multiple && changed) {
        this.$emit("input", this.draft);
      }
    },
    toggleAll() {
      const visible = this.visibleOptions.map(({ value }) => value);

      this.draft = this.allVisibleSelected
        ? this.draft.filter((item) => !visible.includes(item))
        : [...new Set([...this.draft, ...visible])];
    },
  },
};
</script>

<style lang="scss" scoped>
.rh-filter-select {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rh-filter-select__label {
  font-family: "Nunito", sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #667998;
}

/* O clique é da linha inteira; a caixa só mostra o estado. */
.rh-filter-select__check {
  pointer-events: none;
}

.rh-filter-select__control {
  width: 100%;

  ::v-deep .q-field__control {
    min-height: 40px;
    border-radius: 10px;
    background: #fff;
    font-family: "Nunito", sans-serif;
    font-weight: 600;
    font-size: 0.875rem;
    color: #1a2744;

    &:before {
      border-color: #d8dee8;
    }
  }

  ::v-deep .q-field__native,
  ::v-deep .q-field__input {
    color: #1a2744;
    font-weight: 600;
  }

  ::v-deep .q-field__marginal {
    color: #667998;
  }
}

.rh-filter-select--active ::v-deep .q-field__control {
  background: #edf9f4;

  &:before {
    border-color: #15aa7c;
  }
}

.rh-filter-select--disabled .rh-filter-select__empty {
  min-height: 40px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px dashed #d8dee8;
  background: #f8f9fb;
  color: #99a5b8;
  font-family: "Nunito", sans-serif;
  font-size: 0.8125rem;
}
</style>
