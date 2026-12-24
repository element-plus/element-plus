import { Suspense, defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFocusReason } from '../src/utils'

const Trap = defineComponent({
  setup() {
    useFocusReason()
    return () => h('div')
  },
})

const countCalls = (spy: ReturnType<typeof vi.spyOn>, type: string) =>
  spy.mock.calls.filter(([name]: [string]) => name === type).length

describe('useFocusReason', () => {
  let addSpy: ReturnType<typeof vi.spyOn>
  let removeSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    addSpy = vi.spyOn(document, 'addEventListener')
    removeSpy = vi.spyOn(document, 'removeEventListener')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('adds document listeners once for multiple traps', () => {
    const first = mount(Trap)
    const second = mount(Trap)

    expect(countCalls(addSpy, 'mousedown')).toBe(1)

    second.unmount()
    expect(countCalls(removeSpy, 'mousedown')).toBe(0)

    first.unmount()
    expect(countCalls(removeSpy, 'mousedown')).toBe(1)
  })

  it('adds document listeners again after the last trap was unmounted', () => {
    mount(Trap).unmount()
    expect(countCalls(removeSpy, 'mousedown')).toBe(1)

    const trap = mount(Trap)
    expect(countCalls(addSpy, 'mousedown')).toBe(2)

    trap.unmount()
    expect(countCalls(removeSpy, 'mousedown')).toBe(2)
  })

  it('keeps document listeners when a trap is unmounted before it was mounted', () => {
    const Pending = defineComponent({
      async setup() {
        useFocusReason()
        await new Promise(() => {})
        return () => h('div')
      },
    })

    const wrapper = mount(
      defineComponent({
        setup: () => () => h(Suspense, null, { default: () => h(Pending) }),
      })
    )

    wrapper.unmount()

    // setup ran but `onMounted` never did, so nothing should have been released
    expect(countCalls(removeSpy, 'mousedown')).toBe(0)

    const trap = mount(Trap)
    expect(countCalls(addSpy, 'mousedown')).toBe(1)

    trap.unmount()
    expect(countCalls(removeSpy, 'mousedown')).toBe(1)
  })
})
