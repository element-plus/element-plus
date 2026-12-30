<template>
  <div class="slider-demo-block">
    <el-slider v-model="value" reverse />
    <el-slider v-model="range" range reverse />
    <el-slider v-model="value" vertical reverse height="200px" />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const value = ref(30)
const range = ref([20, 70])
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
