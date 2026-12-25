<template>
  <div class="demo-marquee">
    <h3>Horizontal Scrolling (Default)</h3>
    <el-marquee direction="horizontal">
      This is horizontal marquee content. The text scrolls from right to left.
    </el-marquee>

    <h3>Vertical Scrolling</h3>
    <el-marquee direction="vertical" :speed="30">
      <div>This is vertical marquee content</div>
      <div>Second line content</div>
      <div>Third line content</div>
      <div>Fourth line content</div>
    </el-marquee>

    <h3>Switch Direction Dynamically</h3>
    <div class="direction-controls">
      <el-button @click="currentDirection = 'horizontal'">Horizontal</el-button>
      <el-button @click="currentDirection = 'vertical'">Vertical</el-button>
    </div>
    <el-marquee :key="currentDirection" :direction="currentDirection">
      Current direction:
      {{ currentDirection === 'horizontal' ? 'Horizontal' : 'Vertical' }}
    </el-marquee>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElButton, ElMarquee } from 'element-plus'

const currentDirection = ref('horizontal')
</script>

<style scoped>
.demo-marquee {
  padding: 20px;
}

.demo-marquee h3 {
  margin: 20px 0 10px 0;
  font-size: 16px;
  color: #333;
}

.el-marquee {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  height: 60px;
}

.direction-controls {
  margin-bottom: 15px;
}

.direction-controls .el-button {
  margin-right: 10px;
}

div {
  margin-bottom: 5px;
}
</style>
