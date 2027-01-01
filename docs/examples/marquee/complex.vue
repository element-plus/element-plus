<template>
  <div class="demo-marquee-complex">
    <h3>Complex Element Scrolling Test</h3>

    <h4>Multiple Tags</h4>
    <el-marquee direction="horizontal" :speed="40" loop>
      <el-tag type="success" size="large">Success</el-tag>
      <el-tag type="warning" size="large">Warning</el-tag>
      <el-tag type="info" size="large">Info</el-tag>
      <el-tag type="danger" size="large">Danger</el-tag>
      <el-tag type="primary" size="large">Primary</el-tag>
      <el-tag type="success" size="large">Success</el-tag>
      <el-tag type="warning" size="large">Warning</el-tag>
      <el-tag type="info" size="large">Info</el-tag>
      <el-tag type="danger" size="large">Danger</el-tag>
      <el-tag type="primary" size="large">Primary</el-tag>
    </el-marquee>

    <h4>Mixed Elements</h4>
    <el-marquee direction="horizontal" :speed="35" loop>
      <el-button type="primary" size="small">Button 1</el-button>
      <el-tag type="success">Tag 1</el-tag>
      <span class="text-item">Text 1</span>
      <el-avatar
        size="small"
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
      <el-button type="warning" size="small">Button 2</el-button>
      <el-tag type="info">Tag 2</el-tag>
      <span class="text-item">Text 2</span>
      <el-avatar
        size="small"
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
      <el-button type="danger" size="small">Button 3</el-button>
      <el-tag type="primary">Tag 3</el-tag>
      <span class="text-item">Text 3</span>
      <el-avatar
        size="small"
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
    </el-marquee>

    <h4>Vertical Scrolling with Multiple Cards</h4>
    <el-marquee direction="vertical" :speed="30" loop>
      <div class="card-item">
        <el-card shadow="hover" class="mini-card">
          <div class="card-content">
            <el-avatar
              size="small"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
            <span>User Info Card 1</span>
          </div>
        </el-card>
      </div>
      <div class="card-item">
        <el-card shadow="hover" class="mini-card">
          <div class="card-content">
            <el-avatar
              size="small"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
            <span>User Info Card 2</span>
          </div>
        </el-card>
      </div>
      <div class="card-item">
        <el-card shadow="hover" class="mini-card">
          <div class="card-content">
            <el-avatar
              size="small"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
            <span>User Info Card 3</span>
          </div>
        </el-card>
      </div>
      <div class="card-item">
        <el-card shadow="hover" class="mini-card">
          <div class="card-content">
            <el-avatar
              size="small"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
            <span>User Info Card 4</span>
          </div>
        </el-card>
      </div>
      <div class="card-item">
        <el-card shadow="hover" class="mini-card">
          <div class="card-content">
            <el-avatar
              size="small"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
            <span>User Info Card 5</span>
          </div>
        </el-card>
      </div>
    </el-marquee>

    <h4>Long Text with Icons</h4>
    <el-marquee direction="horizontal" :speed="25" loop>
      <span class="text-with-icon">
        <el-icon><Star /></el-icon>
        This is a long piece of text used to test the scrolling effect
      </span>
      <span class="text-with-icon">
        <el-icon><Heart /></el-icon>
        This is another long piece of text to continue testing the scrolling
        effect
      </span>
      <span class="text-with-icon">
        <el-icon><Like /></el-icon>
        This is a third long piece of text to continue testing the scrolling
        effect
      </span>
      <span class="text-with-icon">
        <el-icon><Share /></el-icon>
        This is a fourth long piece of text to continue testing the scrolling
        effect
      </span>
    </el-marquee>
  </div>
</template>

<script setup>
import {
  ElAvatar,
  ElButton,
  ElCard,
  ElIcon,
  ElMarquee,
  ElTag,
} from 'element-plus'
import { Heart, Like, Share, Star } from '@element-plus/icons-vue'
</script>

<style scoped>
.demo-marquee-complex {
  padding: 20px;
}

.demo-marquee-complex h3 {
  margin: 20px 0 15px 0;
  font-size: 18px;
  color: #333;
  border-bottom: 2px solid #409eff;
  padding-bottom: 5px;
}

.demo-marquee-complex h4 {
  margin: 15px 0 10px 0;
  font-size: 16px;
  color: #666;
}

.el-marquee {
  margin-bottom: 25px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  max-width: 100%;
}

.el-tag {
  margin-right: 8px;
}

.text-item {
  margin-right: 15px;
  color: #606266;
  font-size: 14px;
}

.card-item {
  margin-bottom: 10px;
}

.mini-card {
  width: 200px;
  margin: 0 auto;
}

.card-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.text-with-icon {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-right: 20px;
  color: #606266;
  font-size: 14px;
}

.el-icon {
  color: #409eff;
}
</style>
