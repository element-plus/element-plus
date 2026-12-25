<template>
  <div class="demo-marquee">
    <h3>Basic Usage</h3>
    <el-marquee>
      This is a basic marquee example. The content needs to be long enough to
      trigger scrolling.
    </el-marquee>

    <el-marquee direction="vertical">
      This is a basic marquee example. The content needs to be long enough to
      trigger scrolling.
    </el-marquee>

    <h3>Custom Content</h3>
    <el-marquee>
      <el-tag type="success">Success</el-tag>
      <el-tag type="warning">Warning</el-tag>
      <el-tag type="info">Info</el-tag>
      <el-tag type="danger">Danger</el-tag>
      <el-tag type="primary">Primary</el-tag>
      <el-tag type="success">Success</el-tag>
      <el-tag type="warning">Warning</el-tag>
    </el-marquee>

    <h3>Multiple Items</h3>
    <el-marquee>
      <span>Item 1</span>
      <span>Item 2</span>
      <span>Item 3</span>
      <span>Item 4</span>
      <span>Item 5</span>
      <span>Item 6</span>
      <span>Item 7</span>
      <span>Item 8</span>
    </el-marquee>
  </div>
</template>

<script setup>
import { ElMarquee, ElTag } from 'element-plus'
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
  max-width: 100%;
}

.el-tag {
  margin-right: 10px;
}

span {
  margin-right: 20px;
}
</style>
