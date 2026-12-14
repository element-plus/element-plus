<script setup lang="ts">
import { withBase } from 'vitepress'
import { rightLogoSmallSponsors } from '../../../config/sponsors'
import { sendEvent } from '../../../config/analytics'
import { isDark } from '../../composables/dark'

import type { Sponsor } from '../../../config/sponsors'

const onItemClick = (item: Sponsor) => {
  sendEvent('sp_click', item.name, 'right_logo_small')
}
</script>

<template>
  <div class="flex flex-wrap justify-between right-small">
    <template v-for="item in rightLogoSmallSponsors" :key="item.name">
      <div
        v-if="!item.url"
        :class="[
          isDark && '!bg-#262729 color-$text-color-placeholder',
          'flex bg-#F9F9F9 rd-0px h-42px w-95px justify-center items-center',
        ]"
      >
        <div class="color-#ddd text-13px cursor-default">Your logo</div>
      </div>
      <a
        v-else
        :href="withBase(item.url)"
        :title="`${item.name_cn || item.name} - ${
          item.slogan_cn || item.slogan
        }`"
        :rel="item.rel"
        target="_blank"
        @click="onItemClick(item)"
      >
        <div
          :class="[
            isDark && '!bg-#262729',
            'flex m-b-4px bg-#F9F9F9 rd-0px h-42px w-95px justify-center items-center',
          ]"
        >
          <img :src="withBase(item.imgL ?? '')" :alt="item.name" />
        </div>
      </a>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.right-small {
  margin-top: 16px;
}
</style>
