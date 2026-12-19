<template>
  <el-space direction="vertical" alignment="start">
    <el-qr-code
      value="https://element-plus.org"
      :color="color || undefined"
      :bg-color="bgColor || undefined"
    />
    <el-space wrap>
      <el-space>
        <span>Foreground</span>
        <el-color-picker v-model="color" aria-label="Foreground" />
      </el-space>
      <el-space>
        <span>Background</span>
        <el-color-picker v-model="bgColor" aria-label="Background" />
      </el-space>
    </el-space>
  </el-space>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const color = ref<string | null>('#409eff')
const bgColor = ref<string | null>('#ffffff')
</script>
