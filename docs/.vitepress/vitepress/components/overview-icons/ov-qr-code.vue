<template>
  <div class="qr-code-preview" aria-hidden="true">
    <el-qr-code value="https://element-plus.org" :size="88" />
  </div>
</template>

<style scoped>
.qr-code-preview {
  display: grid;
  width: 100%;
  aspect-ratio: 280 / 180;
  place-items: center;
  background: var(--el-fill-color-light);
}
</style>
