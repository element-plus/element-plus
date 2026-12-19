<template>
  <el-space direction="vertical" alignment="start">
    <el-qr-code value="Hello, Element Plus!" :error-level="errorLevel" />
    <el-radio-group v-model="errorLevel" aria-label="Error correction level">
      <el-radio value="L">L</el-radio>
      <el-radio value="M">M</el-radio>
      <el-radio value="Q">Q</el-radio>
      <el-radio value="H">H</el-radio>
    </el-radio-group>
  </el-space>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

import type { QrCodeProps } from 'element-plus'

const errorLevel = ref<QrCodeProps['errorLevel']>('M')
</script>
