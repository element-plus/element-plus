<template>
  <div
    v-click-outside="close"
    :class="[ns.b(), ns.m(direction), ns.is('expanded', expanded)]"
    @pointerenter="handlePointerEnter"
    @pointerleave="handlePointerLeave"
    @keydown="handleKeydown"
    @focusout="handleFocusout"
  >
    <el-button
      ref="triggerRef"
      circle
      type="primary"
      :class="ns.e('trigger')"
      :disabled="unavailable"
      :aria-label="ariaLabel"
      aria-haspopup="menu"
      :aria-expanded="expanded"
      :aria-controls="menuId"
      @pointerdown="handlePointerDown"
      @click="handleTriggerClick"
    >
      <template #icon>
        <slot name="icon" :expanded="expanded">
          <plus :class="ns.e('icon')" />
        </slot>
      </template>
    </el-button>
    <div
      :id="menuId"
      ref="menuRef"
      :class="ns.e('actions')"
      role="menu"
      :inert="expanded ? undefined : true"
      :aria-hidden="!expanded"
      :aria-label="ariaLabel"
      :aria-orientation="isHorizontal ? 'horizontal' : 'vertical'"
    >
      <div
        v-for="(action, index) in actions"
        :key="action.value"
        role="none"
        :class="ns.e('action-wrapper')"
        :style="
          ns.cssVarBlock({
            'stagger-index': String(
              expanded ? index : actions.length - 1 - index
            ),
          })
        "
      >
        <el-button
          round
          :class="ns.e('action')"
          role="menuitem"
          tabindex="-1"
          :aria-label="action.label"
          :icon="action.icon"
          :disabled="unavailable || !!action.disabled"
          @click="select(action)"
        >
          <slot name="action" :action="action">{{ action.label }}</slot>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElButton } from '@element-plus/components/button'
import { useFormDisabled } from '@element-plus/components/form'
import { EVENT_CODE, UPDATE_MODEL_EVENT } from '@element-plus/constants'
import { ClickOutside as vClickOutside } from '@element-plus/directives'
import { useEscapeKeydown, useId, useNamespace } from '@element-plus/hooks'
import { getEventCode, whenMouse } from '@element-plus/utils'
import { speedDialEmits } from './speed-dial'

import type { VNode } from 'vue'
import type { ButtonInstance } from '@element-plus/components/button'
import type { SpeedDialAction, SpeedDialProps } from './speed-dial'

defineOptions({ name: 'ElSpeedDial' })

const props = withDefaults(defineProps<SpeedDialProps>(), {
  direction: 'up',
  trigger: 'hover',
  modelValue: undefined,
  disabled: undefined,
})
const emit = defineEmits(speedDialEmits)
defineSlots<{
  icon?: (props: { expanded: boolean }) => VNode[]
  action?: (props: { action: SpeedDialAction }) => VNode[]
}>()

const ns = useNamespace('speed-dial')
const menuId = useId()
const triggerRef = ref<ButtonInstance>()
const menuRef = ref<HTMLElement>()
const disabled = useFormDisabled()
const unavailable = computed(() => disabled.value || !props.actions.length)
const isHorizontal = computed(() => ['left', 'right'].includes(props.direction))
const localExpanded = ref(false)
const open = computed(() => props.modelValue ?? localExpanded.value)
const expanded = computed(() => !unavailable.value && open.value)

function setExpanded(value: boolean) {
  if (open.value === value) return
  if (props.modelValue === undefined) localExpanded.value = value
  emit(UPDATE_MODEL_EVENT, value)
}

function close() {
  setExpanded(false)
}

function focusTrigger() {
  triggerRef.value?.ref?.focus()
}

function getItems() {
  return Array.from(
    menuRef.value!.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"]:enabled'
    )
  )
}

async function openMenu() {
  if (unavailable.value) return
  setExpanded(true)
  await nextTick()
  if (menuRef.value && expanded.value) getItems()[0]?.focus()
}

const handlePointerEnter = whenMouse(() => {
  if (props.trigger === 'hover' && !unavailable.value) setExpanded(true)
})

// Hover can open the menu while keyboard focus is on a different control.
useEscapeKeydown(() => {
  if (props.trigger === 'hover' && expanded.value) close()
})

const handlePointerLeave = whenMouse(() => {
  if (
    props.trigger === 'hover' &&
    !menuRef.value?.contains(document.activeElement)
  )
    close()
})

// Some browsers dispatch click as a MouseEvent even after a tap.
let triggerPointerType = 'mouse'
function handlePointerDown(event: PointerEvent) {
  triggerPointerType = event.pointerType
}

function handleTriggerClick(event: MouseEvent) {
  const pointerType = (event as PointerEvent).pointerType || triggerPointerType
  if (props.trigger === 'hover' && event.detail > 0 && pointerType === 'mouse')
    return
  if (expanded.value) close()
  else openMenu()
}

function select(action: SpeedDialAction) {
  if (!expanded.value || action.disabled) return
  focusTrigger()
  close()
  emit('select', action.value)
}

function handleFocusout(event: FocusEvent) {
  const root = event.currentTarget as HTMLElement
  if (!root.contains(event.relatedTarget as Node | null)) close()
}

const oppositeDirection = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
} as const

function handleKeydown(event: KeyboardEvent) {
  const code = getEventCode(event)
  const forward = EVENT_CODE[props.direction]
  if (!expanded.value) {
    if (code === forward && !unavailable.value) {
      event.preventDefault()
      event.stopPropagation()
      openMenu()
    }
    return
  }

  if (code === EVENT_CODE.tab) {
    // Resume the native tab order at the trigger, in either direction.
    focusTrigger()
    close()
    return
  }

  const items = getItems()
  const current = items.indexOf(event.target as HTMLButtonElement)
  switch (code) {
    case EVENT_CODE.esc:
      focusTrigger()
      close()
      break
    case EVENT_CODE.home:
      items[0]?.focus()
      break
    case EVENT_CODE.end:
      items[items.length - 1]?.focus()
      break
    case forward:
      items[current + 1]?.focus()
      break
    case EVENT_CODE[oppositeDirection[props.direction]]:
      if (current > 0) items[current - 1].focus()
      else focusTrigger()
      break
    default:
      return
  }
  event.preventDefault()
  event.stopPropagation()
}

watch(unavailable, (value) => {
  if (value) close()
})
watch(expanded, (value) => {
  if (!value && menuRef.value?.contains(document.activeElement)) focusTrigger()
})
</script>
