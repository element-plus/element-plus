<template>
  <el-radio-group v-model="direction" aria-label="Expansion direction">
    <el-radio-button v-for="option in directions" :key="option" :value="option">
      {{ option }}
    </el-radio-button>
  </el-radio-group>
  <div class="preview">
    <el-speed-dial
      class="dial"
      aria-label="Document actions"
      trigger="click"
      :direction="direction"
      :actions="actions"
      @select="handleSelect"
    >
      <template #icon="{ expanded }">
        <Close v-if="expanded" />
        <Edit v-else />
      </template>
    </el-speed-dial>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  Close,
  DocumentCopy,
  Download,
  Edit,
  Printer,
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import type { SpeedDialDirection } from 'element-plus'

const directions = ['up', 'down', 'left', 'right'] as const
const direction = ref<SpeedDialDirection>('up')
const actions = [
  { value: 'copy', label: 'Copy', icon: DocumentCopy },
  { value: 'download', label: 'Download', icon: Download },
  { value: 'print', label: 'Print', icon: Printer },
]

const handleSelect = (value: string | number) => {
  ElMessage(`Selected action: ${value}`)
}
</script>

<style scoped>
.preview {
  position: relative;
  height: 240px;
}

.dial {
  position: absolute;
}
</style>
