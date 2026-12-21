import { withInstall } from '@element-plus/utils'
import SpeedDial from './src/speed-dial.vue'

import type { SFCWithInstall } from '@element-plus/utils'

export const ElSpeedDial: SFCWithInstall<typeof SpeedDial> =
  withInstall(SpeedDial)
export default ElSpeedDial

export * from './src/speed-dial'
export type { SpeedDialInstance } from './src/instance'
