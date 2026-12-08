import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import makeScroll from '@element-plus/test-utils/make-scroll'
import defineGetter from '@element-plus/test-utils/define-getter'
import Scrollbar from '../src/scrollbar.vue'
import Thumb from '../src/thumb.vue'

describe('ScrollBar', () => {
  test('vertical', async () => {
    const outerHeight = 204
    const innerHeight = 500
    const wrapper = mount(() => (
      <Scrollbar style={`height: ${outerHeight}px;`}>
        <div style={`height: ${innerHeight}px;`}></div>
      </Scrollbar>
    ))

    const scrollDom = wrapper.find('.el-scrollbar__wrap').element

    const offsetHeightRestore = defineGetter(
      scrollDom,
      'offsetHeight',
      outerHeight
    )
    const scrollHeightRestore = defineGetter(
      scrollDom,
      'scrollHeight',
      innerHeight
    )

    await makeScroll(scrollDom, 'scrollTop', 100)
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(50%); height: 80px;'
    )
    await makeScroll(scrollDom, 'scrollTop', 300)
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(150%); height: 80px;'
    )
    offsetHeightRestore()
    scrollHeightRestore()
  })

  test('horizontal', async () => {
    const outerWidth = 204
    const innerWidth = 500
    const wrapper = mount(() => (
      <Scrollbar style={`height: 100px; width: ${outerWidth}px;`}>
        <div style={`height: 100px; width: ${innerWidth}px;`}></div>
      </Scrollbar>
    ))

    const scrollDom = wrapper.find('.el-scrollbar__wrap').element

    const offsetWidthRestore = defineGetter(
      scrollDom,
      'offsetWidth',
      outerWidth
    )
    const scrollWidthRestore = defineGetter(
      scrollDom,
      'scrollWidth',
      innerWidth
    )

    await makeScroll(scrollDom, 'scrollLeft', 100)
    expect(wrapper.find('.is-horizontal div').attributes('style')).toContain(
      'transform: translateX(50%); width: 80px;'
    )
    await makeScroll(scrollDom, 'scrollLeft', 300)
    expect(wrapper.find('.is-horizontal div').attributes('style')).toContain(
      'transform: translateX(150%); width: 80px;'
    )
    offsetWidthRestore()
    scrollWidthRestore()
  })

  test('both vertical and horizontal', async () => {
    const outerHeight = 204
    const innerHeight = 500
    const outerWidth = 204
    const innerWidth = 500
    const wrapper = mount(() => (
      <Scrollbar style={`height: ${outerHeight}px; width: ${outerWidth}px;`}>
        <div style={`height: ${innerHeight}px; width: ${innerWidth}px;`}></div>
      </Scrollbar>
    ))

    const scrollDom = wrapper.find('.el-scrollbar__wrap').element

    const offsetHeightRestore = defineGetter(
      scrollDom,
      'offsetHeight',
      outerHeight
    )
    const scrollHeightRestore = defineGetter(
      scrollDom,
      'scrollHeight',
      innerHeight
    )
    const offsetWidthRestore = defineGetter(
      scrollDom,
      'offsetWidth',
      outerWidth
    )
    const scrollWidthRestore = defineGetter(
      scrollDom,
      'scrollWidth',
      innerWidth
    )

    await makeScroll(scrollDom, 'scrollTop', 100)
    await makeScroll(scrollDom, 'scrollLeft', 100)
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(50%); height: 80px;'
    )
    expect(wrapper.find('.is-horizontal div').attributes('style')).toContain(
      'transform: translateX(50%); width: 80px;'
    )
    await makeScroll(scrollDom, 'scrollTop', 300)
    await makeScroll(scrollDom, 'scrollLeft', 300)
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(150%); height: 80px;'
    )
    expect(wrapper.find('.is-horizontal div').attributes('style')).toContain(
      'transform: translateX(150%); width: 80px;'
    )

    offsetHeightRestore()
    scrollHeightRestore()
    offsetWidthRestore()
    scrollWidthRestore()
  })

  test('should render height props', async () => {
    const outerHeight = 204
    const innerHeight = 500
    const wrapper = mount(() => (
      <Scrollbar height={`${outerHeight}px`}>
        <div style={`height: ${innerHeight}px;`}></div>
      </Scrollbar>
    ))

    expect(wrapper.find('.el-scrollbar__wrap').attributes('style')).toContain(
      'height: 204px;'
    )
  })

  test('should render max-height props', async () => {
    const outerHeight = 204
    const innerHeight = 100
    const wrapper = mount(() => (
      <Scrollbar max-height={`${outerHeight}px`}>
        <div style={`height: ${innerHeight}px;`}></div>
      </Scrollbar>
    ))

    expect(wrapper.find('.el-scrollbar__wrap').attributes('style')).toContain(
      'max-height: 204px;'
    )
  })

  test('should render always props', async () => {
    const outerHeight = 204
    const innerHeight = 500
    const wrapper = mount(() => (
      <Scrollbar height={`${outerHeight}px`} always>
        <div style={`height: ${innerHeight}px;`}></div>
      </Scrollbar>
    ))

    expect(wrapper.find('.el-scrollbar__bar').attributes('style')).toBeFalsy()
  })

  test('set scrollTop & scrollLeft', async () => {
    const outerHeight = 204
    const innerHeight = 500
    const outerWidth = 204
    const innerWidth = 500
    const wrapper = mount({
      setup() {
        return () => (
          <Scrollbar
            ref="scrollbar"
            style={`height: ${outerHeight}px; width: ${outerWidth}px;`}
            always
          >
            <div
              style={`height: ${innerHeight}px; width: ${innerWidth}px;`}
            ></div>
          </Scrollbar>
        )
      },
    })

    const scrollbar = wrapper.findComponent({ ref: 'scrollbar' }).vm
    const scrollWrap = wrapper.find('.el-scrollbar__wrap')
    const scrollDom = scrollWrap.element

    const offsetHeightRestore = defineGetter(
      scrollDom,
      'offsetHeight',
      outerHeight
    )
    const scrollHeightRestore = defineGetter(
      scrollDom,
      'scrollHeight',
      innerHeight
    )
    const offsetWidthRestore = defineGetter(
      scrollDom,
      'offsetWidth',
      outerWidth
    )
    const scrollWidthRestore = defineGetter(
      scrollDom,
      'scrollWidth',
      innerWidth
    )

    scrollbar.setScrollTop(100)
    await nextTick()
    scrollWrap.trigger('scroll')
    await nextTick()
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(50%); height: 80px;'
    )

    scrollbar.setScrollLeft(100)
    await nextTick()
    scrollWrap.trigger('scroll')
    await nextTick()
    expect(wrapper.find('.is-horizontal div').attributes('style')).toContain(
      'transform: translateX(50%); width: 80px;'
    )

    offsetHeightRestore()
    scrollHeightRestore()
    offsetWidthRestore()
    scrollWidthRestore()
  })

  test('should render min-size props', async () => {
    const outerHeight = 204
    const innerHeight = 10000
    const wrapper = mount(() => (
      <Scrollbar style={`height: ${outerHeight}px;`}>
        <div style={`height: ${innerHeight}px;`}></div>
      </Scrollbar>
    ))

    const scrollDom = wrapper.find('.el-scrollbar__wrap').element

    const offsetHeightRestore = defineGetter(
      scrollDom,
      'offsetHeight',
      outerHeight
    )
    const scrollHeightRestore = defineGetter(
      scrollDom,
      'scrollHeight',
      innerHeight
    )

    await makeScroll(scrollDom, 'scrollTop', 0)
    expect(wrapper.find('.is-vertical div').attributes('style')).toContain(
      'transform: translateY(0%); height: 20px;'
    )
    offsetHeightRestore()
    scrollHeightRestore()
  })

  test('should render tag props', async () => {
    const wrapper = mount(() => (
      <Scrollbar tag="ul">
        {[1, 2, 3].map((item) => (
          <li>{item}</li>
        ))}
      </Scrollbar>
    ))

    expect(
      wrapper.find('.el-scrollbar__view').element instanceof HTMLUListElement
    ).toBeTruthy()
  })

  test('should render wrap-style props', async () => {
    const wrapStyle = 'background: red;'
    const wrapper = mount(() => <Scrollbar wrap-style={wrapStyle} />)

    expect(wrapper.find('.el-scrollbar__wrap').attributes('style')).toContain(
      wrapStyle
    )
  })

  test('should render wrap-class props', async () => {
    const wrapClass = 'test-wrap-class'
    const wrapper = mount(() => <Scrollbar wrap-class={wrapClass} />)

    expect(wrapper.find('.el-scrollbar__wrap').classes()).toContain(wrapClass)
  })

  test('should render view-style props', async () => {
    const viewStyle = 'display: inline-block;'
    const wrapper = mount(() => <Scrollbar view-style={viewStyle} />)

    expect(wrapper.find('.el-scrollbar__view').attributes('style')).toContain(
      viewStyle
    )
  })

  test('should render view-class props', async () => {
    const viewClass = 'test-view-class'
    const wrapper = mount(() => <Scrollbar view-class={viewClass} />)

    expect(wrapper.find('.el-scrollbar__view').classes()).toContain(viewClass)
  })

  test('should not bubble up click event on click scrollbar', async () => {
    const parentClick = vi.fn()
    const wrapper = mount(() => (
      <div onClick={parentClick}>
        <Scrollbar style={{ width: '100px' }}>
          ILoveRemILoveRemILoveRem
        </Scrollbar>
      </div>
    ))
    const scrollbar = wrapper.findComponent(Thumb)
    await scrollbar.trigger('click')
    expect(parentClick).toHaveBeenCalledTimes(0)
  })

  test('should emit end-reached event foreach direction', async () => {
    const endReached = vi.fn()
    const outerHeight = 204
    const innerHeight = 500
    const outerWidth = 204
    const innerWidth = 500
    const wrapper = mount(() => (
      <Scrollbar
        style={`height: ${outerHeight}px; width: ${outerWidth}px;`}
        onEnd-reached={endReached}
      >
        <div style={`height: ${innerHeight}px; width: ${innerWidth}px;`}></div>
      </Scrollbar>
    ))

    const scrollDom = wrapper.find('.el-scrollbar__wrap').element

    const offsetHeightRestore = defineGetter(
      scrollDom,
      'offsetHeight',
      outerHeight
    )
    const scrollHeightRestore = defineGetter(
      scrollDom,
      'scrollHeight',
      innerHeight
    )
    const offsetWidthRestore = defineGetter(
      scrollDom,
      'offsetWidth',
      outerWidth
    )
    const scrollWidthRestore = defineGetter(
      scrollDom,
      'scrollWidth',
      innerWidth
    )

    await makeScroll(scrollDom, 'scrollTop', innerHeight)
    expect(endReached).toHaveBeenCalledWith('bottom')
    endReached.mockReset()
    await makeScroll(scrollDom, 'scrollTop', 0)
    expect(endReached).toHaveBeenCalledWith('top')
    endReached.mockReset()
    await makeScroll(scrollDom, 'scrollLeft', innerWidth)
    expect(endReached).toHaveBeenCalledWith('right')
    endReached.mockReset()
    await makeScroll(scrollDom, 'scrollLeft', 0)
    expect(endReached).toHaveBeenCalledWith('left')
    endReached.mockReset()
    await makeScroll(scrollDom, 'scrollLeft', innerWidth / 2)
    expect(endReached).not.toHaveBeenCalled()
    endReached.mockReset()
    await makeScroll(scrollDom, 'scrollTop', innerHeight / 2)
    expect(endReached).not.toHaveBeenCalled()

    offsetHeightRestore()
    scrollHeightRestore()
    offsetWidthRestore()
    scrollWidthRestore()
  })

  describe.each(['ltr', 'rtl'] as const)('horizontal drag in %s', (dir) => {
    const isRtl = dir === 'rtl'
    // bar: 0px-200px, thumb: 80px, content: 500px, so the thumb moves
    // 120px for 300px of scroll
    const mountHorizontal = () => {
      // jsdom does not inherit `direction`; set it on the wrap, where thumb.vue reads it
      const wrapper = mount(
        () => (
          <Scrollbar
            style="height: 100px; width: 204px;"
            wrapStyle={`direction: ${dir};`}
            always
          >
            <div style="height: 100px; width: 500px;"></div>
          </Scrollbar>
        ),
        { attachTo: document.body }
      )
      const wrap = wrapper.find('.el-scrollbar__wrap').element as HTMLElement
      const bar = wrapper.find('.el-scrollbar__bar.is-horizontal')
        .element as HTMLElement
      const thumb = bar.firstElementChild as HTMLElement
      const scrollLeft = vi.fn()
      Object.defineProperty(wrap, 'scrollLeft', {
        configurable: true,
        get: () => 0,
        set: scrollLeft,
      })
      const rect = (left: number, width: number) =>
        ({
          left,
          right: left + width,
          top: 0,
          bottom: 6,
          width,
          height: 6,
          x: left,
          y: 0,
        }) as DOMRect
      const restores = [
        defineGetter(wrap, 'offsetWidth', 204),
        defineGetter(wrap, 'scrollWidth', 500),
        defineGetter(bar, 'offsetWidth', 200),
        defineGetter(thumb, 'offsetWidth', 80),
      ]
      bar.getBoundingClientRect = () => rect(0, 200)
      // at scrollLeft 0 the thumb sits at the start edge
      thumb.getBoundingClientRect = () => rect(isRtl ? 120 : 0, 80)
      return {
        wrapper,
        bar,
        thumb,
        scrollLeft,
        restore: () => {
          restores.forEach((restore) => restore())
          wrapper.unmount()
        },
      }
    }

    test('dragging the thumb scrolls toward the end', async () => {
      const { thumb, scrollLeft, restore } = mountHorizontal()
      await nextTick()
      // grab the middle of the thumb, then move it 100px toward the end
      const start = isRtl ? 160 : 40
      thumb.dispatchEvent(
        new MouseEvent('mousedown', { clientX: start, bubbles: true })
      )
      document.dispatchEvent(
        new MouseEvent('mousemove', {
          clientX: isRtl ? start - 100 : start + 100,
        })
      )
      document.dispatchEvent(new MouseEvent('mouseup'))
      expect(scrollLeft).toHaveBeenLastCalledWith(isRtl ? -250 : 250)
      restore()
    })

    test('clicking the track scrolls toward the clicked point', async () => {
      const { bar, scrollLeft, restore } = mountHorizontal()
      await nextTick()
      bar.dispatchEvent(
        new MouseEvent('mousedown', {
          clientX: isRtl ? 20 : 180,
          bubbles: true,
        })
      )
      expect(scrollLeft).toHaveBeenLastCalledWith(isRtl ? -350 : 350)
      restore()
    })
  })
})
