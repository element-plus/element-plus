import { h, nextTick, reactive } from 'vue'
import { mount } from '@vue/test-utils'
import { renderToString } from '@vue/server-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ElMasonry } from '../index'

import type { VueWrapper } from '@vue/test-utils'

interface Item {
  id: number
  height: number
}

const observers: ResizeObserverMock[] = []
const mediaQueries: MediaQueryList[] = []
let viewportWidth = 1024
let wrapper: VueWrapper | undefined

class ResizeObserverMock {
  targets = new Set<Element>()
  constructor(public callback: ResizeObserverCallback) {
    observers.push(this)
  }
  observe = vi.fn((target: Element) => this.targets.add(target))
  unobserve = vi.fn((target: Element) => this.targets.delete(target))
  disconnect = vi.fn(() => this.targets.clear())
}

const getHeight = (element: Element) =>
  Number.parseFloat((element.firstElementChild as HTMLElement)?.style.height) ||
  0

type BorderBoxShape = 'array' | 'object' | 'missing' | 'empty'

const resize = (
  target: Element,
  shape: BorderBoxShape = 'array',
  borderHeight = getHeight(target),
  width = 200
) => {
  const boxSize = { inlineSize: width, blockSize: borderHeight }
  for (const observer of observers) {
    if (!observer.targets.has(target)) continue
    observer.callback(
      [
        {
          target,
          contentRect: { width, height: getHeight(target) },
          borderBoxSize:
            shape === 'object'
              ? boxSize
              : shape === 'missing'
                ? undefined
                : shape === 'empty'
                  ? []
                  : [boxSize],
        } as unknown as ResizeObserverEntry,
      ],
      observer as unknown as ResizeObserver
    )
  }
}

const settle = async (shape: BorderBoxShape = 'array') => {
  await nextTick()
  // Deliver resize notifications after Vue has updated the DOM.
  if (wrapper) {
    wrapper
      .findAll('.el-masonry__item')
      .forEach(({ element }) => resize(element, shape))
  }
  await nextTick()
  vi.advanceTimersByTime(16)
  await nextTick()
}

const mountMasonry = (items: Item[], props = {}) => {
  wrapper = mount(ElMasonry<Item>, {
    props: { items, itemKey: 'id', columns: 3, gutter: 10, ...props },
    slots: {
      default: ({ item, index }: { item: Item; index: number }) =>
        h(
          'div',
          { style: { height: `${item.height}px` } },
          `${item.id}:${index}`
        ),
    },
  })
  return wrapper
}

const expectColumns = (columns: number, gap: number) => {
  const { style } = wrapper!.get<HTMLElement>('.el-masonry__content').element
  expect(style.getPropertyValue('--el-masonry-columns')).toBe(String(columns))
  expect(style.getPropertyValue('--el-masonry-column-gap')).toBe(`${gap}px`)
}

const positions = () =>
  wrapper!
    .findAll<HTMLElement>('.el-masonry__item')
    .map(({ element: { style } }) => [
      Number.parseInt(style.getPropertyValue('--el-masonry-column-index'), 10),
      style.top,
    ])

const setViewportWidth = (width: number) => {
  viewportWidth = width
  for (const query of mediaQueries) {
    query.dispatchEvent(
      Object.assign(new Event('change'), { matches: query.matches })
    )
  }
}

describe('Masonry', () => {
  beforeEach(() => {
    viewportWidth = 1024
    observers.length = 0
    mediaQueries.length = 0
    vi.useFakeTimers()
    vi.stubGlobal(
      'matchMedia',
      vi.fn((media: string) => {
        const query = Object.defineProperties(new EventTarget(), {
          media: { value: media },
          matches: {
            get: () => {
              const min = media.match(/min-width:\s*([\d.]+)px/)
              const max = media.match(/max-width:\s*([\d.]+)px/)
              return (
                (!min || viewportWidth >= Number(min[1])) &&
                (!max || viewportWidth <= Number(max[1]))
              )
            },
          },
        }) as MediaQueryList
        mediaQueries.push(query)
        return query
      })
    )
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      setTimeout(() => callback(0), 16)
    )
    vi.stubGlobal('cancelAnimationFrame', clearTimeout)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return Math.round(getHeight(this))
      }
    )
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement) {
        return { height: getHeight(this) } as DOMRect
      }
    )
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('renders arbitrary content and places items in the shortest column', async () => {
    const instance = mountMasonry(
      [100, 200, 50, 150, 80].map((height, id) => ({ id, height }))
    )
    await settle()

    expect(
      instance.findAll('.el-masonry__item').map((item) => item.text())
    ).toEqual(['0:0', '1:1', '2:2', '3:3', '4:4'])
    expectColumns(3, 10)
    expect(positions()).toEqual([
      [0, '0px'],
      [1, '0px'],
      [2, '0px'],
      [2, '60px'],
      [0, '110px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('210px')
  })

  it('only observes items and skips layout for width-only changes', async () => {
    const instance = mountMasonry(
      [100, 150, 50].map((height, id) => ({ id, height })),
      { columns: 2 }
    )
    await settle()
    const content = instance.get('.el-masonry__content').element
    const first = instance.get('.el-masonry__item').element
    expect(observers.some(({ targets }) => targets.has(content))).toBe(false)
    expect(positions()[2]).toEqual([0, '110px'])

    resize(first, 'array', 100, 120)
    expect(vi.getTimerCount()).toBe(0)

    // Content wrapping at the new width changes the shortest column.
    resize(first, 'array', 180, 120)
    vi.advanceTimersByTime(16)
    await nextTick()
    expect(positions()[2]).toEqual([1, '160px'])
  })

  it('uses separate horizontal and vertical gutters', async () => {
    const instance = mountMasonry(
      [100, 200, 50, 150, 80].map((height, id) => ({ id, height })),
      { gutter: [10, 20] }
    )
    await settle()

    expectColumns(3, 10)
    expect(positions()).toEqual([
      [0, '0px'],
      [1, '0px'],
      [2, '0px'],
      [2, '70px'],
      [0, '120px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('220px')
  })

  it.each([
    [0, 20, '120px', '220px'],
    [20, 0, '100px', '200px'],
    [0, 0, '100px', '200px'],
  ] as const)(
    'supports zero spacing with gutter [%i, %i]',
    async (x, y, top, height) => {
      const instance = mountMasonry(
        [100, 100, 100].map((height, id) => ({ id, height })),
        { columns: 2, gutter: [x, y] }
      )
      await settle()

      expectColumns(2, x)
      expect(positions()).toEqual([
        [0, '0px'],
        [1, '0px'],
        [0, top],
      ])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe(height)
    }
  )

  it.each(['direct', 'responsive'])(
    'reflows when a %s gutter tuple is mutated in place',
    async (type) => {
      const gutter = reactive<[number, number]>([10, 20])
      const instance = mountMasonry(
        [100, 100, 100].map((height, id) => ({ id, height })),
        { columns: 2, gutter: type === 'direct' ? gutter : { md: gutter } }
      )
      await settle()

      // No resize notifications: only the spacing changes.
      gutter[1] = 30
      await nextTick()
      vi.advanceTimersByTime(16)
      await nextTick()

      expectColumns(2, 10)
      expect(positions()[2]).toEqual([0, '130px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('230px')

      gutter[0] = 20
      await nextTick()

      expect(vi.getTimerCount()).toBe(0)
      expectColumns(2, 20)
      expect(positions()).toEqual([
        [0, '0px'],
        [1, '0px'],
        [0, '130px'],
      ])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('230px')
    }
  )

  it('resolves responsive gutter tuples and switches between gutter formats', async () => {
    viewportWidth = 767
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns: 2, gutter: { md: [10, 20] } }
    )
    await settle()
    expectColumns(2, 0)
    expect(positions()[2]).toEqual([0, '100px'])

    setViewportWidth(992)
    await settle()
    expectColumns(2, 10)
    expect(positions()[1]).toEqual([1, '0px'])
    expect(positions()[2]).toEqual([0, '120px'])

    await instance.setProps({ gutter: { xs: [20, 30], lg: 0 } })
    await settle()
    expectColumns(2, 20)
    expect(positions()[1]).toEqual([1, '0px'])
    expect(positions()[2]).toEqual([0, '130px'])

    setViewportWidth(1200)
    await settle()
    expectColumns(2, 0)
    expect(positions()[2]).toEqual([0, '100px'])

    await instance.setProps({ gutter: [10, 0] })
    await settle()
    expectColumns(2, 10)
    expect(positions()[2]).toEqual([0, '100px'])

    await instance.setProps({ gutter: 10 })
    await settle()
    expectColumns(2, 10)
    expect(positions()[2]).toEqual([0, '110px'])
  })

  it('supports tuple gutters with an empty list and one column', async () => {
    const instance = mountMasonry([], { columns: 1, gutter: [40, 20] })
    await settle()
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('0px')

    await instance.setProps({
      items: [
        { id: 0, height: 100 },
        { id: 1, height: 50 },
      ],
    })
    await settle()
    expectColumns(1, 40)
    expect(positions()).toEqual([
      [0, '0px'],
      [0, '120px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('170px')
  })

  it('keeps column sizing on the content and preserves outer box styles', async () => {
    const instance = mountMasonry(
      [100, 200, 50, 150].map((height, id) => ({ id, height })),
      {
        style: {
          boxSizing: 'border-box',
          padding: '20px',
          border: '5px solid',
        },
      }
    )
    await settle()

    const outer = instance.element as HTMLElement
    expect(outer.style.height).toBe('')
    expect(outer.style.padding).toBe('20px')
    expect(outer.style.border).toBe('5px solid')
    expectColumns(3, 10)
    expect(
      wrapper!.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('210px')

    await instance.setProps({
      style: {
        boxSizing: 'border-box',
        height: '400px',
        padding: '30px',
        border: '5px solid',
        overflow: 'auto',
      },
    })
    await settle()

    expect(outer.style.height).toBe('400px')
    expect(outer.style.padding).toBe('30px')
    expect(outer.style.overflow).toBe('auto')
    expect(
      wrapper!.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('210px')
    expectColumns(3, 10)
  })

  it.each([
    [767, 1, 0, '100px', '600px'],
    [768, 2, 10, '110px', '320px'],
    [991, 2, 10, '110px', '320px'],
    [992, 3, 20, '120px', '220px'],
    [1199, 3, 20, '120px', '220px'],
    [1200, 4, 30, '130px', '230px'],
    [1919, 4, 30, '130px', '230px'],
    [1920, 5, 40, '140px', '240px'],
  ] as const)(
    'uses Element Plus viewport breakpoints at %ipx',
    async (viewport, columns, gap, top, height) => {
      viewportWidth = viewport
      const instance = mountMasonry(
        Array.from({ length: 6 }, (_, id) => ({ id, height: 100 })),
        {
          columns: { xs: 1, sm: 2, md: 3, lg: 4, xl: 5 },
          gutter: { xs: 0, sm: 10, md: 20, lg: 30, xl: 40 },
        }
      )
      await settle()

      expectColumns(columns, gap)
      expect(positions()[columns - 1]).toEqual([columns - 1, '0px'])
      expect(positions()[columns]).toEqual([0, top])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe(height)
    }
  )

  it('reflows on viewport changes with sparse breakpoint configurations', async () => {
    viewportWidth = 1200
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns: { md: 2 }, gutter: { sm: 20 } }
    )
    await settle()
    expectColumns(2, 20)
    expect(positions()).toEqual([
      [0, '0px'],
      [1, '0px'],
      [0, '120px'],
    ])

    setViewportWidth(767)
    await settle()
    expectColumns(1, 0)
    expect(positions()).toEqual([
      [0, '0px'],
      [0, '100px'],
      [0, '200px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('300px')

    setViewportWidth(1920)
    await settle()
    expectColumns(2, 20)
    expect(positions()[2]).toEqual([0, '120px'])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('220px')
  })

  it('keeps xs columns and gutter as fallbacks across viewport changes', async () => {
    viewportWidth = 767
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns: { xs: 2 }, gutter: { xs: 20 } }
    )
    await settle()
    for (const viewport of [767, 768, 769, 1024, 1920, 767]) {
      setViewportWidth(viewport)
      await settle()
      expectColumns(2, 20)
      expect(positions()[1]).toEqual([1, '0px'])
      expect(positions()[2]).toEqual([0, '120px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('220px')
    }
  })

  it('lets a larger breakpoint override the xs gutter with zero', async () => {
    viewportWidth = 768
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns: 2, gutter: { xs: 20, md: 0 } }
    )
    await settle()
    expectColumns(2, 20)
    expect(positions()[2]).toEqual([0, '120px'])

    setViewportWidth(992)
    await settle()
    expectColumns(2, 0)
    expect(positions()[2]).toEqual([0, '100px'])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('200px')
  })

  it('uses defaults for empty responsive objects and omitted props', async () => {
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns: {}, gutter: {} }
    )
    await settle()
    expectColumns(1, 0)
    expect(positions()[2]).toEqual([0, '200px'])

    await instance.setProps({ columns: undefined, gutter: undefined })
    await settle()
    expectColumns(3, 0)
    expect(positions()[2]).toEqual([2, '0px'])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('100px')
  })

  it('reacts to breakpoint value changes and switching to numeric props', async () => {
    const columns = reactive({ sm: 2, md: 3 })
    const gutter = reactive({ sm: 10, md: 20 })
    const instance = mountMasonry(
      [100, 100, 100].map((height, id) => ({ id, height })),
      { columns, gutter }
    )
    await settle()
    expectColumns(3, 20)
    expect(positions()[2]).toEqual([2, '0px'])

    columns.md = 2
    gutter.md = 0
    await settle()
    expectColumns(2, 0)
    expect(positions()[2]).toEqual([0, '100px'])

    await instance.setProps({ columns: 1, gutter: 5 })
    await settle()
    expectColumns(1, 5)
    expect(positions()[2]).toEqual([0, '210px'])

    setViewportWidth(767)
    await settle()
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('310px')
  })

  it.each([0.5, 2])(
    'keeps layout coordinates unchanged at scale %s',
    async (scale) => {
      vi.spyOn(
        HTMLElement.prototype,
        'getBoundingClientRect'
      ).mockImplementation(function (this: HTMLElement) {
        return { height: getHeight(this) * scale } as DOMRect
      })
      const instance = mountMasonry(
        [100, 200, 50, 150, 80].map((height, id) => ({ id, height }))
      )
      await settle()

      expect(positions()[3]).toEqual([2, '60px'])
      expect(positions()[4]).toEqual([0, '110px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('210px')
    }
  )

  it.each(['array', 'object', 'missing', 'empty'] as const)(
    'preserves fractional heights with %s borderBoxSize',
    async (shape) => {
      vi.spyOn(
        HTMLElement.prototype,
        'getBoundingClientRect'
      ).mockImplementation(function (this: HTMLElement) {
        return { height: getHeight(this) * 0.5 } as DOMRect
      })
      const items = reactive(
        [10.25, 10.25, 10.25].map((height, id) => ({ id, height }))
      )
      const instance = mountMasonry(items, { columns: 1, gutter: 0 })
      await settle(shape)

      expect(positions()).toEqual([
        [0, '0px'],
        [0, '10.25px'],
        [0, '20.5px'],
      ])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('30.75px')

      items[0].height = 20.75
      await settle(shape)
      expect(positions()[1]).toEqual([0, '20.75px'])
      expect(positions()[2]).toEqual([0, '31px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('41.25px')
    }
  )

  it.each(['array', 'object', 'missing', 'empty'] as const)(
    'includes fractional padding and borders with %s borderBoxSize',
    async (shape) => {
      const instance = mountMasonry(
        [10.25, 10.25].map((height, id) => ({ id, height })),
        { columns: 1, gutter: 3.5 }
      )
      await settle()
      const elements = instance.findAll<HTMLElement>('.el-masonry__item')
      for (const { element } of elements) {
        Object.assign(element.style, {
          paddingTop: '1.25px',
          paddingBottom: '2.5px',
          borderTop: '0.5px solid',
          borderBottom: '0.75px solid',
        })
        resize(element, shape, 15.25)
      }
      vi.advanceTimersByTime(16)
      await nextTick()

      expect(positions()[1]).toEqual([0, '18.75px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('34px')

      elements[0].element.style.paddingBottom = '4.75px'
      resize(elements[0].element, shape, 17.5)
      vi.advanceTimersByTime(16)
      await nextTick()

      expect(positions()[1]).toEqual([0, '21px'])
      expect(
        instance.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('36.25px')
    }
  )

  it('uses layout heights before the first resize notification', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement) {
        return { height: getHeight(this) * 0.5 } as DOMRect
      }
    )
    const instance = mountMasonry(
      [100, 200, 50, 150].map((height, id) => ({ id, height }))
    )
    await nextTick()
    vi.advanceTimersByTime(16)
    await nextTick()

    expect(
      instance.findAll<HTMLElement>('.el-masonry__item')[3].element.style.top
    ).toBe('60px')
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('210px')
  })

  it('recalculates when columns or gutter change', async () => {
    const instance = mountMasonry(
      [100, 200, 50].map((height, id) => ({ id, height }))
    )
    await settle()
    await instance.setProps({ columns: 2, gutter: 20 })
    await settle()

    expectColumns(2, 20)
    expect(positions()).toEqual([
      [0, '0px'],
      [1, '0px'],
      [0, '120px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('200px')
  })

  it('reflows when existing content changes height', async () => {
    const items = reactive(
      [100, 200, 50, 150].map((height, id) => ({ id, height }))
    )
    const instance = mountMasonry(items)
    await settle()
    items[2].height = 300
    await nextTick()
    resize(instance.findAll('.el-masonry__item')[2].element)
    await settle()

    expect(positions()[3]).toEqual([0, '110px'])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('300px')
  })

  it('handles in-place insertion, deletion and reordering with stable keys', async () => {
    const items = reactive([
      { id: 0, height: 100 },
      { id: 1, height: 200 },
    ])
    const instance = mountMasonry(items)
    await settle()
    const first = instance.findAll('.el-masonry__item')[0].element
    items.push({ id: 2, height: 50 })
    await settle()
    expect(positions()).toHaveLength(3)

    items.reverse()
    await settle()
    expect(instance.findAll('.el-masonry__item')[2].element).toBe(first)
    expect(
      instance.findAll('.el-masonry__item').map((item) => item.text())
    ).toEqual(['2:0', '1:1', '0:2'])

    items.splice(1, 1)
    await settle()
    expect(positions()).toHaveLength(2)
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('100px')
  })

  it('uses index keys for primitive items when item-key is omitted', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const items = reactive([100, 100, 50])
    wrapper = mount(ElMasonry<number>, {
      props: { items, columns: 2, gutter: 10 },
      slots: {
        default: ({ item, index }: { item: number; index: number }) =>
          h('div', { style: { height: `${item}px` } }, `${item}:${index}`),
      },
    })
    await settle()
    const first = wrapper.find('.el-masonry__item').element
    expect(positions()[2]).toEqual([0, '110px'])

    items.reverse()
    await settle()
    expect(wrapper.find('.el-masonry__item').element).toBe(first)
    expect(
      wrapper.findAll('.el-masonry__item').map((item) => item.text())
    ).toEqual(['50:0', '100:1', '100:2'])
    expect(positions()[2]).toEqual([0, '60px'])
    expect(
      wrapper.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('160px')
    expect(warn).not.toHaveBeenCalled()
  })

  it.each(['field', 'function'] as const)(
    'supports symbol keys from a %s',
    async (type) => {
      const items = reactive([
        { id: Symbol('first'), height: 100 },
        { id: Symbol('second'), height: 50 },
      ])
      type SymbolItem = (typeof items)[number]
      wrapper = mount(ElMasonry<SymbolItem>, {
        props: {
          items,
          itemKey: type === 'field' ? 'id' : (item: SymbolItem) => item.id,
          columns: 2,
          gutter: 10,
        },
        slots: {
          default: ({ item }: { item: SymbolItem }) =>
            h('div', { style: { height: `${item.height}px` } }, item.height),
        },
      })
      await settle()
      const first = wrapper.find('.el-masonry__item').element

      items.reverse()
      await settle()
      expect(wrapper.findAll('.el-masonry__item')[1].element).toBe(first)
      expect(
        wrapper.get<HTMLElement>('.el-masonry__content').element.style.height
      ).toBe('100px')
    }
  )

  it('supports an empty list, one column and a key function', async () => {
    const instance = mountMasonry([], {
      columns: 1,
      itemKey: (item: Item) => item.id,
    })
    await settle()
    expect(positions()).toEqual([])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('0px')

    await instance.setProps({
      items: [
        { id: 0, height: 100 },
        { id: 1, height: 50 },
      ],
    })
    await settle()
    expect(positions()).toEqual([
      [0, '0px'],
      [0, '110px'],
    ])
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('160px')

    await instance.setProps({ items: [] })
    await settle()
    expect(
      instance.get<HTMLElement>('.el-masonry__content').element.style.height
    ).toBe('0px')
  })

  it('disconnects observers and cancels pending layout on unmount', async () => {
    const instance = mountMasonry([{ id: 0, height: 100 }])
    await nextTick()
    const removeListeners = mediaQueries.map((query) =>
      vi.spyOn(query, 'removeEventListener')
    )
    instance.unmount()
    wrapper = undefined

    expect(observers.every((observer) => observer.targets.size === 0)).toBe(
      true
    )
    expect(removeListeners).toHaveLength(5)
    removeListeners.forEach((remove) => expect(remove).toHaveBeenCalledOnce())
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each([
    { columns: 3, gutter: 0 },
    { columns: { xs: 1, md: 3 }, gutter: { xs: 8, md: 20 } },
    { columns: 3, gutter: [10, 20] as [number, number] },
    {
      columns: { xs: 1, md: 3 },
      gutter: {
        xs: [8, 12] as [number, number],
        md: [10, 20] as [number, number],
      },
    },
  ])('renders on the server with %o', async (props) => {
    const html = await renderToString(
      h(
        ElMasonry<Item>,
        { items: [{ id: 0, height: 100 }], itemKey: 'id', ...props },
        { default: () => h('p', 'Content') }
      )
    )
    expect(html).toContain('el-masonry__item')
    expect(html).toContain('<p>Content</p>')
  })
})
