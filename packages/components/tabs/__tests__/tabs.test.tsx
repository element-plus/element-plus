import { defineComponent, nextTick, ref } from 'vue'
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { describe, expect, onTestFinished, test, vi } from 'vitest'
import { EVENT_CODE } from '@element-plus/constants'
import Tabs from '../src/tabs'
import TabPane from '../src/tab-pane.vue'
import TabNav from '../src/tab-nav'

import type {
  TabPaneName,
  TabsPaneContext,
} from '@element-plus/components/tabs'

const Comp = defineComponent({
  components: {
    TabPane,
  },
  setup() {
    return () => (
      <TabPane name="tab1" label="tab1">
        Tab 1 content
      </TabPane>
    )
  },
})

describe('Tabs.vue', () => {
  test('create', async () => {
    const wrapper = mount(() => (
      <Tabs>
        <TabPane label="label-1">A</TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    const navWrapper = wrapper.findComponent(TabNav)
    const panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()

    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper[0].classes('is-active')).toBe(true)
    expect(panesWrapper[0].classes('el-tab-pane')).toBe(true)
    expect(panesWrapper[0].attributes('id')).toBe('pane-0')
    expect(panesWrapper[0].attributes('aria-hidden')).toEqual('false')
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('0')

    await navItemsWrapper[2].trigger('click')
    expect(navItemsWrapper[0].classes('is-active')).toBe(false)
    expect(panesWrapper[0].attributes('aria-hidden')).toEqual('true')
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)
    expect(panesWrapper[2].attributes('aria-hidden')).toEqual('false')
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('2')
  })

  test('active-name', async () => {
    const activeName = ref<TabPaneName | undefined>('b')
    const handleClick = (tab: TabsPaneContext) => {
      activeName.value = tab.paneName
    }
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} onTabClick={handleClick}>
        <TabPane name="a" label="label-1">
          A
        </TabPane>
        <TabPane name="b" label="label-2">
          B
        </TabPane>
        <TabPane name="c" label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane name="d" label="label-4">
          D
        </TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    const navWrapper = wrapper.findComponent(TabNav)
    const panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()

    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper[1].classes('is-active')).toBe(true)
    expect(panesWrapper[1].classes('el-tab-pane')).toBe(true)
    expect(panesWrapper[1].attributes('id')).toBe('pane-b')
    expect(panesWrapper[1].attributes('aria-hidden')).toEqual('false')
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('b')

    await navItemsWrapper[2].trigger('click')
    expect(navItemsWrapper[1].classes('is-active')).toBe(false)
    expect(panesWrapper[1].attributes('aria-hidden')).toEqual('true')
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)
    expect(panesWrapper[2].attributes('aria-hidden')).toEqual('false')
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('c')
  })

  test('default-value', async () => {
    const activeName = ref<TabPaneName | undefined>()
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} defaultValue="b">
        <TabPane name="a" label="label-1">
          A
        </TabPane>
        <TabPane name="b" label="label-2">
          B
        </TabPane>
        <TabPane name="c" label="label-3">
          C
        </TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()

    let navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper[1].classes('is-active')).toBe(true)
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('b')

    activeName.value = 'c'
    await nextTick()

    navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)
    expect(tabsWrapper.vm.$.exposed!.currentName.value).toEqual('c')
  })

  test('tab bar is always rendered with default-value', async () => {
    const wrapper = mount(() => (
      <Tabs defaultValue="b">
        <TabPane name="a" label="label-1">
          A
        </TabPane>
        <TabPane name="b" label="label-2">
          B
        </TabPane>
        <TabPane name="c" label="label-3">
          C
        </TabPane>
      </Tabs>
    ))

    // the bar should stay in the DOM and only be hidden until its style
    // is calculated, to avoid the bar flickering on initial render.
    const bar = wrapper.find('.el-tabs__active-bar')
    expect(bar.exists()).toBe(true)
    expect(bar.classes()).toContain('is-hidden')

    await flushPromises()
    expect(bar.classes()).not.toContain('is-hidden')
  })

  test('tab bar is visible without default-value', async () => {
    const wrapper = mount(() => (
      <Tabs>
        <TabPane name="a" label="label-1">
          A
        </TabPane>
        <TabPane name="b" label="label-2">
          B
        </TabPane>
      </Tabs>
    ))

    const bar = wrapper.find('.el-tabs__active-bar')
    expect(bar.exists()).toBe(true)
    expect(bar.classes()).not.toContain('is-hidden')
  })

  test('tab bar disables transition until initial position is ready', async () => {
    const rAFCallbacks: FrameRequestCallback[] = []
    const rAFSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        rAFCallbacks.push(cb)
        return rAFCallbacks.length
      })

    const wrapper = mount(() => (
      <Tabs defaultValue="b">
        <TabPane name="a" label="label-1">
          A
        </TabPane>
        <TabPane name="b" label="label-2">
          B
        </TabPane>
      </Tabs>
    ))
    await flushPromises()

    const bar = wrapper.find('.el-tabs__active-bar')
    expect(bar.classes()).not.toContain('is-hidden')
    expect(bar.attributes('style')).toContain('transition: none')

    // flush the double rAF that marks the bar position as ready
    rAFCallbacks.splice(0).forEach((cb) => cb(0))
    rAFCallbacks.splice(0).forEach((cb) => cb(0))
    await nextTick()

    expect(bar.attributes('style')).not.toContain('transition: none')

    rAFSpy.mockRestore()
  })

  test('card', async () => {
    const wrapper = mount(() => (
      <Tabs type="card">
        <TabPane label="label-1">A</TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    expect(tabsWrapper.classes('el-tabs--card')).toBe(true)
  })

  test('border card', async () => {
    const wrapper = mount(() => (
      <Tabs type="border-card">
        <TabPane label="label-1">A</TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    expect(tabsWrapper.classes('el-tabs--border-card')).toBe(true)
  })

  test('dynamic', async () => {
    const tabs = ref([
      {
        label: 'tab1',
        name: 'tab1',
      },
      {
        label: 'tab2',
        name: 'tab2',
      },
      {
        label: 'tab3',
        name: 'tab3',
      },
      {
        label: 'tab4',
        name: 'tab4',
      },
    ])
    const wrapper = mount(() => (
      <Tabs type="card" ref="tabs">
        {tabs.value.map((tab) => (
          <TabPane label={tab.label} name={tab.name} key={tab.name}>
            Test Content
          </TabPane>
        ))}
      </Tabs>
    ))

    let navWrapper = wrapper.findComponent(TabNav)
    let panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()

    let navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper.length).toEqual(4)
    expect(panesWrapper.length).toEqual(4)

    tabs.value.push({ label: 'tab5', name: 'tab5' })

    await nextTick()
    navWrapper = wrapper.findComponent(TabNav)
    panesWrapper = wrapper.findAllComponents(TabPane)
    navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper.length).toEqual(5)
    expect(panesWrapper.length).toEqual(5)
  })

  test('editable', async () => {
    const editableTabsValue = ref('2')
    const editableTabs = ref([
      {
        title: 'Tab 1',
        name: '1',
        content: 'Tab 1 content',
      },
      {
        title: 'Tab 2',
        name: '2',
        content: 'Tab 2 content',
      },
      {
        title: 'Tab 3',
        name: '3',
        content: 'Tab 3 content',
        closable: false,
      },
    ])
    const tabIndex = ref(3)
    const handleTabsEdit = (
      targetName: TabPaneName | undefined,
      action: 'remove' | 'add'
    ) => {
      if (action === 'add') {
        const newTabName = `${++tabIndex.value}`
        editableTabs.value.push({
          title: 'New Tab',
          name: newTabName,
          content: 'New Tab content',
        })
        editableTabsValue.value = newTabName
      }
      if (action === 'remove') {
        const tabs = editableTabs.value
        let activeName = editableTabsValue.value
        if (activeName === targetName) {
          tabs.forEach((tab, index) => {
            if (tab.name === targetName) {
              const nextTab = tabs[index + 1] || tabs[index - 1]
              if (nextTab) {
                activeName = nextTab.name
              }
            }
          })
        }
        editableTabsValue.value = activeName
        editableTabs.value = tabs.filter((tab) => tab.name !== targetName)
      }
    }
    const wrapper = mount(() => (
      <Tabs
        ref="tabs"
        v-model={editableTabsValue.value}
        type="card"
        editable
        onEdit={handleTabsEdit}
      >
        {editableTabs.value.map((tab) => (
          <TabPane
            key={tab.name}
            label={tab.title}
            name={tab.name}
            closable={tab.closable}
          >
            {tab.content}
          </TabPane>
        ))}
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    let panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()

    let navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper.length).toEqual(3)
    expect(panesWrapper.length).toEqual(3)
    expect(navItemsWrapper[1].classes('is-active')).toBe(true)
    expect(navWrapper.findAll('.is-icon-close').length).toEqual(2)
    expect(navItemsWrapper[2].find('.is-icon-close').exists()).toBeFalsy()

    // remove one tab, check panes length
    await navItemsWrapper[1].find('.is-icon-close').trigger('click')

    panesWrapper = wrapper.findAllComponents(TabPane)
    navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper.length).toEqual(2)
    expect(panesWrapper.length).toEqual(2)
    expect(navWrapper.findAll('.is-icon-close').length).toEqual(1)
    expect(navItemsWrapper[1].find('.is-icon-close').exists()).toBeFalsy()

    // add one tab, check panes length and current tab
    await wrapper.find('.el-tabs__new-tab').trigger('click')

    panesWrapper = wrapper.findAllComponents(TabPane)
    navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper.length).toEqual(3)
    expect(panesWrapper.length).toEqual(3)
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)
    expect(navWrapper.findAll('.is-icon-close').length).toEqual(2)
    expect(navItemsWrapper[1].find('.is-icon-close').exists()).toBeFalsy()
  })

  test('addable & closable', async () => {
    const editableTabsValue = ref('2')
    const editableTabs = ref([
      {
        title: 'Tab 1',
        name: '1',
        content: 'Tab 1 content',
      },
      {
        title: 'Tab 2',
        name: '2',
        content: 'Tab 2 content',
      },
    ])
    const tabIndex = ref(2)
    const addTab = () => {
      const newTabName = `${++tabIndex.value}`
      editableTabs.value.push({
        title: 'New Tab',
        name: newTabName,
        content: 'New Tab content',
      })
      editableTabsValue.value = newTabName
    }
    const removeTab = (targetName: TabPaneName) => {
      const tabs = editableTabs.value
      let activeName = editableTabsValue.value
      if (activeName === targetName) {
        tabs.forEach((tab, index) => {
          if (tab.name === targetName) {
            const nextTab = tabs[index + 1] || tabs[index - 1]
            if (nextTab) {
              activeName = nextTab.name
            }
          }
        })
      }
      editableTabsValue.value = activeName
      editableTabs.value = tabs.filter((tab) => tab.name !== targetName)
    }

    const wrapper = mount(() => (
      <Tabs
        ref="tabs"
        v-model={editableTabsValue.value}
        type="card"
        addable
        closable
        onTabAdd={addTab}
        onTabRemove={removeTab}
      >
        {editableTabs.value.map((item) => (
          <TabPane
            label={item.title}
            key={item.name}
            name={item.name}
          ></TabPane>
        ))}
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()

    await wrapper.find('.el-tabs__new-tab').trigger('click')

    let navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    let panesWrapper = wrapper.findAllComponents(TabPane)
    expect(navItemsWrapper.length).toEqual(3)
    expect(panesWrapper.length).toEqual(3)
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)

    await navItemsWrapper[2].find('.is-icon-close').trigger('click')

    panesWrapper = wrapper.findAllComponents(TabPane)
    navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper.length).toEqual(2)
    expect(panesWrapper.length).toEqual(2)
  })

  test('tab order', async () => {
    const editableTabs = ref([
      {
        title: 'Tab 1',
        name: '1',
        content: 'Tab 1 content',
      },
      {
        title: 'Tab 2',
        name: '2',
        content: 'Tab 2 content',
      },
    ])

    const wrapper = mount(() => (
      <Tabs ref="tabs" type="card">
        {editableTabs.value.map((item) => (
          <TabPane
            label={item.title}
            key={item.name}
            name={item.name}
          ></TabPane>
        ))}
      </Tabs>
    ))

    editableTabs.value.splice(1, 0, {
      title: 'Tab 3',
      name: '3',
      content: 'Tab 3 content',
    })
    await nextTick()

    const items = wrapper.findAll('.el-tabs__item')
    editableTabs.value.forEach((tab, index) => {
      expect(items[index].element.textContent).toEqual(tab.title)
    })
  })

  test('closable in tab-pane', async () => {
    const wrapper = mount(() => (
      <Tabs type="card" ref="tabs" closable={true}>
        <TabPane label="label-1" closable={false}>
          A
        </TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3" closable={false}>
          C
        </TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    await nextTick()

    expect(navWrapper.findAll('.is-icon-close').length).toBe(2)
    expect(navItemsWrapper[0].find('.is-icon-close').exists()).toBeFalsy()
    expect(navItemsWrapper[2].find('.is-icon-close').exists()).toBeFalsy()
  })

  test('disabled', async () => {
    const wrapper = mount(() => (
      <Tabs type="card" ref="tabs">
        <TabPane label="label-1">A</TabPane>
        <TabPane disabled label="label-2" ref="disabled">
          B
        </TabPane>
        <TabPane label="label-3">C</TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper[1].classes('is-active')).toBe(false)

    await navItemsWrapper[1].trigger('click')
    expect(navItemsWrapper[1].classes('is-active')).toBe(false)
  })

  test('tab-position', async () => {
    const wrapper = mount(() => (
      <Tabs ref="tabs" tab-position="left">
        <TabPane label="label-1">A</TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    await nextTick()

    expect(tabsWrapper.classes('el-tabs--left')).toBe(true)
    expect(tabsWrapper.find('.el-tabs__header').classes('is-left')).toBe(true)
    expect(tabsWrapper.find('.el-tabs__nav-wrap').classes('is-left')).toBe(true)
    expect(tabsWrapper.find('.el-tabs__nav').classes('is-left')).toBe(true)
    expect(tabsWrapper.find('.el-tabs__active-bar').classes('is-left')).toBe(
      true
    )
    expect(tabsWrapper.find('.el-tabs__item').classes('is-left')).toBe(true)
  })

  test('stretch', async () => {
    const tabPosition = ref('bottom')
    const wrapper = mount(() => (
      <Tabs ref="tabs" stretch tab-position={tabPosition.value}>
        <TabPane label="label-1">A</TabPane>
        <TabPane label="label-2">B</TabPane>
        <TabPane label="label-3">C</TabPane>
        <TabPane label="label-4">D</TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    await nextTick()

    expect(tabsWrapper.find('.el-tabs__nav').classes('is-stretch')).toBe(true)

    tabPosition.value = 'left'
    await nextTick()

    expect(tabsWrapper.find('.el-tabs__nav').classes('is-stretch')).toBe(false)
  })

  test('tab active bar offset', async () => {
    const tabPosition = ref('bottom')
    const wrapper = mount(() => (
      <Tabs ref="tabs" stretch tab-position={tabPosition.value}>
        <TabPane label="label-1" name="A">
          A
        </TabPane>
        <TabPane label="label-2" name="B">
          B
        </TabPane>
        <TabPane label="label-3" name="C">
          C
        </TabPane>
        <TabPane label="label-4" name="D">
          D
        </TabPane>
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    await nextTick()
    const mockOffsetLeft = vi
      .spyOn(wrapper.find('#tab-C').element as HTMLElement, 'offsetLeft', 'get')
      .mockImplementation(() => 300)
    const mockComputedStyle = vi
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ paddingLeft: '0px' } as CSSStyleDeclaration)
    await wrapper.find('#tab-C').trigger('click')

    await nextTick()
    expect(tabsWrapper.find('.el-tabs__active-bar').attributes().style).toMatch(
      'translateX(300px)'
    )

    tabPosition.value = 'left'
    await nextTick()
    const mockOffsetTop = vi
      .spyOn(wrapper.find('#tab-C').element as HTMLElement, 'offsetTop', 'get')
      .mockImplementation(() => 200)
    await wrapper.find('#tab-A').trigger('click')
    await wrapper.find('#tab-C').trigger('click')

    await nextTick()
    expect(tabsWrapper.find('.el-tabs__active-bar').attributes().style).toMatch(
      'translateY(200px)'
    )

    mockOffsetLeft.mockRestore()
    mockOffsetTop.mockRestore()
    mockComputedStyle.mockRestore()
    wrapper.unmount()
  })

  test('horizontal-scrollable', async () => {
    // TODO: jsdom not support `clientWidth`.
  })

  test('vertical-scrollable', async () => {
    // TODO: jsdom not support `clientWidth`.
  })

  describe('dropdown overflow', () => {
    function mockNavLayout(initialSize: number) {
      let size = initialSize
      const observers = new Set<MockResizeObserver>()
      class MockResizeObserver implements ResizeObserver {
        private readonly targets = new Set<Element>()

        constructor(private readonly callback: ResizeObserverCallback) {
          observers.add(this)
        }

        observe(target: Element) {
          this.targets.add(target)
        }

        unobserve(target: Element) {
          this.targets.delete(target)
        }

        disconnect() {
          this.targets.clear()
          observers.delete(this)
        }

        notify() {
          const entries = [...this.targets].map((target) => {
            const contentRect = target.getBoundingClientRect()
            const boxSize = [
              { inlineSize: contentRect.width, blockSize: contentRect.height },
            ]
            return {
              target,
              contentRect,
              borderBoxSize: boxSize,
              contentBoxSize: boxSize,
              devicePixelContentBoxSize: boxSize,
            }
          })
          if (entries.length) this.callback(entries, this)
        }
      }

      const rect = (length = 0): DOMRect => ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: length,
        height: length,
        right: length,
        bottom: length,
        toJSON: () => ({}),
      })
      const rectSpy = vi
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: HTMLElement) {
          if (this.matches('.el-tabs__nav-wrap, .el-tabs__nav-scroll')) {
            return rect(size)
          }
          if (this.matches('.el-tabs__nav')) {
            const tabSize = this.querySelectorAll('.el-tabs__item').length * 50
            return rect(tabSize)
          }
          if (this.matches('.el-tabs__item')) {
            return rect(50)
          }
          if (this.matches('.el-tabs__nav-more-wrap, .el-tabs__nav-more')) {
            return rect(32)
          }
          return rect()
        })
      const observerSpy = vi
        .spyOn(window, 'ResizeObserver')
        .mockImplementation(MockResizeObserver)
      onTestFinished(() => {
        rectSpy.mockRestore()
        observerSpy.mockRestore()
      })

      return async (nextSize = size) => {
        await nextTick()
        size = nextSize
        for (const observer of observers) observer.notify()
      }
    }

    const mountOverflowTabs = async () => {
      const resize = mockNavLayout(140)
      const wrapper = mount(Tabs, {
        attachTo: document.body,
        props: { overflowMode: 'dropdown', defaultValue: 'a' },
        slots: {
          default: () =>
            ['a', 'b', 'c', 'd', 'e'].map((name) => (
              <TabPane key={name} name={name} label={name} />
            )),
        },
      })
      onTestFinished(() => wrapper.unmount())
      await resize()
      const more = await vi.waitFor(() =>
        wrapper.get<HTMLButtonElement>('button.el-tabs__nav-more')
      )

      const focusMenuItem = async (label: string) => {
        await more.trigger('click')
        const item = await vi.waitFor(() => {
          expect(more.attributes('aria-expanded')).toBe('true')
          const menuId = more.attributes('aria-controls')
          const menu = document.querySelector(`[id="${menuId}"]`)
          // Wait for the dropdown to finish opening and focus the menu.
          expect(document.activeElement).toBe(menu)
          const item = Array.from(
            menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
          ).find((element) => element.textContent?.trim() === label)
          expect(item).toBeDefined()
          return item!
        })
        item.focus()
        expect(document.activeElement).toBe(item)
        return item
      }

      return { wrapper, resize, more, focusMenuItem }
    }

    test('selects a custom label from the menu and respects disabled panes and beforeLeave', async () => {
      const resize = mockNavLayout(140)
      const beforeLeave = vi.fn((name: TabPaneName) =>
        Promise.resolve(name !== 'blocked')
      )
      const wrapper = mount(Tabs, {
        attachTo: document.body,
        props: { overflowMode: 'dropdown', defaultValue: 'a', beforeLeave },
        slots: {
          default: () => [
            <TabPane name="a" label="A" />,
            <TabPane name="b" label="B" />,
            <TabPane name="disabled" label="Disabled" disabled />,
            <TabPane name="blocked" label="Blocked" />,
            <TabPane name="e" label="Fallback">
              {{
                label: () => <strong>Custom label</strong>,
                default: () => 'E',
              }}
            </TabPane>,
          ],
        },
      })
      onTestFinished(() => wrapper.unmount())
      await resize()

      const menuItem = (label: string) => {
        const item = [
          ...document.body.querySelectorAll('[role="menuitem"]'),
        ].find((el) => el.textContent?.trim() === label)
        return item && new DOMWrapper(item)
      }
      const openMenu = async () => {
        const trigger = wrapper.get('button.el-tabs__nav-more')
        await trigger.trigger('click')
        await vi.waitFor(() => {
          expect(trigger.attributes('aria-expanded')).toBe('true')
          expect(menuItem('Custom label')).toBeDefined()
        })
      }

      await vi.waitFor(() => {
        expect(wrapper.get('#tab-e').attributes('aria-hidden')).toBe('true')
      })
      expect(wrapper.get('#tab-e').attributes('tabindex')).toBe('-1')
      await openMenu()
      expect(menuItem('Disabled')?.attributes('aria-disabled')).toBe('true')
      await menuItem('Disabled')?.trigger('click')
      expect(wrapper.emitted('tabClick')).toBeUndefined()
      expect(beforeLeave).not.toHaveBeenCalled()

      await menuItem('Blocked')?.trigger('click')
      expect(beforeLeave).toHaveBeenCalledWith('blocked', 'a')
      expect(wrapper.emitted('tabChange')).toBeUndefined()
      expect(wrapper.get('#tab-a').attributes('aria-selected')).toBe('true')
      await vi.waitFor(() => {
        expect(
          wrapper.get('button.el-tabs__nav-more').attributes('aria-expanded')
        ).toBe('false')
      })

      await openMenu()
      await menuItem('Custom label')?.trigger('click')
      await vi.waitFor(() => {
        expect(wrapper.get('#tab-e').attributes('aria-selected')).toBe('true')
        expect(wrapper.get('#tab-e').classes('is-overflowed')).toBe(false)
      })
      expect(wrapper.get('#pane-e').attributes('aria-hidden')).toBe('false')
      expect(wrapper.emitted('tabClick')).toHaveLength(2)
      expect(wrapper.emitted('update:modelValue')).toEqual([['e']])
      expect(wrapper.emitted('tabChange')).toEqual([['e']])
    })

    test('recalculates overflow on resize and skips hidden tabs with arrow keys', async () => {
      const resize = mockNavLayout(140)
      const wrapper = mount(Tabs, {
        attachTo: document.body,
        props: { overflowMode: 'dropdown', defaultValue: 'd' },
        slots: {
          default: () =>
            ['a', 'b', 'c', 'd'].map((name) => (
              <TabPane name={name} label={name} key={name} />
            )),
        },
      })
      onTestFinished(() => wrapper.unmount())
      await resize()

      const visibleTabs = () =>
        wrapper
          .findAll('.el-tabs__item:not(.is-overflowed)')
          .map((tab) => tab.text())

      await vi.waitFor(() => expect(visibleTabs()).toEqual(['a', 'd']))
      await wrapper.get('#tab-d').trigger('keydown', { code: EVENT_CODE.left })
      expect(wrapper.emitted('tabChange')).toEqual([['a']])

      await resize(240)
      await vi.waitFor(() =>
        expect(visibleTabs()).toEqual(['a', 'b', 'c', 'd'])
      )
      expect(wrapper.find('.el-tabs__nav-more').exists()).toBe(false)

      await resize(140)
      await vi.waitFor(() => expect(visibleTabs()).toEqual(['a', 'b']))
      expect(wrapper.find('button.el-tabs__nav-more').exists()).toBe(true)
    })

    test.each(['c', 'd'])(
      'handles focus on %s when tab c leaves the overflow menu',
      async (name) => {
        const { wrapper, resize, more, focusMenuItem } =
          await mountOverflowTabs()
        const item = await focusMenuItem(name)

        await resize(190)

        await vi.waitFor(() => {
          expect(wrapper.get('#tab-c').classes('is-overflowed')).toBe(false)
          expect(wrapper.get('#tab-d').classes('is-overflowed')).toBe(true)
          expect(more.attributes('aria-expanded')).toBe(String(name === 'd'))
          expect(document.activeElement).toBe(
            name === 'c' ? more.element : item
          )
        })
      }
    )

    test.each([
      { props: { overflowMode: 'scroll' as const }, focus: 'more' },
      { props: { overflowMode: 'scroll' as const }, focus: 'outside' },
      { props: { tabPosition: 'left' as const }, focus: 'menu' },
      { props: { tabPosition: 'left' as const }, focus: 'outside' },
    ])(
      'preserves $focus focus when switching to $props',
      async ({ props, focus }) => {
        const { wrapper, more, focusMenuItem } = await mountOverflowTabs()
        const activeTab = wrapper.get('#tab-a').element
        const outside = document.createElement('button')
        document.body.append(outside)
        onTestFinished(() => outside.remove())

        if (focus === 'menu') {
          await focusMenuItem('c')
        } else {
          const target = focus === 'outside' ? outside : more.element
          target.focus()
          expect(document.activeElement).toBe(target)
        }

        await wrapper.setProps(props)

        await vi.waitFor(() => {
          expect(wrapper.find('button.el-tabs__nav-more').exists()).toBe(false)
          expect(document.activeElement).toBe(
            focus === 'outside' ? outside : activeTab
          )
        })
      }
    )

    test('forwards the tabs tabindex to the overflow menu button', async () => {
      const { wrapper, more } = await mountOverflowTabs()

      await wrapper.setProps({ tabindex: -1 })

      expect(more.attributes('tabindex')).toBe('-1')
    })

    test.each(['left', 'right'] as const)(
      'keeps scroll controls for %s tabs',
      async (tabPosition) => {
        const resize = mockNavLayout(140)
        const wrapper = mount(Tabs, {
          props: { overflowMode: 'dropdown', tabPosition },
          slots: {
            default: () =>
              ['a', 'b', 'c', 'd'].map((name) => (
                <TabPane name={name} label={name} key={name} />
              )),
          },
        })
        onTestFinished(() => wrapper.unmount())
        await resize()

        await vi.waitFor(() => {
          expect(wrapper.find('.el-tabs__nav-next').exists()).toBe(true)
        })
        expect(wrapper.find('.el-tabs__nav-more').exists()).toBe(false)
        expect(wrapper.findAll('.el-tabs__item.is-overflowed')).toHaveLength(0)
      }
    )
  })

  test('should work with lazy', async () => {
    const activeName = ref('A')
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} ref="tabs">
        <TabPane label="label-1" lazy name="A">
          A
        </TabPane>
        <TabPane label="label-2" name="B">
          B
        </TabPane>
        <TabPane label="label-3" name="C">
          C
        </TabPane>
        <TabPane label="label-4" lazy name="D">
          D
        </TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(wrapper.findAll('.el-tab-pane').length).toBe(3)

    await navItemsWrapper[3].trigger('click')

    expect(wrapper.findAll('.el-tab-pane').length).toBe(4)
  })

  test('before leave', async () => {
    const activeName = ref('tab-B')
    const beforeLeave = () => {
      return new window.Promise<void>((resolve, reject) => {
        reject()
      })
    }
    const wrapper = mount(() => (
      <Tabs ref="tabs" v-model={activeName.value} beforeLeave={beforeLeave}>
        <TabPane name="tab-A" label="label-1">
          A
        </TabPane>
        <TabPane name="tab-B" label="label-2">
          B
        </TabPane>
        <TabPane name="tab-C" label="label-3">
          C
        </TabPane>
        <TabPane name="tab-D" label="label-4">
          D
        </TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    const panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    expect(navItemsWrapper[1].classes('is-active')).toBe(true)
    expect(panesWrapper[1].attributes('style')).toBeFalsy()

    await navItemsWrapper[3].trigger('click')

    expect(navItemsWrapper[1].classes('is-active')).toBe(true)
    expect(panesWrapper[1].attributes('style')).toBeFalsy()
  })

  test('keyboard event', async () => {
    const activeName = ref('second')
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value}>
        <TabPane label="label-1" name="first" disabled>
          A
        </TabPane>
        <TabPane label="label-2" name="second">
          B
        </TabPane>
        <TabPane label="label-3" name="third">
          C
        </TabPane>
        <TabPane label="label-4" name="fourth">
          D
        </TabPane>
      </Tabs>
    ))

    await nextTick()

    await wrapper
      .find('#tab-second')
      .trigger('keydown', { code: EVENT_CODE.right })
    expect(activeName.value).toEqual('third')

    await wrapper
      .find('#tab-third')
      .trigger('keydown', { code: EVENT_CODE.right })
    expect(activeName.value).toEqual('fourth')

    await wrapper
      .find('#tab-fourth')
      .trigger('keydown', { code: EVENT_CODE.right })
    expect(activeName.value).toEqual('second')

    await wrapper
      .find('#tab-second')
      .trigger('keydown', { code: EVENT_CODE.left })
    expect(activeName.value).toEqual('fourth')
  })

  test('resize', async () => {
    // TODO: jsdom not support `clientWidth`.
  })

  test('DOM update finished calculating navOffset', async () => {
    const tabs = Array.from({ length: 100 }, (_, i) => i.toString())
    const activeName = ref('0')
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value}>
        {tabs.map((item) => (
          <TabPane key={item} label={item} name={item} />
        ))}
      </Tabs>
    ))

    const tabsWrapper = wrapper.findComponent(Tabs)
    await nextTick()

    const mockOffsetLeft = vi
      .spyOn(
        wrapper.find('#tab-99').element as HTMLElement,
        'offsetLeft',
        'get'
      )
      .mockImplementation(() => 100)
    const mockComputedStyle = vi
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ paddingLeft: '0px' } as CSSStyleDeclaration)

    await wrapper.find('#tab-99').trigger('click')
    await nextTick()

    expect(tabsWrapper.find('.el-tabs__active-bar').attributes().style).toMatch(
      'translateX(100px)'
    )

    mockOffsetLeft.mockRestore()
    mockComputedStyle.mockRestore()
    wrapper.unmount()
  })

  test('value type', async () => {
    const activeName = ref<TabPaneName | undefined>(0)
    const handleClick = (tab: TabsPaneContext) => {
      activeName.value = tab.paneName
    }
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} onTabClick={handleClick}>
        <TabPane name={0} label="label-1">
          A
        </TabPane>
        <TabPane name={1} label="label-2">
          B
        </TabPane>
        <TabPane name={2} label="label-3" ref="pane-click">
          C
        </TabPane>
        <TabPane name={3} label="label-4">
          D
        </TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()

    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    ;[1, 0, 2, 0, 3, 0, 1].forEach((val) => {
      navItemsWrapper[val].trigger('click')
      expect(activeName.value).toEqual(val)
    })
  })

  test('both number and string for name', async () => {
    const activeName = ref<TabPaneName | undefined>(0)
    const handleClick = (tab: TabsPaneContext) => {
      activeName.value = tab.paneName
    }
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} onTabClick={handleClick}>
        <TabPane name={0} label="n-0">
          number-0
        </TabPane>
        <TabPane name={'0'} label="s-0">
          string-0
        </TabPane>
        <TabPane name={1} label="n-1">
          number-1
        </TabPane>
        <TabPane name={'1'} label="s-1">
          string-1
        </TabPane>
      </Tabs>
    ))

    const navWrapper = wrapper.findComponent(TabNav)
    await nextTick()

    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')
    expect(navItemsWrapper[0].classes('is-active')).toBe(true)
    expect(navItemsWrapper[1].classes('is-active')).toBe(false)

    await navItemsWrapper[1].trigger('click')
    expect(navItemsWrapper[0].classes('is-active')).toBe(false)
    expect(navItemsWrapper[1].classes('is-active')).toBe(true)

    await navItemsWrapper[2].trigger('click')
    expect(navItemsWrapper[0].classes('is-active')).toBe(false)
    expect(navItemsWrapper[1].classes('is-active')).toBe(false)
    expect(navItemsWrapper[2].classes('is-active')).toBe(true)
    expect(navItemsWrapper[3].classes('is-active')).toBe(false)
  })

  test('tab-pane nested', async () => {
    const wrapper = mount(() => (
      <Tabs>
        <Comp />
      </Tabs>
    ))

    const panesWrapper = wrapper.findAllComponents(TabPane)
    await nextTick()

    expect(panesWrapper.length).toBe(1)
  })

  test('set modelValue synchronously', async () => {
    const handleTabClick = vi.fn()

    const activeName = ref('tab1')
    const wrapper = mount(() => (
      <Tabs v-model={activeName.value} onTabClick={handleTabClick}>
        <TabPane name="tab1" label="tab1">
          Tab 1 content
        </TabPane>
        <TabPane name="tab2" label="tab2">
          Tab 2 content
        </TabPane>
      </Tabs>
    ))

    await nextTick()

    const navWrapper = wrapper.findComponent(TabNav)
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    navItemsWrapper[1].trigger('click')

    expect(activeName.value).toBe('tab2')
    expect(handleTabClick).toHaveBeenCalledTimes(1)
  })

  test('set modelValue asynchronously using beforeLeave', async () => {
    const handleTabClick = vi.fn()

    const activeName = ref('tab1')
    const beforeLeave = () => Promise.resolve(true)
    const wrapper = mount(() => (
      <Tabs
        v-model={activeName.value}
        onTabClick={handleTabClick}
        beforeLeave={beforeLeave}
      >
        <TabPane name="tab1" label="tab1">
          Tab 1 content
        </TabPane>
        <TabPane name="tab2" label="tab2">
          Tab 2 content
        </TabPane>
      </Tabs>
    ))

    await nextTick()

    const navWrapper = wrapper.findComponent(TabNav)
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    navItemsWrapper[1].trigger('click')

    expect(activeName.value).toBe('tab1')
    expect(handleTabClick).toHaveBeenCalledTimes(1)

    await flushPromises()
    expect(activeName.value).toBe('tab2')
  })

  test('event order: tabClick -> update:modelValue -> tabChange', async () => {
    const events: string[] = []
    const handleTabClick = vi.fn(() => {
      events.push('tabClick')
    })
    const handleUpdateModelValue = vi.fn(() => {
      events.push('update:modelValue')
    })
    const handleTabChange = vi.fn(() => {
      events.push('tabChange')
    })

    const activeName = ref('tab1')
    const wrapper = mount(() => (
      <Tabs
        v-model={activeName.value}
        onTabClick={handleTabClick}
        onUpdate:modelValue={handleUpdateModelValue}
        onTabChange={handleTabChange}
      >
        <TabPane name="tab1" label="tab1">
          Tab 1 content
        </TabPane>
        <TabPane name="tab2" label="tab2">
          Tab 2 content
        </TabPane>
      </Tabs>
    ))

    await nextTick()

    const navWrapper = wrapper.findComponent(TabNav)
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    // Click on the second tab
    await navItemsWrapper[1].trigger('click')

    // Verify all events have been called
    expect(handleTabClick).toHaveBeenCalledTimes(1)
    expect(handleUpdateModelValue).toHaveBeenCalledTimes(1)
    expect(handleTabChange).toHaveBeenCalledTimes(1)

    // Verify the event call order
    expect(events).toEqual(['tabClick', 'update:modelValue', 'tabChange'])
  })

  test('event order with beforeLeave: tabClick -> update:modelValue -> tabChange', async () => {
    const events: string[] = []
    const handleTabClick = vi.fn(() => {
      events.push('tabClick')
    })
    const handleUpdateModelValue = vi.fn(() => {
      events.push('update:modelValue')
    })
    const handleTabChange = vi.fn(() => {
      events.push('tabChange')
    })

    // Create a beforeLeave function that uses a timer
    const beforeLeave = () =>
      new Promise<void>((resolve) => setTimeout(resolve, 100))

    const activeName = ref('tab1')
    const wrapper = mount(() => (
      <Tabs
        v-model={activeName.value}
        onTabClick={handleTabClick}
        onUpdate:modelValue={handleUpdateModelValue}
        onTabChange={handleTabChange}
        beforeLeave={beforeLeave}
      >
        <TabPane name="tab1" label="tab1">
          Tab 1 content
        </TabPane>
        <TabPane name="tab2" label="tab2">
          Tab 2 content
        </TabPane>
      </Tabs>
    ))

    await nextTick()

    const navWrapper = wrapper.findComponent(TabNav)
    const navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    // Click on the second tab
    await navItemsWrapper[1].trigger('click')

    // Verify only tabClick is called immediately
    expect(handleTabClick).toHaveBeenCalledTimes(1)
    expect(handleUpdateModelValue).toHaveBeenCalledTimes(0)
    expect(handleTabChange).toHaveBeenCalledTimes(0)
    expect(events).toEqual(['tabClick'])

    // Verify the model value has not been updated yet (waiting for timer)
    expect(activeName.value).toBe('tab1')

    // Fast-forward time to trigger the setTimeout callback
    await beforeLeave()
    await flushPromises()

    // Verify all events have been called in the correct order
    expect(handleUpdateModelValue).toHaveBeenCalledTimes(1)
    expect(handleTabChange).toHaveBeenCalledTimes(1)
    expect(events).toEqual(['tabClick', 'update:modelValue', 'tabChange'])

    // Verify the model value has been updated
    expect(activeName.value).toBe('tab2')
  })

  test('tab order should update when v-for array is reordered', async () => {
    const itemList = ref([
      { key: 'a', value: 'A' },
      { key: 'b', value: 'B' },
      { key: 'c', value: 'C' },
      { key: 'd', value: 'D' },
    ])

    const wrapper = mount(() => (
      <Tabs>
        {itemList.value.map((item) => (
          <TabPane key={item.key} label={item.value}></TabPane>
        ))}
      </Tabs>
    ))

    await nextTick()

    const navWrapper = wrapper.findComponent(TabNav)
    let navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    // Check initial order
    expect(navItemsWrapper[0].text()).toContain('A')
    expect(navItemsWrapper[1].text()).toContain('B')
    expect(navItemsWrapper[2].text()).toContain('C')
    expect(navItemsWrapper[3].text()).toContain('D')

    // Reverse the array
    itemList.value.reverse()

    await nextTick()

    navItemsWrapper = navWrapper.findAll('.el-tabs__item')

    // Check that the order has updated
    expect(navItemsWrapper[0].text()).toContain('D')
    expect(navItemsWrapper[1].text()).toContain('C')
    expect(navItemsWrapper[2].text()).toContain('B')
    expect(navItemsWrapper[3].text()).toContain('A')
  })

  test('label slot references an element in array', async () => {
    const tabs = ref(['foo'])
    const Comp = () =>
      tabs.value.map((tab) => (
        <TabPane>
          {{
            label: () => tab,
          }}
        </TabPane>
      ))
    const wrapper = mount(() => [
      <Tabs>
        {tabs.value.map((tab) => (
          <TabPane>
            {{
              label: () => tab,
            }}
          </TabPane>
        ))}
      </Tabs>,
      <Tabs>{Comp}</Tabs>,
    ])

    tabs.value = await new Promise((resolve) => {
      setTimeout(() => {
        resolve(['bar'])
      })
    })
    await nextTick()
    wrapper
      .findAll('.el-tabs__item')
      .forEach((item) => expect(item.text()).toBe('bar'))
  })
})
