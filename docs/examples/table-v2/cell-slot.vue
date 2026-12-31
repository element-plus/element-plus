<template>
  <el-table-v2 :columns="columns" :data="data" :width="400" :height="200">
    <template #cell="{ column, rowData }">
      <el-tag v-if="column.key === 'status'">
        {{ rowData.status }}
      </el-tag>
    </template>
  </el-table-v2>
</template>

<script lang="ts" setup>
const columns = [
  { key: 'name', dataKey: 'name', title: 'Name', width: 200 },
  { key: 'status', dataKey: 'status', title: 'Status', width: 200 },
]

const data = [
  { id: 1, name: 'Tom', status: 'Active' },
  { id: 2, name: 'Alice', status: 'Pending' },
  { id: 3, name: 'Sam', status: 'Active' },
]
</script>
