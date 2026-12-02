<template>
  <div class="slider-demo-block">
    <el-slider v-model="value" :marks="marks" reverse />
    <el-slider v-model="range" :marks="marks" range reverse />
    <el-slider v-model="value" vertical reverse height="200px" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const value = ref(30)
const range = ref([20, 70])
const marks = { 0: '0', 50: '50', 100: '100' }
</script>

<style scoped>
.slider-demo-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  padding: 0 12px 20px;
}
</style>
