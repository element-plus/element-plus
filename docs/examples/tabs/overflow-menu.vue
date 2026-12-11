<template>
  <div style="max-width: 480px">
    <el-slider
      v-model="width"
      :min="35"
      :max="100"
      aria-label="Tab bar width"
      :format-tooltip="formatWidth"
    />
    <el-tabs
      v-model="activeName"
      overflow-mode="dropdown"
      :style="{ width: `${width}%` }"
    >
      <el-tab-pane label="Home" name="home">Home</el-tab-pane>
      <el-tab-pane label="Files" name="files">Files</el-tab-pane>
      <el-tab-pane label="People" name="people">People</el-tab-pane>
      <el-tab-pane label="Settings" name="settings">Settings</el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const activeName = ref('home')
const width = ref(50)

const formatWidth = (value: number) => `${value}%`
</script>
