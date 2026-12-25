<template>
  <div class="demo-marquee">
    <h3>Pause on Hover</h3>
    <el-marquee :pause-on-hover="true">
      Hover over this marquee to pause scrolling, and move the mouse away to
      resume.
    </el-marquee>

    <h3>Disable Pause on Hover</h3>
    <el-marquee :pause-on-hover="false">
      This marquee will not pause when the mouse hovers over it
    </el-marquee>

    <h3>Loop Scrolling</h3>
    <el-marquee :loop="true">
      This is a looping marquee. The content plays in an infinite loop.
    </el-marquee>

    <h3>Non-loop Scrolling</h3>
    <el-marquee :loop="false">
      This is a non-looping marquee. It stops after playing through the content.
    </el-marquee>

    <h3>Auto Start Control</h3>
    <div class="auto-start-controls">
      <el-button @click="autoStart = true">Enable Auto Start</el-button>
      <el-button @click="autoStart = false">Disable Auto Start</el-button>
    </div>
    <el-marquee :key="autoStart" :auto-start="autoStart">
      Current auto start state: {{ autoStart ? 'Enabled' : 'Disabled' }}
    </el-marquee>

    <h3>Dynamic Content Update</h3>
    <div class="content-controls">
      <el-button @click="addContent">Add Content</el-button>
      <el-button @click="removeContent">Remove Content</el-button>
      <el-button @click="clearContent">Clear Content</el-button>
    </div>
    <el-marquee ref="dynamicMarquee" :key="contentKey">
      <span
        v-for="(item, index) in dynamicContent"
        :key="index"
        class="content-item"
      >
        {{ item }}
      </span>
    </el-marquee>

    <h3>Responsive Layout</h3>
    <div class="responsive-container">
      <el-marquee class="responsive-marquee">
        This is a responsive marquee that adjusts to the container width
        automatically.
      </el-marquee>
    </div>

    <h3>Combined Usage</h3>
    <el-marquee
      direction="vertical"
      :speed="30"
      :pause-on-hover="true"
      :loop="true"
    >
      <el-card shadow="hover" class="marquee-card">
        <template #header>
          <div class="card-header">
            <span>Announcement Title</span>
            <el-tag size="small" type="primary">Important</el-tag>
          </div>
        </template>
        <div class="card-content">
          This marquee example combines several features, including cards and
          tags.
        </div>
      </el-card>
      <el-card shadow="hover" class="marquee-card">
        <template #header>
          <div class="card-header">
            <span>Notification Title</span>
            <el-tag size="small" type="success">Normal</el-tag>
          </div>
        </template>
        <div class="card-content">
          The second card shows that a marquee can contain complex component
          structures.
        </div>
      </el-card>
    </el-marquee>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElButton, ElCard, ElMarquee, ElTag } from 'element-plus'

const autoStart = ref(true)
const dynamicContent = ref(['Content 1', 'Content 2', 'Content 3'])
const contentKey = ref(0)

const addContent = () => {
  const newIndex = dynamicContent.value.length + 1
  dynamicContent.value.push(`Content ${newIndex}`)
  contentKey.value++
}

const removeContent = () => {
  if (dynamicContent.value.length > 1) {
    dynamicContent.value.pop()
    contentKey.value++
  }
}

const clearContent = () => {
  dynamicContent.value = []
  contentKey.value++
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

.auto-start-controls,
.content-controls {
  margin-bottom: 15px;
}

.auto-start-controls .el-button,
.content-controls .el-button {
  margin-right: 10px;
  margin-bottom: 10px;
}

.responsive-container {
  margin-bottom: 20px;
}

.responsive-marquee {
  max-width: 100%;
}

.marquee-card {
  margin-bottom: 10px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-content {
  font-size: 14px;
  color: #666;
}

.content-item {
  margin-right: 20px;
}
</style>
