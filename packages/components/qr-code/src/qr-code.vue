<template>
  <div :class="ns.b()" :style="{ width: `${size}px`, height: `${size}px` }">
    <div v-if="status === 'expired'" :class="ns.e('expired')">
      <span role="status">{{ translate('expired') }}</span>
      <el-button link type="primary" size="small" @click="emit('refresh')">
        {{ translate('refresh') }}
      </el-button>
    </div>
    <svg
      v-else-if="qrCode"
      :class="ns.e('image')"
      :viewBox="`0 0 ${qrCode.size} ${qrCode.size}`"
      :aria-label="ariaLabel || translate('label')"
      role="img"
      shape-rendering="crispEdges"
    >
      <rect width="100%" height="100%" fill="#fff" />
      <path :d="qrCode.path" fill="#000" />
    </svg>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { encode } from 'uqr'
import { ElButton } from '@element-plus/components/button'
import { useLocale, useNamespace } from '@element-plus/hooks'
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

const translate = (key: keyof typeof English.el.qrcode) => {
  const path = `el.qrcode.${key}`
  const message = t(path)
  return message === path ? English.el.qrcode[key] : message
}

const qrCode = computed(() => {
  if (!props.value) return undefined

  try {
    const { data, size } = encode(props.value, {
      ecc: props.errorLevel,
      border: 4,
    })
    const modules: string[] = []

    data.forEach((row, y) => {
      row.forEach((dark, x) => {
        if (dark) modules.push(`M${x} ${y}h1v1h-1z`)
      })
    })

    return { size, path: modules.join('') }
  } catch {
    debugWarn('ElQrCode', 'The value could not be encoded as a QR code.')
    return undefined
  }
})
</script>
