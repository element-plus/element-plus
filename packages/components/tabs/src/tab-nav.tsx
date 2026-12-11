import {
  computed,
  defineComponent,
  inject,
  nextTick,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  triggerRef,
  watch,
} from 'vue'
import {
  useDocumentVisibility,
  useElementSize,
  useResizeObserver,
  useWindowFocus,
} from '@vueuse/core'
import {
  buildProps,
  definePropType,
  getEventCode,
  isGreaterThan,
  isUndefined,
  mutable,
  rAF,
  throwError,
} from '@element-plus/utils'
import { EVENT_CODE } from '@element-plus/constants'
import {
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
} from '@element-plus/components/dropdown'
import { ElIcon } from '@element-plus/components/icon'
import {
  ArrowLeft,
  ArrowRight,
  Close,
  MoreFilled,
} from '@element-plus/icons-vue'
import { useLocale, useNamespace } from '@element-plus/hooks'
import useWheel from '@element-plus/components/virtual-list/src/hooks/use-wheel'
import { clamp } from 'lodash-unified'
import TabBar from './tab-bar.vue'
import { tabsRootContextKey } from './constants'
import { useTabNavTouch } from './composables/use-tab-nav-touch'

import type {
  CSSProperties,
  ComponentPublicInstance,
  ExtractPropTypes,
  ExtractPublicPropTypes,
  VNode,
} from 'vue'
import type { TabBarInstance } from './tab-bar'
import type { DropdownInstance } from '@element-plus/components/dropdown'
import type { TabPaneName, TabsPaneContext } from './constants'
import type { Scrollable } from './composables/use-tab-nav-touch'

export const tabNavProps = buildProps({
  panes: {
    type: definePropType<TabsPaneContext[]>(Array),
    default: () => mutable([] as const),
  },
  currentName: {
    type: [String, Number],
    default: '',
  },
  editable: Boolean,
  type: {
    type: String,
    values: ['card', 'border-card', ''],
    default: '',
  },
  stretch: Boolean,
  /**
   * @description tab-nav tabindex
   */
  tabindex: {
    type: [String, Number],
    default: undefined,
  },
} as const)

export const tabNavEmits = {
  tabClick: (tab: TabsPaneContext, tabName: TabPaneName, ev: Event) =>
    ev instanceof Event,
  tabRemove: (tab: TabsPaneContext, ev: Event) => ev instanceof Event,
}

export type TabNavProps = ExtractPropTypes<typeof tabNavProps>
export type TabNavPropsPublic = ExtractPublicPropTypes<typeof tabNavProps>
export type TabNavEmits = typeof tabNavEmits

const getOverflowedTabs = (
  tabs: { uid: number; width: number }[],
  activeIndex: number,
  availableWidth: number,
  borderWidth: number
) => {
  // Reserve space for the active tab before fitting the leading tabs.
  const kept = tabs[Math.max(activeIndex, 0)]
  let usedWidth = borderWidth + (kept?.width ?? 0)
  let hasHiddenTab = false
  const overflowed = new Set<number>()

  for (const tab of tabs) {
    if (tab === kept) continue
    usedWidth += tab.width
    hasHiddenTab ||= isGreaterThan(usedWidth, availableWidth)
    if (hasHiddenTab) overflowed.add(tab.uid)
  }

  return overflowed
}

const COMPONENT_NAME = 'ElTabNav'
const TabNav = defineComponent({
  name: COMPONENT_NAME,
  props: tabNavProps,
  emits: tabNavEmits,
  setup(props, { expose, emit }) {
    const rootTabs = inject(tabsRootContextKey)
    if (!rootTabs) throwError(COMPONENT_NAME, `<el-tabs><tab-nav /></el-tabs>`)

    const ns = useNamespace('tabs')
    const { t } = useLocale()
    const visibility = useDocumentVisibility()
    const focused = useWindowFocus()

    const navScroll$ = ref<HTMLDivElement>()
    const nav$ = ref<HTMLDivElement>()
    const el$ = ref<HTMLDivElement>()
    const moreWrap$ = ref<HTMLDivElement>()
    const more$ = ref<HTMLButtonElement>()
    const dropdown$ = ref<DropdownInstance>()
    let restoreMoreOnHide = false
    const tabRefsMap = ref<{ [key: TabPaneName]: HTMLDivElement }>({})

    const tabBarRef = ref<TabBarInstance>()

    const scrollable = ref<false | Scrollable>(false)
    const navOffset = ref(0)
    const isFocus = ref(false)
    const focusable = ref(true)
    const isWheelScrolling = ref(false)
    const tracker = shallowRef()

    const isHorizontal = computed(() =>
      ['top', 'bottom'].includes(rootTabs.props.tabPosition)
    )
    const useOverflowDropdown = computed(
      () => isHorizontal.value && rootTabs.props.overflowMode === 'dropdown'
    )
    const overflowedTabs = shallowRef<Set<number>>(new Set())
    const hasOverflow = computed(
      () => useOverflowDropdown.value && overflowedTabs.value.size > 0
    )

    const sizeName = computed(() => (isHorizontal.value ? 'width' : 'height'))
    const navStyle = computed<CSSProperties>(() => {
      const dir = sizeName.value === 'width' ? 'X' : 'Y'
      return {
        transition:
          isWheelScrolling.value || isTouchScrolling.value ? 'none' : undefined,
        transform: `translate${dir}(-${navOffset.value}px)`,
      }
    })

    const { width: navContainerWidth, height: navContainerHeight } =
      useElementSize(navScroll$)
    const { width: navWidth, height: navHeight } = useElementSize(
      nav$,
      { width: 0, height: 0 },
      { box: 'border-box' }
    )

    const navContainerSize = computed(() =>
      isHorizontal.value ? navContainerWidth.value : navContainerHeight.value
    )
    const navSize = computed(() =>
      isHorizontal.value ? navWidth.value : navHeight.value
    )

    const { onWheel } = useWheel(
      {
        atStartEdge: computed(() => navOffset.value <= 0),
        atEndEdge: computed(
          () => navSize.value - navOffset.value <= navContainerSize.value
        ),
        layout: computed(() =>
          isHorizontal.value ? 'horizontal' : 'vertical'
        ),
      },
      (offset) => {
        navOffset.value = clamp(
          navOffset.value + offset,
          0,
          navSize.value - navContainerSize.value
        )
      }
    )

    const handleWheel = (event: WheelEvent) => {
      isWheelScrolling.value = true
      onWheel(event)
      rAF(() => {
        isWheelScrolling.value = false
      })
    }

    const {
      isTouchScrolling,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
    } = useTabNavTouch({
      scrollable,
      navOffset,
      navSize,
      navContainerSize,
      isHorizontal,
    })

    const scrollPrev = () => {
      if (!navScroll$.value) return

      const containerSize =
        navScroll$.value.getBoundingClientRect()[sizeName.value]
      const currentOffset = navOffset.value

      if (!currentOffset) return

      const newOffset =
        currentOffset > containerSize ? currentOffset - containerSize : 0

      navOffset.value = newOffset
    }

    const scrollNext = () => {
      if (!navScroll$.value || !nav$.value) return

      const navSize = nav$.value.getBoundingClientRect()[sizeName.value]
      const containerSize =
        navScroll$.value.getBoundingClientRect()[sizeName.value]
      const currentOffset = navOffset.value

      if (!isGreaterThan(navSize - currentOffset, containerSize)) return

      const newOffset =
        navSize - currentOffset > containerSize * 2
          ? currentOffset + containerSize
          : navSize - containerSize

      navOffset.value = newOffset
    }

    const scrollToActiveTab = async () => {
      const nav = nav$.value
      if (
        useOverflowDropdown.value ||
        !scrollable.value ||
        !el$.value ||
        !navScroll$.value ||
        !nav
      ) {
        return
      }

      await nextTick()

      const activeTab = tabRefsMap.value[props.currentName]
      if (!activeTab) return

      const navScroll = navScroll$.value

      const activeTabBounding = activeTab.getBoundingClientRect()
      const navScrollBounding = navScroll.getBoundingClientRect()
      // nav has a 1px border width
      const navScrollLeft = navScrollBounding.left + 1
      const navScrollRight = navScrollBounding.right - 1
      const navBounding = nav.getBoundingClientRect()
      const maxOffset = isHorizontal.value
        ? navBounding.width - navScrollBounding.width
        : navBounding.height - navScrollBounding.height
      const currentOffset = navOffset.value
      let newOffset = currentOffset

      if (isHorizontal.value) {
        if (activeTabBounding.left < navScrollLeft) {
          newOffset = currentOffset - (navScrollLeft - activeTabBounding.left)
        }
        if (activeTabBounding.right > navScrollRight) {
          newOffset = currentOffset + activeTabBounding.right - navScrollRight
        }
      } else {
        if (activeTabBounding.top < navScrollBounding.top) {
          newOffset =
            currentOffset - (navScrollBounding.top - activeTabBounding.top)
        }
        if (activeTabBounding.bottom > navScrollBounding.bottom) {
          newOffset =
            currentOffset +
            (activeTabBounding.bottom - navScrollBounding.bottom)
        }
      }
      newOffset = Math.max(newOffset, 0)
      navOffset.value = Math.min(newOffset, maxOffset)
    }

    const getOverflowMenuFocus = () => {
      const activeElement = document.activeElement
      if (!activeElement) return
      if (activeElement === more$.value) return activeElement

      const menuId = more$.value?.getAttribute('aria-controls')
      if (menuId && activeElement.closest('[role=menu]')?.id === menuId) {
        return activeElement
      }
    }

    const restoreOverflowFocus = async (previous: Element) => {
      await nextTick()
      const { activeElement, body } = document
      if (activeElement !== previous && activeElement !== body) return

      const more = more$.value
      if (!more) {
        tabRefsMap.value[props.currentName]?.focus({ preventScroll: true })
        scrollToActiveTab()
      } else if (!previous.isConnected) {
        if (more.getAttribute('aria-expanded') === 'true') {
          restoreMoreOnHide = true
          dropdown$.value?.handleClose()
        } else {
          more.focus({ preventScroll: true })
        }
      }
    }

    const handleOverflowVisibilityChange = async (visible: boolean) => {
      const restoreFocus = !visible && restoreMoreOnHide
      restoreMoreOnHide = false
      if (!restoreFocus) return

      // Let the dropdown release its focus trap before restoring focus.
      await nextTick()
      if (document.activeElement === document.body) {
        more$.value?.focus({ preventScroll: true })
      }
    }

    const applyOverflowedTabs = (next: Set<number>) => {
      const focusedElement = document.activeElement
      const overflowFocus = getOverflowMenuFocus()
      const focusedTab = props.panes.find((pane) => {
        const name = pane.paneName
        return !isUndefined(name) && tabRefsMap.value[name] === focusedElement
      })
      overflowedTabs.value = next

      if (overflowFocus) {
        restoreOverflowFocus(overflowFocus)
      } else if (focusedTab && next.has(focusedTab.uid)) {
        nextTick(() => more$.value?.focus({ preventScroll: true }))
      }
    }

    const updateOverflowedTabs = () => {
      const nav = nav$.value
      const wrapper = el$.value
      const more = moreWrap$.value
      if (!nav || !wrapper || !more) return

      const availableWidth = wrapper.getBoundingClientRect().width
      const navStyle = window.getComputedStyle(nav)
      const borderWidth =
        (Number.parseFloat(navStyle.borderLeftWidth) || 0) +
        (Number.parseFloat(navStyle.borderRightWidth) || 0)
      const tabElements = nav.querySelectorAll<HTMLElement>(
        ':scope > [role=tab]'
      )
      const tabs = props.panes.map((pane, index) => {
        const tab = tabElements[index]
        if (!tab) return { uid: pane.uid, width: 0 }

        const style = window.getComputedStyle(tab)
        const label = tab.firstElementChild
        // An oversized active label is clipped in the bar but still needs
        // its natural width for deciding whether the other tabs fit.
        const clippedWidth = label ? label.scrollWidth - label.clientWidth : 0
        const width =
          tab.getBoundingClientRect().width +
          clippedWidth +
          (Number.parseFloat(style.marginLeft) || 0) +
          (Number.parseFloat(style.marginRight) || 0)
        return { uid: pane.uid, width }
      })
      const totalWidth = tabs.reduce(
        (width, tab) => width + tab.width,
        borderWidth
      )
      const next = isGreaterThan(totalWidth, availableWidth)
        ? getOverflowedTabs(
            tabs,
            props.panes.findIndex((pane) => pane.active),
            availableWidth - more.getBoundingClientRect().width,
            borderWidth
          )
        : new Set<number>()
      const current = overflowedTabs.value
      if (
        next.size !== current.size ||
        [...next].some((uid) => !current.has(uid))
      ) {
        applyOverflowedTabs(next)
      }
    }

    const update = () => {
      if (useOverflowDropdown.value) {
        scrollable.value = false
        navOffset.value = 0
        updateOverflowedTabs()
        return
      }

      if (overflowedTabs.value.size) overflowedTabs.value = new Set()
      if (!nav$.value || !navScroll$.value) return

      props.stretch && tabBarRef.value?.update()

      const navSize = nav$.value.getBoundingClientRect()[sizeName.value]
      const containerSize =
        navScroll$.value.getBoundingClientRect()[sizeName.value]
      const currentOffset = navOffset.value

      if (containerSize < navSize) {
        scrollable.value = scrollable.value || {}
        scrollable.value.prev = currentOffset
        scrollable.value.next = isGreaterThan(
          navSize,
          currentOffset + containerSize
        )
        if (isGreaterThan(containerSize, navSize - currentOffset)) {
          navOffset.value = navSize - containerSize
        }
      } else {
        scrollable.value = false
        if (currentOffset > 0) {
          navOffset.value = 0
        }
      }
    }

    const changeTab = (event: KeyboardEvent) => {
      const code = getEventCode(event)
      let step = 0

      switch (code) {
        case EVENT_CODE.left:
        case EVENT_CODE.up:
          step = -1
          break
        case EVENT_CODE.right:
        case EVENT_CODE.down:
          step = 1
          break
        default:
          return
      }

      const tabList = Array.from(
        (
          event.currentTarget as HTMLDivElement
        ).querySelectorAll<HTMLDivElement>(
          '[role=tab]:not(.is-disabled):not([aria-hidden=true])'
        )
      )
      if (!tabList.length) return
      const currentIndex = tabList.indexOf(event.target as HTMLDivElement)
      let nextIndex = currentIndex + step

      if (nextIndex < 0) {
        nextIndex = tabList.length - 1
      } else if (nextIndex >= tabList.length) {
        nextIndex = 0
      }

      tabList[nextIndex].focus({ preventScroll: true }) // 改变焦点元素
      tabList[nextIndex].click() // 选中下一个tab
      setFocus()
    }

    const setFocus = () => {
      if (focusable.value) isFocus.value = true
    }
    const removeFocus = () => (isFocus.value = false)

    const setRefs = (
      el: Element | ComponentPublicInstance | null,
      key: TabPaneName
    ) => {
      tabRefsMap.value[key] = el as HTMLDivElement
    }

    const focusActiveTab = async () => {
      await nextTick()

      const activeTab = tabRefsMap.value[props.currentName]
      activeTab?.focus({ preventScroll: true })
    }

    watch(visibility, (visibility) => {
      if (visibility === 'hidden') {
        focusable.value = false
      } else if (visibility === 'visible') {
        setTimeout(() => (focusable.value = true), 50)
      }
    })
    watch(focused, (focused) => {
      if (focused) {
        setTimeout(() => (focusable.value = true), 50)
      } else {
        focusable.value = false
      }
    })

    useResizeObserver(el$, () => {
      rAF(update)
    })
    useResizeObserver(
      computed(() =>
        useOverflowDropdown.value
          ? [moreWrap$.value, ...Object.values(tabRefsMap.value)]
          : []
      ),
      () => rAF(update)
    )

    onMounted(() => {
      if (useOverflowDropdown.value) update()
      else setTimeout(() => scrollToActiveTab(), 0)
    })
    onBeforeUpdate(() => {
      if (useOverflowDropdown.value) return
      const overflowFocus = getOverflowMenuFocus()
      if (overflowFocus) restoreOverflowFocus(overflowFocus)
    })
    onUpdated(() => update())

    expose({
      scrollToActiveTab,
      removeFocus,
      focusActiveTab,
      tabListRef: nav$,
      tabBarRef,
      scheduleRender: () => triggerRef(tracker),
    })

    return () => {
      const scrollBtn =
        scrollable.value && !useOverflowDropdown.value
          ? [
              <span
                class={[
                  ns.e('nav-prev'),
                  ns.is('disabled', !scrollable.value.prev),
                ]}
                onClick={scrollPrev}
              >
                <ElIcon>
                  <ArrowLeft />
                </ElIcon>
              </span>,
              <span
                class={[
                  ns.e('nav-next'),
                  ns.is('disabled', !scrollable.value.next),
                ]}
                onClick={scrollNext}
              >
                <ElIcon>
                  <ArrowRight />
                </ElIcon>
              </span>,
            ]
          : null

      const overflowItems: VNode[] = []
      const tabs = props.panes.map((pane, index) => {
        const uid = pane.uid
        const disabled = pane.props.disabled
        const tabName = pane.props.name ?? pane.index ?? `${index}`
        const overflowed = hasOverflow.value && overflowedTabs.value.has(uid)
        const closable =
          !disabled &&
          (pane.isClosable || (pane.props.closable !== false && props.editable))
        pane.index = `${index}`

        const btnClose = closable ? (
          <ElIcon
            class="is-icon-close"
            // `onClick` not exist when generate dts

            // @ts-ignore
            onClick={(ev: MouseEvent) => emit('tabRemove', pane, ev)}
          >
            <Close />
          </ElIcon>
        ) : null

        const tabLabelContent = pane.slots.label?.() || pane.props.label
        if (overflowed) {
          overflowItems.push(
            <ElDropdownItem
              key={uid}
              disabled={disabled}
              onClick={(ev: Event) => {
                emit('tabClick', pane, tabName, ev)
                more$.value?.focus({ preventScroll: true })
              }}
            >
              {() => pane.slots.label?.() || pane.props.label}
            </ElDropdownItem>
          )
        }
        const tabindex =
          !disabled && !overflowed && pane.active
            ? (props.tabindex ?? rootTabs.props.tabindex)
            : -1

        return (
          <div
            ref={(el) => setRefs(el, tabName)}
            class={[
              ns.e('item'),
              ns.is(rootTabs.props.tabPosition),
              ns.is('active', pane.active),
              ns.is('disabled', disabled),
              ns.is('closable', closable),
              ns.is('focus', isFocus.value),
              ns.is('overflowed', overflowed),
            ]}
            id={`tab-${tabName}`}
            key={`tab-${uid}`}
            aria-controls={`pane-${tabName}`}
            role="tab"
            aria-selected={pane.active}
            aria-hidden={overflowed || undefined}
            inert={overflowed || undefined}
            tabindex={tabindex}
            onFocus={() => setFocus()}
            onBlur={() => removeFocus()}
            onClick={(ev: MouseEvent) => {
              removeFocus()
              emit('tabClick', pane, tabName, ev)
            }}
            onKeydown={(ev: KeyboardEvent) => {
              const code = getEventCode(ev)
              if (
                closable &&
                (code === EVENT_CODE.delete || code === EVENT_CODE.backspace)
              ) {
                emit('tabRemove', pane, ev)
              }
            }}
          >
            {useOverflowDropdown.value ? (
              <span class={ns.e('label')}>{tabLabelContent}</span>
            ) : (
              tabLabelContent
            )}
            {btnClose}
          </div>
        )
      })

      // By tracking the value property, we can schedule a job to re-render `TabNav` when needed.
      // Unlike `instance.update`, the scheduler ensures the job is queued only once even if we trigger it multiple times.
      tracker.value

      return (
        <div
          ref={el$}
          class={[
            ns.e('nav-wrap'),
            ns.is('scrollable', !!scrollBtn),
            ns.is('dropdown', useOverflowDropdown.value),
            ns.is('overflowing', hasOverflow.value),
            ns.is(rootTabs.props.tabPosition),
          ]}
        >
          {scrollBtn}
          <div class={ns.e('nav-scroll')} ref={navScroll$}>
            {props.panes.length > 0 ? (
              <div
                class={[
                  ns.e('nav'),
                  ns.is(rootTabs.props.tabPosition),
                  ns.is(
                    'stretch',
                    props.stretch && isHorizontal.value && !hasOverflow.value
                  ),
                ]}
                ref={nav$}
                style={navStyle.value}
                role="tablist"
                onKeydown={changeTab}
                onWheel={useOverflowDropdown.value ? undefined : handleWheel}
                onTouchstart={
                  useOverflowDropdown.value ? undefined : handleTouchStart
                }
                onTouchmove={
                  useOverflowDropdown.value ? undefined : handleTouchMove
                }
                onTouchend={
                  useOverflowDropdown.value ? undefined : handleTouchEnd
                }
                onTouchcancel={
                  useOverflowDropdown.value ? undefined : handleTouchEnd
                }
              >
                {...[
                  !props.type ? (
                    <TabBar
                      ref={tabBarRef}
                      tabs={[...props.panes]}
                      tabRefs={tabRefsMap.value}
                    />
                  ) : null,
                  tabs,
                ]}
              </div>
            ) : null}
          </div>
          {useOverflowDropdown.value && (
            <div ref={moreWrap$} class={ns.e('nav-more-wrap')}>
              {hasOverflow.value && (
                <ElDropdown
                  ref={dropdown$}
                  trigger="click"
                  tabindex={props.tabindex ?? rootTabs.props.tabindex}
                  onVisible-change={handleOverflowVisibilityChange}
                  placement={
                    rootTabs.props.tabPosition === 'top'
                      ? 'bottom-end'
                      : 'top-end'
                  }
                  persistent={false}
                  v-slots={{
                    default: () => (
                      <button
                        ref={more$}
                        type="button"
                        class={ns.e('nav-more')}
                        aria-label={t('el.dropdown.toggleDropdown')}
                      >
                        <ElIcon>
                          <MoreFilled />
                        </ElIcon>
                      </button>
                    ),
                    dropdown: () => (
                      <ElDropdownMenu>{() => overflowItems}</ElDropdownMenu>
                    ),
                  }}
                />
              )}
            </div>
          )}
        </div>
      )
    }
  },
})

export type TabNavInstance = InstanceType<typeof TabNav> & {
  scrollToActiveTab: () => Promise<void>
  removeFocus: () => void
  focusActiveTab: () => void
  scheduleRender: () => void
  tabListRef: HTMLDivElement | undefined
  tabBarRef: TabBarInstance | undefined
}

export default TabNav
