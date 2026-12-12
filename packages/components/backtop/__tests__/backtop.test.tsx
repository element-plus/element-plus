import { defineComponent, nextTick, onErrorCaptured, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import { CaretTop } from '@element-plus/icons-vue'
import Backtop from '../src/backtop.vue'

import type { VNode } from 'vue'

const _mount = (render: () => VNode) =>
  mount(render, { attachTo: document.body })

describe('Backtop.vue', () => {
  test('render', async () => {
    const wrapper = _mount(() => (
      <div class="target" style="height: 100px; overflow: auto">
        <div style="height: 10000px; width: 100%">
          <Backtop
            target=".target"
            visibilityHeight={2000}
            right={100}
            bottom={200}
          />
        </div>
      </div>
    ))
    await nextTick()

    expect(wrapper.find('.el-backtop').exists()).toBe(false)
    wrapper.element.scrollTop = 2000
    await wrapper.trigger('scroll')
    expect(wrapper.find('.el-backtop').exists()).toBe(true)

    expect(wrapper.find('.el-backtop').attributes('style')).toBe(
      'right: 100px; bottom: 200px;'
    )
    expect(wrapper.findComponent(CaretTop).exists()).toBe(true)

    await wrapper.trigger('click')
    expect(wrapper.emitted()).toBeDefined()
  })
  test('render when target is an HTMLElement', async () => {
    const target = document.createElement('div')
    target.style.height = '100px'
    target.style.overflow = 'auto'
    target.innerHTML = '<div style="height: 10000px; width: 100%"></div>'
    document.body.append(target)

    const wrapper = _mount(() => (
      <Backtop target={target} visibilityHeight={2000} />
    ))
    await nextTick()

    expect(wrapper.find('.el-backtop').exists()).toBe(false)
    target.scrollTop = 2000
    target.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.el-backtop').exists()).toBe(true)

    target.remove()
  })
  test('render when target is a template ref', async () => {
    const Comp = defineComponent({
      setup() {
        const target = ref<HTMLElement>()
        return () => (
          <div>
            <div
              ref={target}
              class="target-ref"
              style="height: 100px; overflow: auto"
            >
              <div style="height: 10000px; width: 100%"></div>
            </div>
            <Backtop target={target.value} visibilityHeight={2000} />
          </div>
        )
      },
    })

    const wrapper = _mount(() => <Comp />)
    await nextTick()

    expect(wrapper.find('.el-backtop').exists()).toBe(false)
    const target = wrapper.element.querySelector('.target-ref') as HTMLElement
    target.scrollTop = 2000
    target.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.el-backtop').exists()).toBe(true)
  })
  test('keeps the previous target when the new one does not exist', async () => {
    const target = ref('.target-keep')
    const errors: unknown[] = []
    const Boundary = defineComponent({
      setup(_, { slots }) {
        onErrorCaptured((err) => {
          errors.push(err)
          return false
        })
        return () => slots.default?.()
      },
    })
    const Comp = defineComponent({
      setup() {
        return () => (
          <div>
            <div class="target-keep" style="height: 100px; overflow: auto">
              <div style="height: 10000px; width: 100%"></div>
            </div>
            <Backtop target={target.value} visibilityHeight={2000} />
          </div>
        )
      },
    })

    const wrapper = _mount(() => (
      <Boundary>
        <Comp />
      </Boundary>
    ))
    await nextTick()

    const el = wrapper.element.querySelector('.target-keep') as HTMLElement
    el.scrollTop = 2000
    el.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.find('.el-backtop').exists()).toBe(true)

    const scrollTo = vi.fn()
    el.scrollTo = scrollTo

    target.value = '#not-exist'
    await nextTick()
    expect(errors.length).toBe(1)

    await wrapper.find('.el-backtop').trigger('click')
    expect(scrollTo).toHaveBeenCalled()
  })
  test('render when visibilityHeight is zero', async () => {
    const wrapper = _mount(() => (
      <Backtop visibilityHeight={0} right={100} bottom={200} />
    ))
    await nextTick()

    expect(wrapper.find('.el-backtop').exists()).toBe(true)
  })
})
