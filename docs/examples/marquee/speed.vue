<template>
  <div class="demo-marquee">
    <h3>Speed Control</h3>
    <div class="speed-controls">
      <el-button @click="currentSpeed = 20">Slow (20px/s)</el-button>
      <el-button @click="currentSpeed = 50">Medium (50px/s)</el-button>
      <el-button @click="currentSpeed = 100">Fast (100px/s)</el-button>
      <el-button @click="currentSpeed = 200">Very Fast (200px/s)</el-button>
    </div>

    <el-marquee :speed="currentSpeed">
      Current speed: {{ currentSpeed }}px/s. This example shows a marquee with
      adjustable speed.
    </el-marquee>

    <h3>Custom Speed</h3>
    <div class="custom-speed">
      <el-input-number
        v-model="customSpeed"
        :min="10"
        :max="500"
        :step="10"
        placeholder="Enter speed value"
      />
      <span class="speed-unit">px/s</span>
    </div>
    <el-marquee :speed="customSpeed">
      Custom speed: {{ customSpeed }}px/s marquee content
    </el-marquee>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElButton, ElInputNumber, ElMarquee } from 'element-plus'

const currentSpeed = ref(50)
const customSpeed = ref(80)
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
}

.speed-controls {
  margin-bottom: 15px;
}

.speed-controls .el-button {
  margin-right: 10px;
  margin-bottom: 10px;
}

.custom-speed {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.speed-unit {
  margin-left: 10px;
  color: #666;
}
</style>
