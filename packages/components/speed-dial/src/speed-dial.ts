import { UPDATE_MODEL_EVENT } from '@element-plus/constants'
import { isBoolean, isNumber, isString } from '@element-plus/utils'

import type { Component } from 'vue'

export type SpeedDialDirection = 'up' | 'down' | 'left' | 'right'

export interface SpeedDialAction {
  /** Unique value emitted when the action is selected. */
  value: string | number
  /** Visible label and accessible name of the action. */
  label: string
  /** Optional icon displayed before the label. */
  icon?: Component
  /** Whether the action is disabled. */
  disabled?: boolean
}

export interface SpeedDialProps {
  /** @description Accessible name for the trigger and its menu. */
  ariaLabel: string
  /** @description Actions in order from the trigger outwards. */
  actions: SpeedDialAction[]
  /** @description Direction in which the menu opens. */
  direction?: SpeedDialDirection
  /** @description How the mouse opens the menu. */
  trigger?: 'hover' | 'click'
  /** @description Whether the menu is open. */
  modelValue?: boolean
  /** @description Whether the speed dial is disabled. */
  disabled?: boolean
}

export const speedDialEmits = {
  [UPDATE_MODEL_EVENT]: (value: boolean) => isBoolean(value),
  select: (value: SpeedDialAction['value']) =>
    isString(value) || isNumber(value),
}
export type SpeedDialEmits = typeof speedDialEmits
