import type { AriaProps } from '@element-plus/hooks'
import type QrCode from './qr-code.vue'

export interface QrCodeProps extends Pick<AriaProps, 'ariaLabel'> {
  /**
   * @description text or URL to encode
   */
  value: string
  /**
   * @description width and height in pixels, including the quiet zone. Must be a positive finite number.
   * @default 160
   */
  size?: number
  /**
   * @description URL of the image at the center of the QR code
   */
  icon?: string
  /**
   * @description width and height of the center image in pixels. Must be a positive finite number.
   * @default 40
   */
  iconSize?: number
  /**
   * @description foreground color of the QR code
   * @default '#000'
   */
  color?: string
  /**
   * @description background color of the QR code
   * @default '#fff'
   */
  bgColor?: string
  /**
   * @description error correction level
   * @default 'M'
   */
  errorLevel?: 'L' | 'M' | 'Q' | 'H'
  /**
   * @description current status of the QR code
   * @default 'active'
   */
  status?: 'active' | 'expired' | 'loading' | 'scanned'
}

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
