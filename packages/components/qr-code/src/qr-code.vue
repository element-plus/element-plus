<template>
  <div
    ref="rootRef"
    :class="ns.b()"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="group"
    :aria-label="label"
    tabindex="-1"
  >
    <span :class="ns.e('announcement')" role="status" aria-atomic="true">
      {{ statusText }}
    </span>
    <slot
      v-if="status !== 'active'"
      name="status"
      :status="status"
      :text="statusText"
      :refresh="handleRefresh"
    >
      <div
        v-if="size < 48"
        :class="[ns.e('status'), ns.is('icon-only')]"
        :style="{ fontSize: `${Math.min(14, size * 0.7)}px` }"
      >
        <el-button
          v-if="status === 'expired'"
          link
          type="danger"
          :icon="RefreshRight"
          :aria-label="expiredRefreshLabel"
          :title="expiredRefreshLabel"
          @click="handleRefresh"
        />
        <el-icon
          v-else
          :class="ns.is('loading', status === 'loading')"
          :color="
            status === 'scanned'
              ? `var(${ns.cssVarName('color-success')})`
              : undefined
          "
          :title="statusText"
          aria-hidden="true"
        >
          <loading v-if="status === 'loading'" />
          <circle-check-filled v-else />
        </el-icon>
      </div>
      <el-result
        v-else
        :class="[ns.e('status'), ns.is('compact', isCompact)]"
        :icon="status === 'expired' ? 'error' : 'success'"
      >
        <template v-if="status === 'loading'" #icon>
          <el-icon :class="ns.is('loading')" aria-hidden="true"
            ><loading
          /></el-icon>
        </template>
        <template #title>
          <p :title="isCompact ? statusText : undefined" aria-hidden="true">
            {{ statusText }}
          </p>
        </template>
        <template v-if="status === 'expired'" #extra>
          <el-button
            link
            type="primary"
            size="small"
            :aria-label="translate('refresh')"
            :title="isCompact ? translate('refresh') : undefined"
            :icon="isCompact ? RefreshRight : undefined"
            @click="handleRefresh"
          >
            <template v-if="!isCompact" #default>{{
              translate('refresh')
            }}</template>
          </el-button>
        </template>
      </el-result>
    </slot>
    <svg
      v-if="status === 'active' && qrCode"
      :class="ns.e('image')"
      :viewBox="`0 0 ${qrCode.size} ${qrCode.size}`"
      :aria-label="label"
      role="img"
      shape-rendering="crispEdges"
    >
      <rect width="100%" height="100%" :fill="bgColor" />
      <path :d="modulePaths.foreground" :fill="color" />
      <g
        v-if="isMounted && iconLayout"
        :visibility="iconLoaded ? undefined : 'hidden'"
        aria-hidden="true"
      >
        <clipPath v-if="modulePaths.iconClip !== undefined" :id="clipId">
          <path :d="modulePaths.iconClip" />
        </clipPath>
        <image
          :key="icon"
          :href="icon"
          :x="iconLayout.offset"
          :y="iconLayout.offset"
          :width="iconLayout.size"
          :height="iconLayout.size"
          :clip-path="
            modulePaths.iconClip !== undefined ? `url(#${clipId})` : undefined
          "
          @load="updateIconLoaded"
          @error="updateIconLoaded"
        />
      </g>
    </svg>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useMounted } from '@vueuse/core'
import { QrCodeDataType, encode } from 'uqr'
import { ElButton } from '@element-plus/components/button'
import { ElIcon } from '@element-plus/components/icon'
import { ElResult } from '@element-plus/components/result'
import { useId, useLocale, useNamespace } from '@element-plus/hooks'
import {
  CircleCheckFilled,
  Loading,
  RefreshRight,
} from '@element-plus/icons-vue'
import English from '@element-plus/locale/lang/en'
import { debugWarn } from '@element-plus/utils'
import { qrCodeEmits } from './qr-code'

import type { VNode } from 'vue'
import type { QrCodeProps, QrCodeStatusSlotProps } from './qr-code'

defineOptions({
  name: 'ElQrCode',
})

const props = withDefaults(defineProps<QrCodeProps>(), {
  size: 160,
  iconSize: 40,
  color: '#000',
  bgColor: '#fff',
  errorLevel: 'M',
  status: 'active',
})
const emit = defineEmits(qrCodeEmits)
defineSlots<{
  status?: (props: QrCodeStatusSlotProps) => VNode[]
}>()

const ns = useNamespace('qr-code')
const { t } = useLocale()
const clipId = useId()
const quietZone = 4

const translate = (key: keyof typeof English.el.qrcode) => {
  const path = `el.qrcode.${key}`
  const message = t(path)
  return message === path ? English.el.qrcode[key] : message
}

const label = computed(() => props.ariaLabel || translate('label'))
const expiredRefreshLabel = computed(
  () => `${translate('expired')} — ${translate('refresh')}`
)
const isCompact = computed(() => props.size < 96)
const statusText = computed(() =>
  props.status === 'active' ? '' : translate(props.status)
)
const rootRef = ref<HTMLElement>()
let refreshTrigger: Element | undefined

const handleRefresh = () => {
  if (props.status !== 'expired') return
  refreshTrigger = rootRef.value?.querySelector(':focus') ?? undefined
  emit('refresh')
}

watch(
  () => props.status,
  () => {
    // Transfer focus before the old status view is removed.
    if (refreshTrigger?.matches(':focus')) {
      rootRef.value?.focus({ preventScroll: true })
    }
    refreshTrigger = undefined
  }
)

const qrCode = computed(() => {
  if (!props.value) return undefined

  try {
    return encode(props.value, {
      ecc: props.errorLevel,
      border: quietZone,
    })
  } catch {
    debugWarn('ElQrCode', 'The value could not be encoded as a QR code.')
    return undefined
  }
})

const iconLoaded = ref(false)
const isMounted = useMounted()

const updateIconLoaded = (event: Event) => {
  const image = event.currentTarget as SVGImageElement
  if (image.getAttribute('href') === props.icon) {
    iconLoaded.value = event.type === 'load'
  }
}

const iconLayout = computed(() => {
  if (!props.icon || !qrCode.value) return undefined

  const { size } = qrCode.value
  const maxIconRatio = { L: 0.15, M: 0.2, Q: 0.25, H: 0.3 }[props.errorLevel]
  const backingLimit = Math.floor((size - quietZone * 2) * maxIconRatio)
  // The QR matrix has an odd width, so a centered, module-aligned backing must too.
  const maxBackingSize =
    backingLimit % 2 === 0 ? backingLimit - 1 : backingLimit
  const iconSize = Math.min(
    (props.iconSize / props.size) * size,
    maxBackingSize
  )
  if (!Number.isFinite(iconSize) || iconSize <= 0) return undefined

  const offset = (size - iconSize) / 2
  const start = Math.floor(offset)
  return { size: iconSize, offset, start, end: size - start }
})

const modulePaths = computed(() => {
  const qr = qrCode.value
  const icon = iconLoaded.value ? iconLayout.value : undefined
  const foreground: string[] = []
  const iconCells: string[] = []
  let overlapsPattern = false

  qr?.data.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (
        icon &&
        x >= icon.start &&
        x < icon.end &&
        y >= icon.start &&
        y < icon.end
      ) {
        if (qr.types[y][x] === QrCodeDataType.Data) {
          iconCells.push(`M${x} ${y}h1v1h-1z`)
          return
        }
        // Clip the icon around function patterns so their light and dark cells stay intact.
        overlapsPattern = true
      }
      if (dark) foreground.push(`M${x} ${y}h1v1h-1z`)
    })
  })

  return {
    foreground: foreground.join(''),
    iconClip: overlapsPattern ? iconCells.join('') : undefined,
  }
})

watch(
  [() => props.icon, () => props.status, () => Boolean(iconLayout.value)],
  () => {
    iconLoaded.value = false
  }
)
</script>
