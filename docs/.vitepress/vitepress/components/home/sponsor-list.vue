<script lang="ts" setup>
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { isDark } from '../../composables/dark'
import { useLang } from '../../composables/lang'
import sponsorLocale from '../../../i18n/component/sponsor.json'
import { sendEvent } from '../../../config/analytics'

import type { Sponsor } from '../../../config/sponsors'

const onItemClick = (item: Sponsor) => {
  sendEvent('sp_click', item.name, 'index')
}
defineProps<{
  sponsors: Sponsor[]
  sponsorType: string
}>()

const lang = useLang()
const sponsorLang = computed(() => sponsorLocale[lang.value])

const langZhCN = 'zh-CN'

const getSponsorName = (sponsor: Sponsor) => {
  if (lang.value === langZhCN) {
    return sponsor.name_cn || sponsor.name
  }
  return sponsor.name
}
const getSponsorSlogan = (sponsor: Sponsor) => {
  if (lang.value === langZhCN) {
    if (sponsor.slogan_index) {
      return sponsor.slogan_index
    }
    return sponsor.slogan_cn || sponsor.slogan
  }
  return sponsor.slogan
}
</script>

<template>
  <h2 class="text-center mb-4 text-xl">{{ sponsorLang[sponsorType] }}</h2>
  <div class="grid gap-1 sponsor-list platinum">
    <a
      v-for="(sponsor, i) in sponsors"
      :key="i"
      :class="['sponsor flex px-4 rounded-md', sponsor.className]"
      :href="withBase(sponsor.url)"
      :rel="sponsor.rel"
      target="_blank"
      @click="onItemClick(sponsor)"
    >
      <img
        :class="sponsor.isDark && isDark ? 'filter invert' : ''"
        width="45"
        :src="withBase(sponsor.img)"
        :alt="sponsor.name"
      />
      <div>
        <p>
          <span class="name">{{ getSponsorName(sponsor) }}</span>
        </p>
        <p>{{ getSponsorSlogan(sponsor) }}</p>
      </div>
    </a>
  </div>
</template>
