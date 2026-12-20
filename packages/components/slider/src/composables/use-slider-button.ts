import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { clamp, debounce } from 'lodash-unified'
import { useEventListener } from '@vueuse/core'
import { EVENT_CODE, UPDATE_MODEL_EVENT } from '@element-plus/constants'
import { getEventCode, isNumber } from '@element-plus/utils'
import { sliderContextKey } from '../constants'

import type { CSSProperties, ComputedRef, Ref, SetupContext } from 'vue'
import type { SliderProps } from '../slider'
import type {
  SliderButtonEmits,
  SliderButtonInitData,
  SliderButtonProps,
} from '../button'
import type { TooltipInstance } from '@element-plus/components/tooltip'

const useTooltip = (
  props: SliderButtonProps,
  formatTooltip: Ref<SliderProps['formatTooltip']>,
  showTooltip: Ref<SliderProps['showTooltip']>
) => {
  const tooltip = ref<TooltipInstance>()

  const tooltipVisible = ref(false)

  const enableFormat = computed(() => {
    return formatTooltip.value instanceof Function
  })

  const formatValue = computed(() => {
    return (
      (enableFormat.value && formatTooltip.value!(props.modelValue)) ||
      props.modelValue
    )
  })

  const displayTooltip = debounce(() => {
    showTooltip.value && (tooltipVisible.value = true)
  }, 50)

  const hideTooltip = debounce(() => {
    showTooltip.value && (tooltipVisible.value = false)
  }, 50)

  return {
    tooltip,
    tooltipVisible,
    formatValue,
    displayTooltip,
    hideTooltip,
  }
}

export const useSliderButton = (
  props: SliderButtonProps,
  initData: SliderButtonInitData,
  emit: SetupContext<SliderButtonEmits>['emit']
) => {
  const {
    disabled,
    min,
    max,
    step,
    reverse,
    showTooltip,
    persistent,
    precision,
    sliderSize,
    formatTooltip,
    emitChange,
    resetSize,
    updateDragging,
    markList,
  } = inject(sliderContextKey)!

  const { tooltip, tooltipVisible, formatValue, displayTooltip, hideTooltip } =
    useTooltip(props, formatTooltip!, showTooltip)

  const button = ref<HTMLDivElement>()

  let isUnmounted = false
  let dragEndTimer: ReturnType<typeof setTimeout> | undefined

  const currentPosition = computed(() => {
    return `${
      ((props.modelValue - min.value) / (max.value - min.value)) * 100
    }%`
  })

  const wrapperStyle: ComputedRef<CSSProperties> = computed(() => {
    return props.vertical
      ? { [reverse.value ? 'top' : 'bottom']: currentPosition.value }
      : { [reverse.value ? 'right' : 'left']: currentPosition.value }
  })

  const shouldMoveToMark = computed(() => {
    return step.value === 'mark' && markList.value.length > 0
  })

  const handleMouseEnter = () => {
    initData.hovering = true
    displayTooltip()
  }

  const handleMouseLeave = () => {
    initData.hovering = false
    if (!initData.dragging) {
      hideTooltip()
    }
  }

  const onButtonDown = (event: MouseEvent | TouchEvent) => {
    if (disabled.value) return
    event.preventDefault()
    onDragStart(event)
    window.addEventListener('mousemove', onDragging)
    window.addEventListener('touchmove', onDragging)
    window.addEventListener('mouseup', onDragEnd)
    window.addEventListener('touchend', onDragEnd)
    window.addEventListener('contextmenu', onDragEnd)
    button.value!.focus()
  }

  const incrementPosition = (amount: number) => {
    if (disabled.value) return
    initData.newPosition =
      Number.parseFloat(currentPosition.value) +
      (amount / (max.value - min.value)) * 100
    setPosition(initData.newPosition)
    emitChange()
  }

  const moveToMark = (amount: number) => {
    if (disabled.value || !markList.value.length) return

    const current = props.modelValue
    const epsilon = Number.EPSILON
    const stride = Math.abs(amount)
    let target: number | undefined

    if (amount > 0) {
      const startIndex = markList.value.findIndex(
        (m) => m.point > current + epsilon
      )
      if (startIndex !== -1) {
        const targetIndex = Math.min(
          startIndex + stride - 1,
          markList.value.length - 1
        )
        target = markList.value[targetIndex].point
      }
    } else {
      let startIndex = -1
      for (let i = markList.value.length - 1; i >= 0; i--) {
        if (markList.value[i].point < current - epsilon) {
          startIndex = i
          break
        }
      }

      if (startIndex !== -1) {
        const targetIndex = Math.max(startIndex - (stride - 1), 0)
        target = markList.value[targetIndex].point
      }
    }

    if (target !== undefined && target !== current) {
      const newPos = ((target - min.value) / (max.value - min.value)) * 100
      setPosition(newPos)
      emitChange()
    }
  }

  const onLeftKeyDown = () => {
    if (shouldMoveToMark.value) {
      moveToMark(-1)
    } else if (isNumber(step.value)) {
      incrementPosition(-step.value)
    }
  }

  const onRightKeyDown = () => {
    if (shouldMoveToMark.value) {
      moveToMark(1)
    } else if (isNumber(step.value)) {
      incrementPosition(step.value)
    }
  }

  const onPageDownKeyDown = () => {
    if (shouldMoveToMark.value) {
      moveToMark(-4)
    } else if (isNumber(step.value)) {
      incrementPosition(-step.value * 4)
    }
  }

  const onPageUpKeyDown = () => {
    if (shouldMoveToMark.value) {
      moveToMark(4)
    } else if (isNumber(step.value)) {
      incrementPosition(step.value * 4)
    }
  }

  const onHomeKeyDown = () => {
    if (disabled.value) return
    setPosition(0)
    emitChange()
  }

  const onEndKeyDown = () => {
    if (disabled.value) return
    setPosition(100)
    emitChange()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const code = getEventCode(event)
    let isPreventDefault = true

    switch (code) {
      case EVENT_CODE.left:
        reverse.value && !props.vertical ? onRightKeyDown() : onLeftKeyDown()
        break
      case EVENT_CODE.down:
        reverse.value && props.vertical ? onRightKeyDown() : onLeftKeyDown()
        break
      case EVENT_CODE.right:
        reverse.value && !props.vertical ? onLeftKeyDown() : onRightKeyDown()
        break
      case EVENT_CODE.up:
        reverse.value && props.vertical ? onLeftKeyDown() : onRightKeyDown()
        break
      case EVENT_CODE.home:
        onHomeKeyDown()
        break
      case EVENT_CODE.end:
        onEndKeyDown()
        break
      case EVENT_CODE.pageDown:
        onPageDownKeyDown()
        break
      case EVENT_CODE.pageUp:
        onPageUpKeyDown()
        break
      default:
        isPreventDefault = false
        break
    }

    isPreventDefault && event.preventDefault()
  }

  const getClientXY = (event: MouseEvent | TouchEvent) => {
    let clientX: number
    let clientY: number
    if (event.type.startsWith('touch')) {
      clientY = (event as TouchEvent).touches[0].clientY
      clientX = (event as TouchEvent).touches[0].clientX
    } else {
      clientY = (event as MouseEvent).clientY
      clientX = (event as MouseEvent).clientX
    }
    return {
      clientX,
      clientY,
    }
  }

  const onDragStart = (event: MouseEvent | TouchEvent) => {
    initData.dragging = true
    initData.isClick = true
    const { clientX, clientY } = getClientXY(event)
    if (props.vertical) {
      initData.startY = clientY
    } else {
      initData.startX = clientX
    }
    initData.startPosition = Number.parseFloat(currentPosition.value)
    initData.newPosition = initData.startPosition
  }

  const onDragging = (event: MouseEvent | TouchEvent) => {
    if (initData.dragging) {
      initData.isClick = false
      displayTooltip()
      resetSize()
      let diff: number
      const { clientX, clientY } = getClientXY(event)
      if (props.vertical) {
        initData.currentY = clientY
        diff = ((initData.startY - initData.currentY) / sliderSize.value) * 100
      } else {
        initData.currentX = clientX
        diff = ((initData.currentX - initData.startX) / sliderSize.value) * 100
      }
      initData.newPosition =
        initData.startPosition + (reverse.value ? -diff : diff)
      setPosition(initData.newPosition)
    }
  }

  const onDragEnd = () => {
    if (initData.dragging) {
      /*
       * 防止在 mouseup 后立即触发 click，导致滑块有几率产生一小段位移
       * 不使用 preventDefault 是因为 mouseup 和 click 没有注册在同一个 DOM 上
       */
      dragEndTimer = setTimeout(() => {
        initData.dragging = false
        if (!initData.hovering) {
          hideTooltip()
        }
        if (!initData.isClick) {
          setPosition(initData.newPosition)
        }
        emitChange()
      }, 0)
      stopDragging()
    }
  }

  const stopDragging = () => {
    window.removeEventListener('mousemove', onDragging)
    window.removeEventListener('touchmove', onDragging)
    window.removeEventListener('mouseup', onDragEnd)
    window.removeEventListener('touchend', onDragEnd)
    window.removeEventListener('contextmenu', onDragEnd)
  }

  // `onButtonDown` binds the drag handlers to `window`, so they have to be
  // released when the button goes away: a slider removed while its button is
  // still pressed (v-if, closing dialog, ...) would otherwise keep handling
  // every subsequent mouse move of the page.
  onBeforeUnmount(() => {
    isUnmounted = true
    clearTimeout(dragEndTimer)
    stopDragging()
    // an interrupted drag never reaches the `dragging = false` in `onDragEnd`,
    // so release the parent slider's dragging state here: a range slider's
    // second button unmounts on `range` toggle while the slider itself stays
    // alive, and a stuck `dragging` makes it ignore runway clicks
    if (initData.dragging) {
      initData.dragging = false
      updateDragging(false)
    }
  })

  const setPosition = async (newPosition: number) => {
    if (newPosition === null || Number.isNaN(+newPosition)) return

    newPosition = clamp(newPosition, 0, 100)
    let value: number

    if (step.value === 'mark') {
      if (markList.value.length === 0) {
        value = newPosition <= 50 ? min.value : max.value
      } else {
        const closestMark = markList.value.reduce((prev, curr) => {
          return Math.abs(curr.position - newPosition) <
            Math.abs(prev.position - newPosition)
            ? curr
            : prev
        })
        value = closestMark.point
      }
    } else {
      const fullSteps = Math.floor((max.value - min.value) / step.value)
      const fullRangePercentage =
        ((fullSteps * step.value) / (max.value - min.value)) * 100
      const threshold = fullRangePercentage + (100 - fullRangePercentage) / 2
      if (newPosition < fullRangePercentage) {
        const valueBetween = fullRangePercentage / fullSteps
        const steps = Math.round(newPosition / valueBetween)
        value = min.value + steps * step.value
      } else if (newPosition < threshold) {
        value = min.value + fullSteps * step.value
      } else {
        value = max.value
      }
      value = Number.parseFloat(value.toFixed(precision.value))
    }

    if (value !== props.modelValue) {
      emit(UPDATE_MODEL_EVENT, value)
    }

    if (!initData.dragging && props.modelValue !== initData.oldValue) {
      initData.oldValue = props.modelValue
    }

    await nextTick()
    // the emitted update may have unmounted the button while this
    // continuation was queued (e.g. a v-if toggled from a modelValue handler)
    if (isUnmounted) return
    initData.dragging && displayTooltip()
    tooltip.value!.updatePopper()
  }

  watch(
    () => initData.dragging,
    (val) => {
      updateDragging(val)
    }
  )

  useEventListener(button, 'touchstart', onButtonDown, { passive: false })

  return {
    disabled,
    button,
    tooltip,
    tooltipVisible,
    showTooltip,
    persistent,
    wrapperStyle,
    formatValue,
    handleMouseEnter,
    handleMouseLeave,
    onButtonDown,
    onKeyDown,
    setPosition,
  }
}
