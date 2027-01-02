import { Suspense, defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { useFocusReason } from '../src/utils'

const ReasonHost = defineComponent({
  setup() {
    const { focusReason } = useFocusReason()
    return { focusReason }
  },
  template: '<div />',
})

const readReason = async (
  wrapper: ReturnType<typeof mount>,
  event: 'mousedown' | 'keydown'
) => {
  document.dispatchEvent(new Event(event, { bubbles: true }))
  await nextTick()
  return wrapper.vm.focusReason
}

describe('useFocusReason', () => {
  const wrappers: Array<ReturnType<typeof mount>> = []

  const mountHost = () => {
    const wrapper = mount(ReasonHost, { attachTo: document.body })
    wrappers.push(wrapper)
    return wrapper
  }

  afterEach(() => {
    while (wrappers.length) wrappers.pop()?.unmount()
    document.body.innerHTML = ''
  })

  it('records pointer and keyboard focus while a trap is mounted', async () => {
    const wrapper = mountHost()
    await nextTick()

    expect(await readReason(wrapper, 'keydown')).toBe('keyboard')
    expect(await readReason(wrapper, 'mousedown')).toBe('pointer')
  })

  it('keeps one set of listeners while multiple traps are mounted', async () => {
    const first = mountHost()
    const second = mountHost()
    await nextTick()

    first.unmount()
    wrappers.splice(wrappers.indexOf(first), 1)

    expect(await readReason(second, 'keydown')).toBe('keyboard')
    expect(await readReason(second, 'mousedown')).toBe('pointer')
  })

  it('records pointer focus again after the last trap unmounts', async () => {
    const first = mountHost()
    await nextTick()
    first.unmount()
    wrappers.splice(wrappers.indexOf(first), 1)

    const second = mountHost()
    await nextTick()

    expect(await readReason(second, 'keydown')).toBe('keyboard')
    expect(await readReason(second, 'mousedown')).toBe('pointer')
  })

  it('still records pointer focus after a trap unmounts before it mounts', async () => {
    const primed = mountHost()
    await nextTick()
    expect(await readReason(primed, 'mousedown')).toBe('pointer')
    primed.unmount()
    wrappers.splice(wrappers.indexOf(primed), 1)

    const pending = mount(
      defineComponent({
        setup() {
          return () =>
            h(Suspense, null, {
              default: () =>
                h(
                  defineComponent({
                    async setup() {
                      useFocusReason()
                      await new Promise(() => {})
                      return () => h('div')
                    },
                  })
                ),
              fallback: () => h('div', 'loading'),
            })
        },
      }),
      { attachTo: document.body }
    )

    await nextTick()
    pending.unmount()

    const wrapper = mountHost()
    await nextTick()

    expect(await readReason(wrapper, 'keydown')).toBe('keyboard')
    expect(await readReason(wrapper, 'mousedown')).toBe('pointer')
  })
})
