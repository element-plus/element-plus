<template>
  <div :class="ns.b()" :style="{ width: `${size}px`, height: `${size}px` }">
    <div :class="[ns.e('status'), ns.is('active', status === 'active')]">
      <el-icon
        v-if="status === 'loading'"
        :class="ns.is('loading')"
        :size="24"
        aria-hidden="true"
      >
        <loading />
      </el-icon>
      <el-icon
        v-else-if="status === 'scanned'"
        :color="'var(' + ns.cssVarName('color-success') + ')'"
        :size="24"
        aria-hidden="true"
      >
        <circle-check-filled />
      </el-icon>
      <span role="status" aria-atomic="true">
        {{ status === 'active' ? '' : translate(status) }}
      </span>
      <el-button
        v-if="status === 'expired'"
        link
        type="primary"
        size="small"
        @click="emit('refresh')"
      >
        {{ translate('refresh') }}
      </el-button>
    </div>
    <svg
      v-if="status === 'active' && qrCode"
      :class="ns.e('image')"
      :viewBox="`0 0 ${qrCode.size} ${qrCode.size}`"
      :aria-label="ariaLabel || translate('label')"
      role="img"
      shape-rendering="crispEdges"
    >
      <rect width="100%" height="100%" :fill="bgColor" />
      <path :d="qrCode.path" :fill="color" />
      <g
        v-if="isMounted && iconLayout"
        :visibility="iconLoaded ? undefined : 'hidden'"
        aria-hidden="true"
      >
        <rect
          :x="iconLayout.start"
          :y="iconLayout.start"
          :width="iconLayout.backgroundSize"
          :height="iconLayout.backgroundSize"
          :fill="bgColor"
        />
        <image
          :key="icon"
          :href="icon"
          :x="iconLayout.offset"
          :y="iconLayout.offset"
          :width="iconLayout.size"
          :height="iconLayout.size"
          @load="updateIconLoaded"
          @error="updateIconLoaded"
        />
        <path
          v-if="iconLayout.lightPath"
          :d="iconLayout.lightPath"
          :fill="bgColor"
        />
        <path
          v-if="iconLayout.darkPath"
          :d="iconLayout.darkPath"
          :fill="color"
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
import { useLocale, useNamespace } from '@element-plus/hooks'
import { CircleCheckFilled, Loading } from '@element-plus/icons-vue'
import English from '@element-plus/locale/lang/en'
import { debugWarn } from '@element-plus/utils'
import { qrCodeEmits, qrCodeProps } from './qr-code'

defineOptions({
  name: 'ElQrCode',
})

const props = defineProps(qrCodeProps)
const emit = defineEmits(qrCodeEmits)

const ns = useNamespace('qr-code')
const { t } = useLocale()
const quietZone = 4

const translate = (key: keyof typeof English.el.qrcode) => {
  const path = `el.qrcode.${key}`
  const message = t(path)
  return message === path ? English.el.qrcode[key] : message
}

const qrCode = computed(() => {
  if (!props.value) return undefined

  try {
    const { data, size, types } = encode(props.value, {
      ecc: props.errorLevel,
      border: quietZone,
    })
    const modules: string[] = []

    data.forEach((row, y) => {
      row.forEach((dark, x) => {
        if (dark) modules.push(`M${x} ${y}h1v1h-1z`)
      })
    })

    return { size, data, types, path: modules.join('') }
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

  const { data, size, types } = qrCode.value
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
  const end = size - start
  const lightModules: string[] = []
  const darkModules: string[] = []

  // Keep positioning, timing and alignment patterns visible over the icon.
  for (let y = start; y < end; y++) {
    for (let x = start; x < end; x++) {
      if (types[y][x] !== QrCodeDataType.Data) {
        const modules = data[y][x] ? darkModules : lightModules
        modules.push(`M${x} ${y}h1v1h-1z`)
      }
    }
  }

  return {
    size: iconSize,
    offset,
    start,
    backgroundSize: end - start,
    lightPath: lightModules.join(''),
    darkPath: darkModules.join(''),
  }
})

watch(
  [() => props.icon, () => props.status, () => Boolean(iconLayout.value)],
  () => {
    iconLoaded.value = false
  }
)
</script>
