<template>
  <el-switch v-model="showLine" active-text="Show connecting lines" />
  <el-tree-v2
    class="mt-2"
    style="max-width: 600px"
    :data="data"
    :height="240"
    :show-line="showLine"
    :default-expanded-keys="['1', '1-1', '2']"
    show-checkbox
  />
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const showLine = ref(true)
const data = Array.from({ length: 20 }, (_, index) => {
  const id = String(index + 1)
  return {
    id,
    label: `Level one ${id}`,
    children: [
      {
        id: `${id}-1`,
        label: `Level two ${id}-1`,
        children: [
          { id: `${id}-1-1`, label: `Level three ${id}-1-1` },
          { id: `${id}-1-2`, label: `Level three ${id}-1-2` },
        ],
      },
      { id: `${id}-2`, label: `Level two ${id}-2` },
    ],
  }
})
</script>
