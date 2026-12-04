import { withInstall } from '@element-plus/utils'
import QrCode from './src/qr-code.vue'

import type { SFCWithInstall } from '@element-plus/utils'

export const ElQrCode: SFCWithInstall<typeof QrCode> = withInstall(QrCode)

export default ElQrCode

export * from './src/qr-code'
