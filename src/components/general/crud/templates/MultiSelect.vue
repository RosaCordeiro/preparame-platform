<template>
  <RhFilterSelect
    multiple
    :label="col.label"
    :options="col.options"
    :value="col.model || []"
    :disabled="!col.options.length"
    :class="`col-${col.size} q-mb-sm q-mr-sm`"
    @input="$parent.alterData(col.name, $event || [])"
  />
</template>

<script>
import RhFilterSelect from "../../../platform/home/company/RhFilterSelect.vue";

export default {
  components: { RhFilterSelect },
  props: ["col"],
};
</script>
