import { onMounted, ref, shallowRef, watch } from 'vue'
import { useEventListener, useThrottleFn } from '@vueuse/core'
import { getElement, throwError } from '@element-plus/utils'

import type { SetupContext } from 'vue'
import type { BacktopEmits, BacktopProps } from './backtop'

export const useBackTop = (
  props: Required<BacktopProps>,
  emit: SetupContext<BacktopEmits>['emit'],
  componentName: string
) => {
  const el = shallowRef<HTMLElement>()
  const container = shallowRef<Document | HTMLElement>()
  const visible = ref(false)

  const handleScroll = () => {
    if (el.value) visible.value = el.value.scrollTop >= props.visibilityHeight
  }

  const handleClick = (event: MouseEvent) => {
    el.value?.scrollTo({ top: 0, behavior: 'smooth' })
    emit('click', event)
  }

  const handleScrollThrottled = useThrottleFn(handleScroll, 300, true)

  const updateTarget = () => {
    if (!props.target) {
      container.value = document
      el.value = document.documentElement
      return
    }

    const target = getElement(props.target)
    if (!target) {
      throwError(componentName, `target does not exist: ${props.target}`)
    }
    el.value = target
    container.value = target
  }

  useEventListener(container, 'scroll', handleScrollThrottled)
  onMounted(() => {
    updateTarget()
    // Give visible an initial value, fix #13066
    handleScroll()
  })

  // `target` may come from a template ref, which is only assigned after mount
  watch(
    () => props.target,
    () => {
      updateTarget()
      handleScroll()
    },
    { flush: 'post' }
  )

  return {
    visible,
    handleClick,
  }
}
