<template>
  <el-space direction="vertical" alignment="start">
    <el-qr-code :value="value" :status="status" @refresh="refresh" />
    <el-radio-group v-model="status" aria-label="QR code status">
      <el-radio value="active">Active</el-radio>
      <el-radio value="loading">Loading</el-radio>
      <el-radio value="expired">Expired</el-radio>
      <el-radio value="scanned">Scanned</el-radio>
    </el-radio-group>
  </el-space>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import type { QrCodeProps } from 'element-plus'

const status = ref<QrCodeProps['status']>('expired')
const revision = ref(0)
const value = computed(() => `https://element-plus.org/?qr=${revision.value}`)

function refresh() {
  revision.value++
  status.value = 'active'
}
</script>
