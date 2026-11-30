<template>
  <el-space direction="vertical" alignment="start">
    <el-qr-code :value="value" :status="status" @refresh="refresh" />
    <el-button :disabled="status === 'expired'" @click="status = 'expired'">
      Expire QR code
    </el-button>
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
