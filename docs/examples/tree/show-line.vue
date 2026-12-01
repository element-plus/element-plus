<template>
  <el-switch v-model="showLine" active-text="Show connecting lines" />
  <el-tree
    class="mt-2"
    style="max-width: 600px"
    :data="data"
    :show-line="showLine"
    default-expand-all
    show-checkbox
    node-key="id"
  />
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const showLine = ref(true)
const data = [
  {
    id: 1,
    label: 'Level one 1',
    children: [
      {
        id: 11,
        label: 'Level two 1-1',
        children: [
          { id: 111, label: 'Level three 1-1-1' },
          { id: 112, label: 'Level three 1-1-2' },
        ],
      },
      { id: 12, label: 'Level two 1-2' },
    ],
  },
  {
    id: 2,
    label: 'Level one 2',
    children: [
      { id: 21, label: 'Level two 2-1' },
      {
        id: 22,
        label: 'Level two 2-2',
        children: [{ id: 221, label: 'Level three 2-2-1' }],
      },
    ],
  },
]
</script>
