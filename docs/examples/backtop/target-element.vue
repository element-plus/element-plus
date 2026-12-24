<script setup lang="ts">
import { ref } from 'vue'

const scrollRef = ref<HTMLElement>()
</script>

<template>
  <div ref="scrollRef" class="scroll-container">
    <p v-for="item in 30" :key="item">
      Scroll the container to see the button.
    </p>
  </div>
  <el-backtop :target="scrollRef" :right="20" :bottom="20" />
</template>

<style scoped>
.scroll-container {
  height: 200px;
  overflow: auto;
  padding: 0 16px;
  border: 1px solid var(--el-border-color);
}
</style>
