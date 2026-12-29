<template>
  <div class="preview">
    <el-speed-dial
      class="dial"
      aria-label="Document actions"
      :actions="actions"
      @select="handleSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { DocumentCopy, Download, Printer } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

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
