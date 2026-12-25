<template>
  <div class="demo-marquee">
    <h3>Event Handling</h3>
    <el-marquee
      @scroll-start="handleScrollStart"
      @scroll-pause="handleScrollPause"
      @scroll-resume="handleScrollResume"
      @scroll-end="handleScrollEnd"
    >
      This marquee listens to events. Check the console for output.
    </el-marquee>

    <h3>Event Status</h3>
    <div class="event-status">
      <el-tag :type="eventStatus.scrollStart ? 'success' : 'info'">
        Scroll Start:
        {{ eventStatus.scrollStart ? 'Triggered' : 'Not triggered' }}
      </el-tag>
      <el-tag :type="eventStatus.scrollPause ? 'warning' : 'info'">
        Scroll Pause:
        {{ eventStatus.scrollPause ? 'Triggered' : 'Not triggered' }}
      </el-tag>
      <el-tag :type="eventStatus.scrollResume ? 'success' : 'info'">
        Scroll Resume:
        {{ eventStatus.scrollResume ? 'Triggered' : 'Not triggered' }}
      </el-tag>
      <el-tag :type="eventStatus.scrollEnd ? 'danger' : 'info'">
        Scroll End: {{ eventStatus.scrollEnd ? 'Triggered' : 'Not triggered' }}
      </el-tag>
    </div>

    <h3>Trigger Events Manually</h3>
    <div class="manual-controls">
      <el-button @click="triggerScrollStart">Trigger Scroll Start</el-button>
      <el-button @click="triggerScrollPause">Trigger Scroll Pause</el-button>
      <el-button @click="triggerScrollResume">Trigger Scroll Resume</el-button>
      <el-button @click="triggerScrollEnd">Trigger Scroll End</el-button>
    </div>

    <h3>Event Log</h3>
    <div class="event-log">
      <div v-for="(log, index) in eventLogs" :key="index" class="log-item">
        <span class="log-time">{{ log.time }}</span>
        <span class="log-event">{{ log.event }}</span>
        <span class="log-desc">{{ log.description }}</span>
      </div>
      <div v-if="eventLogs.length === 0" class="no-logs">No event logs yet</div>
    </div>

    <div class="clear-logs">
      <el-button size="small" @click="clearLogs">Clear Logs</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElButton, ElMarquee, ElTag } from 'element-plus'

const eventStatus = ref({
  scrollStart: false,
  scrollPause: false,
  scrollResume: false,
  scrollEnd: false,
})

const eventLogs = ref([])

const addLog = (event, description) => {
  const now = new Date()
  const time = now.toLocaleTimeString()
  eventLogs.value.unshift({
    time,
    event,
    description,
  })

  // Limit the number of logs
  if (eventLogs.value.length > 20) {
    eventLogs.value = eventLogs.value.slice(0, 20)
  }
}

const handleScrollStart = () => {
  eventStatus.value.scrollStart = true
  addLog('scroll-start', 'Scroll started')
  console.log('scroll-start event triggered')
}

const handleScrollPause = () => {
  eventStatus.value.scrollPause = true
  addLog('scroll-pause', 'Scroll paused')
  console.log('scroll-pause event triggered')
}

const handleScrollResume = () => {
  eventStatus.value.scrollResume = true
  addLog('scroll-resume', 'Scroll resumed')
  console.log('scroll-resume event triggered')
}

const handleScrollEnd = () => {
  eventStatus.value.scrollEnd = true
  addLog('scroll-end', 'Scroll ended')
  console.log('scroll-end event triggered')
}

const triggerScrollStart = () => {
  addLog('manual', 'Scroll start event triggered manually')
}

const triggerScrollPause = () => {
  addLog('manual', 'Scroll pause event triggered manually')
}

const triggerScrollResume = () => {
  addLog('manual', 'Scroll resume event triggered manually')
}

const triggerScrollEnd = () => {
  addLog('manual', 'Scroll end event triggered manually')
}

const clearLogs = () => {
  eventLogs.value = []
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

.event-status {
  margin-bottom: 20px;
}

.event-status .el-tag {
  margin-right: 10px;
  margin-bottom: 10px;
}

.manual-controls {
  margin-bottom: 20px;
}

.manual-controls .el-button {
  margin-right: 10px;
  margin-bottom: 10px;
}

.event-log {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  background-color: #fafafa;
  margin-bottom: 15px;
}

.log-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.5;
}

.log-time {
  color: #909399;
  margin-right: 15px;
  min-width: 80px;
}

.log-event {
  color: #409eff;
  margin-right: 15px;
  min-width: 100px;
}

.log-desc {
  color: #606266;
}

.no-logs {
  color: #909399;
  text-align: center;
  padding: 20px;
}

.clear-logs {
  text-align: right;
}
</style>
