import { buildProps } from '@element-plus/utils'

import type { ExtractPublicPropTypes } from 'vue'
import type QrCode from './qr-code.vue'

export const qrCodeProps = buildProps({
  /**
   * @description text or URL to encode
   */
  value: {
    type: String,
    required: true,
  },
  /**
   * @description width and height in pixels, including the quiet zone
   */
  size: {
    type: Number,
    default: 160,
    validator: (value: number) => Number.isFinite(value) && value > 0,
  },
  /**
   * @description URL of the image at the center of the QR code
   */
  icon: String,
  /**
   * @description width and height of the center image in pixels
   */
  iconSize: {
    type: Number,
    default: 40,
    validator: (value: number) => Number.isFinite(value) && value > 0,
  },
  /**
   * @description foreground color of the QR code
   */
  color: {
    type: String,
    default: '#000',
  },
  /**
   * @description background color of the QR code
   */
  bgColor: {
    type: String,
    default: '#fff',
  },
  /**
   * @description error correction level
   */
  errorLevel: {
    type: String,
    values: ['L', 'M', 'Q', 'H'],
    default: 'M',
  },
  /**
   * @description current status of the QR code
   */
  status: {
    type: String,
    values: ['active', 'expired', 'loading', 'scanned'],
    default: 'active',
  },
  /**
   * @description accessible label for the QR code image
   */
  ariaLabel: String,
} as const)

export type QrCodeProps = ExtractPublicPropTypes<typeof qrCodeProps>

export interface QrCodeStatusSlotProps {
  status: Exclude<QrCodeProps['status'], 'active' | undefined>
  text: string
  refresh: () => void
}

export const qrCodeEmits = {
  refresh: () => true,
}

export type QrCodeEmits = typeof qrCodeEmits
export type QrCodeInstance = InstanceType<typeof QrCode> & unknown
