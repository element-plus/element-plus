<template>
  <div :class="ns.b()">
    <div ref="contentRef" :class="ns.e('content')" :style="contentStyle">
      <div
        v-for="(item, index) in items"
        :key="getKey(item, index)"
        ref="itemRefs"
        :class="ns.e('item')"
        :style="getItemStyle(index)"
      >
        <slot :item="item" :index="index" />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup generic="T = any">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { findLast } from 'lodash-unified'
import {
  breakpointsElement,
  useBreakpoints,
  useResizeObserver,
} from '@vueuse/core'
import { useNamespace } from '@element-plus/hooks'
import {
  cAF,
  isArray,
  isFunction,
  isNumber,
  isUndefined,
  rAF,
} from '@element-plus/utils'

import type { CSSProperties, VNode } from 'vue'
import type { MasonryProps, MasonryResponsiveValue } from './masonry'

defineOptions({ name: 'ElMasonry' })

const props = withDefaults(defineProps<MasonryProps<T>>(), {
  items: () => [],
  columns: 3,
  gutter: 0,
})

defineSlots<{
  default?(props: { item: T; index: number }): VNode[]
}>()

const ns = useNamespace('masonry')
const contentRef = ref<HTMLDivElement>()
const itemRefs = ref<HTMLElement[]>([])
const matchedBreakpoints = useBreakpoints(breakpointsElement, {
  ssrWidth: 0,
}).current()

const resolveResponsiveValue = (
  value: MasonryResponsiveValue<number | [number, number]>,
  fallback = 0
) => {
  if (isNumber(value) || isArray(value)) return value

  const breakpoint = findLast(
    matchedBreakpoints.value,
    (key) => !isUndefined(value[key])
  )
  return breakpoint ? value[breakpoint]! : fallback
}
const columns = computed(() =>
  Math.max(1, Math.floor(resolveResponsiveValue(props.columns, 1) as number))
)
const gutter = computed<[number, number]>(() => {
  const value = resolveResponsiveValue(props.gutter)
  return isArray(value) ? value : [value, value]
})
const verticalGutter = computed(() => gutter.value[1])
const height = ref(0)
const contentStyle = computed<CSSProperties>(() => ({
  height: `${height.value}px`,
  [ns.cssVarBlockName('columns')]: columns.value,
  [ns.cssVarBlockName('column-gap')]: `${gutter.value[0]}px`,
}))
const positions = shallowRef<{ columnIndex: number; top: number }[]>([])
const itemHeights = new WeakMap<Element, number>()
let rAFId = 0

const getKey = (item: T, index: number) => {
  const key = isFunction(props.itemKey)
    ? props.itemKey(item)
    : props.itemKey
      ? (item?.[props.itemKey] as PropertyKey)
      : index
  return key ?? index
}

const getItemStyle = (index: number): CSSProperties => {
  const position = positions.value[index]
  return {
    [ns.cssVarBlockName('column-index')]: position?.columnIndex ?? 0,
    top: `${position?.top ?? 0}px`,
  }
}

const layout = () => {
  if (!contentRef.value) return

  const columnHeights = Array.from({ length: columns.value }, () => 0)
  // Read children in DOM order; template ref arrays do not guarantee item order.
  positions.value = Array.from(contentRef.value.children).map((element) => {
    const columnIndex = columnHeights.indexOf(Math.min(...columnHeights))
    const top = columnHeights[columnIndex]
    columnHeights[columnIndex] +=
      (itemHeights.get(element) ?? (element as HTMLElement).offsetHeight) +
      verticalGutter.value
    return { columnIndex, top }
  })
  height.value = Math.max(0, Math.max(...columnHeights) - verticalGutter.value)
}

const scheduleLayout = () => {
  cAF(rAFId)
  rAFId = rAF(layout)
}

useResizeObserver(
  itemRefs,
  (entries) => {
    let heightChanged = false
    for (const entry of entries) {
      const borderBoxSize = entry.borderBoxSize as
        ResizeObserverSize[] | ResizeObserverSize | undefined
      const borderBox = Array.isArray(borderBoxSize)
        ? borderBoxSize[0]
        : borderBoxSize
      let itemHeight = borderBox?.blockSize
      if (itemHeight === undefined) {
        const style = getComputedStyle(entry.target)
        itemHeight = [
          style.paddingTop,
          style.paddingBottom,
          style.borderTopWidth,
          style.borderBottomWidth,
        ].reduce(
          (height, value) => height + (Number.parseFloat(value) || 0),
          entry.contentRect.height
        )
      }
      if (itemHeights.get(entry.target) !== itemHeight) {
        itemHeights.set(entry.target, itemHeight)
        heightChanged = true
      }
    }
    if (heightChanged) scheduleLayout()
  },
  { box: 'border-box' }
)

watch(
  [columns, verticalGutter, () => props.items.map(getKey)],
  scheduleLayout,
  {
    flush: 'post',
  }
)

onMounted(scheduleLayout)
onBeforeUnmount(() => cAF(rAFId))
</script>
