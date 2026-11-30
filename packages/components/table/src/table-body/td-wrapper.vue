<template>
  <td :colspan="colspan" :rowspan="rowspan"><slot /></td>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { DefaultRow } from '../table/defaults'

defineOptions({
  name: 'TableTdWrapper',
})

defineProps({
  colspan: {
    type: Number,
    default: 1,
  },
  rowspan: {
    type: Number,
    default: 1,
  },
  // The props below are not used in the template. They are the inputs of the
  // cell content rendered through the default slot, declared so that the cell
  // is updated only when one of them changes.
  row: {
    type: Object as PropType<DefaultRow>,
    default: undefined,
  },
  column: {
    type: Object,
    default: undefined,
  },
  index: {
    type: Number,
    default: undefined,
  },
  expanded: Boolean,
  treeNode: {
    type: String,
    default: undefined,
  },
})
</script>
