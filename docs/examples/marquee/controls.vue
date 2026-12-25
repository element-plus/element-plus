<template>
  <div class="demo-marquee">
    <h3>Programmatic Control</h3>
    <div class="program-controls">
      <el-button @click="marqueeRef?.pauseScroll()">Pause</el-button>
      <el-button @click="marqueeRef?.resumeScroll()">Resume</el-button>
      <el-button @click="marqueeRef?.resetScroll()">Reset</el-button>
      <el-button @click="marqueeRef?.startScroll()">Start</el-button>
      <el-button @click="marqueeRef?.stopScroll()">Stop</el-button>
    </div>
    <el-marquee ref="marqueeRef">
      This marquee is controlled programmatically. Use the buttons above to
      control the scrolling state.
    </el-marquee>

    <h3>Get Scroll Status</h3>
    <div class="status-display">
      <el-button @click="getStatus">Get Status</el-button>
      <div v-if="status" class="status-info">
        <p>Paused: {{ status.isPaused }}</p>
        <p>Scroll position: {{ status.scrollPosition }}</p>
        <p>Should scroll: {{ status.shouldScroll }}</p>
        <p>Is scrolling: {{ status.isScrolling }}</p>
      </div>
    </div>

    <h3>Pause on Hover</h3>
    <el-marquee :pause-on-hover="true">
      Hover over this marquee to pause scrolling, and move the mouse away to
      resume.
    </el-marquee>

    <h3>Custom Control Buttons</h3>
    <div class="custom-controls">
      <el-button
        :icon="isPaused ? 'VideoPlay' : 'VideoPause'"
        @click="togglePause"
      >
        {{ isPaused ? 'Resume' : 'Pause' }}
      </el-button>
      <el-button icon="Refresh" @click="reset">Reset</el-button>
    </div>
    <el-marquee
      ref="customMarqueeRef"
      @scroll-pause="onPause"
      @scroll-resume="onResume"
    >
      This marquee has custom control buttons. Use the buttons above to control
      it.
    </el-marquee>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElButton, ElMarquee } from 'element-plus'

const marqueeRef = ref()
const customMarqueeRef = ref()
const status = ref(null)
const isPaused = ref(false)

const getStatus = () => {
  if (marqueeRef.value) {
    status.value = marqueeRef.value.getScrollStatus()
  }
}

const togglePause = () => {
  if (customMarqueeRef.value) {
    customMarqueeRef.value.togglePause()
  }
}

const reset = () => {
  if (customMarqueeRef.value) {
    customMarqueeRef.value.resetScroll()
  }
}

const onPause = () => {
  isPaused.value = true
}

const onResume = () => {
  isPaused.value = false
}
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

.program-controls {
  margin-bottom: 15px;
}

.program-controls .el-button {
  margin-right: 10px;
  margin-bottom: 10px;
}

.custom-controls {
  margin-bottom: 15px;
}

.custom-controls .el-button {
  margin-right: 10px;
  margin-bottom: 10px;
}

.status-display {
  margin-bottom: 15px;
}

.status-info {
  margin-top: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border-left: 4px solid #409eff;
}

.status-info p {
  margin: 5px 0;
  font-size: 14px;
  color: #666;
}
</style>
