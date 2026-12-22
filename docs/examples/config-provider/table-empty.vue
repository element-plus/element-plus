<template>
  <div>
    <el-config-provider :table="tableConfig">
      <el-table :data="[]" style="width: 100%">
        <el-table-column prop="date" label="Date" width="120" />
        <el-table-column prop="name" label="Name" width="120" />
        <el-table-column prop="address" label="Address" />
      </el-table>
    </el-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { h } from 'vue'
import { ElEmpty } from 'element-plus'

import type { TableConfigContext } from 'element-plus'

const tableConfig = {
  empty: () =>
    h(ElEmpty, {
      description: 'No data from global config',
      imageSize: 100,
    }),
} satisfies TableConfigContext
</script>
