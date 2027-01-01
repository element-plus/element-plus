<template>
  <div class="demo-marquee">
    <h2>Marquee</h2>
    <p>A component for scrolling text content in a limited space.</p>

    <h3>Basic Usage</h3>
    <el-marquee> This is a basic marquee component </el-marquee>

    <h3>Code Example</h3>
    <el-card class="code-example">
      <template #header>
        <span>Basic Usage</span>
      </template>
      <pre><code>&lt;el-marquee&gt;
  This is a basic marquee component
&lt;/el-marquee&gt;</code></pre>
    </el-card>

    <h3>Attributes</h3>
    <el-table :data="propsData" border style="width: 100%">
      <el-table-column prop="name" label="Attribute" width="180" />
      <el-table-column prop="description" label="Description" />
      <el-table-column prop="type" label="Type" width="180" />
      <el-table-column prop="default" label="Default" width="120" />
    </el-table>

    <h3>Events</h3>
    <el-table :data="eventsData" border style="width: 100%">
      <el-table-column prop="name" label="Event Name" width="180" />
      <el-table-column prop="description" label="Description" />
      <el-table-column prop="parameters" label="Parameters" width="180" />
    </el-table>

    <h3>Methods</h3>
    <el-table :data="methodsData" border style="width: 100%">
      <el-table-column prop="name" label="Method Name" width="180" />
      <el-table-column prop="description" label="Description" />
      <el-table-column prop="parameters" label="Parameters" width="180" />
    </el-table>

    <h3>Slots</h3>
    <el-table :data="slotsData" border style="width: 100%">
      <el-table-column prop="name" label="Slot Name" width="180" />
      <el-table-column prop="description" label="Description" />
    </el-table>

    <h3>Exposed Attributes</h3>
    <el-table :data="exposedPropsData" border style="width: 100%">
      <el-table-column prop="name" label="Attribute Name" width="180" />
      <el-table-column prop="description" label="Description" />
      <el-table-column prop="type" label="Type" width="180" />
    </el-table>
  </div>
</template>

<script setup>
import { ElCard, ElMarquee, ElTable, ElTableColumn } from 'element-plus'

const propsData = [
  {
    name: 'direction',
    description: 'Scroll direction',
    type: 'string',
    default: 'horizontal',
  },
  {
    name: 'speed',
    description: 'Scroll speed (pixels per second)',
    type: 'number',
    default: '50',
  },
  {
    name: 'autoStart',
    description: 'Whether to start scrolling automatically',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'loop',
    description: 'Whether to scroll in a loop',
    type: 'boolean',
    default: 'true',
  },
  {
    name: 'pauseOnHover',
    description: 'Whether to pause on mouse hover',
    type: 'boolean',
    default: 'true',
  },
]

const eventsData = [
  {
    name: 'scroll-start',
    description: 'Triggered when scrolling starts',
    parameters: '—',
  },
  {
    name: 'scroll-pause',
    description: 'Triggered when scrolling pauses',
    parameters: '—',
  },
  {
    name: 'scroll-resume',
    description: 'Triggered when scrolling resumes',
    parameters: '—',
  },
  {
    name: 'scroll-end',
    description: 'Triggered when scrolling ends',
    parameters: '—',
  },
]

const methodsData = [
  {
    name: 'startScroll',
    description: 'Start scrolling',
    parameters: '—',
  },
  {
    name: 'pauseScroll',
    description: 'Pause scrolling',
    parameters: '—',
  },
  {
    name: 'resumeScroll',
    description: 'Resume scrolling',
    parameters: '—',
  },
  {
    name: 'togglePause',
    description: 'Toggle the pause state',
    parameters: '—',
  },
  {
    name: 'resetScroll',
    description: 'Reset scrolling',
    parameters: '—',
  },
  {
    name: 'stopScroll',
    description: 'Stop scrolling',
    parameters: '—',
  },
  {
    name: 'getScrollStatus',
    description: 'Get the scroll status',
    parameters: '—',
  },
]

const slotsData = [
  {
    name: 'default',
    description: 'Custom content',
  },
]

const exposedPropsData = [
  {
    name: 'isPaused',
    description: 'Whether scrolling is currently paused',
    type: 'Ref<boolean>',
  },
  {
    name: 'scrollPosition',
    description: 'Current scroll position',
    type: 'Ref<number>',
  },
  {
    name: 'shouldScroll',
    description: 'Whether scrolling is needed',
    type: 'ComputedRef<boolean>',
  },
  {
    name: 'singleContentSize',
    description: 'Size of a single copy of the content',
    type: 'ComputedRef<number>',
  },
  {
    name: 'containerSize',
    description: 'Container size',
    type: 'ComputedRef<number>',
  },
  {
    name: 'requiredCopies',
    description: 'Number of copies required',
    type: 'ComputedRef<number>',
  },
  {
    name: 'containerRef',
    description: 'Container reference',
    type: 'Ref<HTMLElement>',
  },
  {
    name: 'textRef',
    description: 'Text reference',
    type: 'Ref<HTMLElement>',
  },
]
</script>

<style scoped>
.demo-marquee {
  padding: 20px;
}

.demo-marquee h2 {
  margin-bottom: 10px;
  color: #333;
}

.demo-marquee h3 {
  margin: 20px 0 10px 0;
  font-size: 16px;
  color: #333;
}

.demo-marquee p {
  margin-bottom: 20px;
  color: #666;
  line-height: 1.6;
}

.el-marquee {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.code-example {
  margin-bottom: 20px;
}

.code-example pre {
  margin: 0;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow-x: auto;
}

.code-example code {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  color: #333;
}
</style>
