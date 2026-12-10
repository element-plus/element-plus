import { createSSRApp, h, ref, resolveComponent } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { mount } from '@vue/test-utils'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { ElConfigProvider } from '@element-plus/components/config-provider'
import { localeContextKey } from '@element-plus/hooks'
import { CircleCloseFilled } from '@element-plus/icons-vue'
import Chinese from '@element-plus/locale/lang/zh-cn'
import ElementPlus, { ElQrCode } from '../../../element-plus/index'

import type { ComponentMountingOptions } from '@vue/test-utils'

const url = 'https://element-plus.org/'

describe('QRCode', () => {
  it('resolves the kebab-case component after installing Element Plus', () => {
    const wrapper = mount(
      () => h(resolveComponent('el-qr-code'), { value: url }),
      { global: { plugins: [ElementPlus] } }
    )

    expect(wrapper.get('svg path').attributes('d')).toBeTruthy()
  })

  it('renders a labeled 160px SVG with a four-module quiet zone', () => {
    const wrapper = mount(ElQrCode, { props: { value: 'Hello' } })
    const svg = wrapper.get('svg[role="img"]')

    expect(svg.attributes('aria-label')).toBe('QR code')
    expect(wrapper.element.style.width).toBe('160px')
    expect(wrapper.element.style.height).toBe('160px')
    expect(svg.attributes('viewBox')).toBe('0 0 29 29')
    expect(svg.get('path').attributes('d')).toBeTruthy()
  })

  it('updates the QR pattern, dimensions, and accessible label', async () => {
    const wrapper = mount(ElQrCode, { props: { value: url } })
    const originalPath = wrapper.get('svg path').attributes('d')

    await wrapper.setProps({
      value: '扫码登录 🔑',
      size: 224,
      ariaLabel: 'Scan to sign in',
    })

    const svg = wrapper.get('svg[role="img"]')
    expect(svg.attributes('aria-label')).toBe('Scan to sign in')
    expect(wrapper.element.style.width).toBe('224px')
    expect(wrapper.element.style.height).toBe('224px')
    expect(svg.get('path').attributes('d')).not.toBe(originalPath)
  })

  it('updates the foreground and background colors without changing the QR pattern', async () => {
    const wrapper = mount(ElQrCode, { props: { value: url } })
    const modules = wrapper.get('svg > path')
    const background = wrapper.get('svg > rect')
    const originalPath = modules.attributes('d')

    expect(modules.attributes('fill')).toBe('#000')
    expect(background.attributes('fill')).toBe('#fff')

    await wrapper.setProps({
      color: 'var(--el-color-primary)',
      bgColor: 'rgb(241, 248, 255)',
    })

    expect(modules.attributes('fill')).toBe('var(--el-color-primary)')
    expect(background.attributes('fill')).toBe('rgb(241, 248, 255)')
    expect(modules.attributes('d')).toBe(originalPath)
  })

  it('encodes with each supported error correction level', async () => {
    const wrapper = mount(ElQrCode, { props: { value: url } })
    const defaultPath = wrapper.get('svg path').attributes('d')
    const patterns = new Set<string>()

    for (const errorLevel of ['L', 'M', 'Q', 'H'] as const) {
      await wrapper.setProps({ errorLevel })
      const path = wrapper.get('svg path').attributes('d') ?? ''
      expect(path).toBeTruthy()
      if (errorLevel === 'M') expect(path).toBe(defaultPath)
      patterns.add(path)
    }

    expect(patterns.size).toBe(4)
  })

  it('centers the icon and updates its size in pixels', async () => {
    const size = 200
    const wrapper = mount(ElQrCode, {
      props: { value: url, size, errorLevel: 'H' },
    })
    expect(wrapper.find('svg image').exists()).toBe(false)

    await wrapper.setProps({ icon: '/icon.png' })
    const svg = wrapper.get('svg[role="img"]')
    const modules = Number(svg.attributes('viewBox')?.split(' ')[2])
    const image = svg.get('image')
    const iconWidth = Number(image.attributes('width'))

    expect(image.attributes('href')).toBe('/icon.png')
    expect(iconWidth * (size / modules)).toBeCloseTo(40)
    expect(Number(image.attributes('height'))).toBe(iconWidth)
    expect(Number(image.attributes('x')) + iconWidth / 2).toBeCloseTo(
      modules / 2
    )
    expect(image.attributes('y')).toBe(image.attributes('x'))

    await wrapper.setProps({ iconSize: 24 })
    expect(Number(image.attributes('width')) * (size / modules)).toBeCloseTo(24)
  })

  it.each([url, 'Hello'])(
    'clears only the modules covered by the size-limited icon at 48px for %s',
    async (value) => {
      const wrapper = mount(ElQrCode, {
        props: { value, size: 48, icon: '/icon.png' },
      })
      await wrapper.vm.$nextTick()

      const svg = wrapper.get('svg[role="img"]')
      const modules = Number(svg.attributes('viewBox')?.split(' ')[2])
      const image = svg.get('image')
      const backingStart = Math.floor(Number(image.attributes('x')))
      const backingEnd = Math.ceil(
        Number(image.attributes('x')) + Number(image.attributes('width'))
      )
      const backingWidth = backingEnd - backingStart
      expect(backingWidth).toBeGreaterThan(0)
      expect(backingWidth).toBeLessThanOrEqual((modules - 8) * 0.2)
      expect(backingWidth % 2).toBe(1)
      expect(backingStart + backingWidth / 2).toBe(modules / 2)

      const foreground = wrapper.get('svg > path')
      const fullPath = foreground.attributes('d')!
      let expectedPath = fullPath
      for (let y = backingStart; y < backingEnd; y++) {
        for (let x = backingStart; x < backingEnd; x++) {
          expectedPath = expectedPath.replace(`M${x} ${y}h1v1h-1z`, '')
        }
      }
      await image.trigger('load')
      expect(expectedPath).not.toBe(fullPath)
      expect(foreground.attributes('d')).toBe(expectedPath)
    }
  )

  it('keeps the central alignment pattern visible over a loaded icon', async () => {
    // This payload produces a version 8 QR code at level H.
    const value = `https://example.com/${'a'.repeat(56)}`
    const bgColor = 'rgba(255, 160, 0, 0.4)'
    const wrapper = mount(ElQrCode, {
      props: { value, size: 228, errorLevel: 'H', icon: '/icon.png', bgColor },
    })
    await wrapper.vm.$nextTick()

    const svg = wrapper.get('svg[role="img"]')
    expect(svg.attributes('viewBox')).toBe('0 0 57 57')
    const overlay = svg.get('g')
    const image = overlay.get('image')
    await image.trigger('load')
    expect(overlay.attributes('visibility')).toBeUndefined()

    const background = svg.findAll(`[fill="${bgColor}"]`)
    expect(background).toHaveLength(1)
    expect(background[0].element).toBe(wrapper.get('svg > rect').element)
    const clip = svg.get('clipPath')
    expect(image.attributes('clip-path')).toBe(`url(#${clip.attributes('id')})`)
    const iconCells = clip.get('path').attributes('d')!
    expect(iconCells).toContain('M25 25h1v1h-1z')
    const dark = wrapper.get('svg > path').attributes('d')!
    const pattern = ['11111', '10001', '10101', '10001', '11111']
    // With the quiet zone included, the central 5×5 pattern starts at (26, 26).
    pattern.forEach((row, y) => {
      Array.from(row).forEach((bit, x) => {
        const cell = `M${26 + x} ${26 + y}h1v1h-1z`
        expect(dark.includes(cell)).toBe(bit === '1')
        expect(iconCells).not.toContain(cell)
      })
    })
  })

  it('preserves the QR modules while an icon loads or fails', async () => {
    const wrapper = mount(ElQrCode, {
      props: { value: url },
    })
    const foreground = wrapper.get('svg > path')
    const originalPath = foreground.attributes('d')
    await wrapper.setProps({ icon: '/icon.png' })
    const overlay = wrapper.get('svg > g')
    expect(overlay.attributes('visibility')).toBe('hidden')
    expect(foreground.attributes('d')).toBe(originalPath)

    await overlay.get('image').trigger('load')
    expect(overlay.attributes('visibility')).toBeUndefined()
    expect(foreground.attributes('d')).not.toBe(originalPath)

    await wrapper.setProps({ icon: '/missing.png' })
    expect(overlay.attributes('visibility')).toBe('hidden')
    expect(foreground.attributes('d')).toBe(originalPath)
    await overlay.get('image').trigger('error')
    expect(overlay.attributes('visibility')).toBe('hidden')
    expect(foreground.attributes('d')).toBe(originalPath)
  })

  it('emits a refresh request and waits for the parent to reactivate it', async () => {
    const wrapper = mount(ElQrCode, { props: { value: url } })

    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.setProps({ status: 'expired' })

    expect(wrapper.find('svg[role="img"]').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toBe('Expired')
    expect(wrapper.findComponent(CircleCloseFilled).exists()).toBe(true)
    const refresh = wrapper.get('button')
    expect(refresh.text()).toBe('Refresh')
    expect(refresh.attributes('type')).toBe('button')
    await refresh.trigger('click')

    expect(wrapper.emitted('refresh')).toEqual([[]])
    expect(wrapper.find('svg[role="img"]').exists()).toBe(false)

    await wrapper.setProps({ status: 'active', value: `${url}?code=fresh` })
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.findComponent(CircleCloseFilled).exists()).toBe(false)
    expect(wrapper.get('svg path').attributes('d')).toBeTruthy()
  })

  it('keeps the compact refresh action accessible when the size changes', async () => {
    const wrapper = mount(ElQrCode, {
      props: { value: url, status: 'expired', size: 48 },
    })
    const refresh = wrapper.get('button')
    expect(refresh.text()).toBe('')
    expect(refresh.find('svg').exists()).toBe(true)
    expect(refresh.attributes('aria-label')).toBe('Refresh')
    await refresh.trigger('click')
    expect(wrapper.emitted('refresh')).toEqual([[]])

    await wrapper.setProps({ size: 160 })
    expect(refresh.text()).toBe('Refresh')
  })

  it('shows one icon below 48px and keeps the status and refresh action accessible', async () => {
    const wrapper = mount(ElQrCode, {
      props: { value: url, size: 47 },
      global: { provide: { [localeContextKey]: ref(Chinese) } },
    })
    const liveRegion = wrapper.get('[role="status"]')
    for (const [status, text] of [
      ['loading', '加载中'],
      ['scanned', '已扫描'],
      ['expired', '已过期'],
    ] as const) {
      await wrapper.setProps({ status })
      expect(wrapper.findAll('svg')).toHaveLength(1)
      expect(liveRegion.text()).toBe(text)
      expect(wrapper.text()).toBe(text)
      expect(wrapper.find('button').exists()).toBe(status === 'expired')
    }

    const refresh = wrapper.get('button')
    expect(refresh.attributes('aria-label')).toContain('已过期')
    expect(refresh.attributes('aria-label')).toContain('刷新')
    await refresh.trigger('click')
    expect(wrapper.emitted('refresh')).toEqual([[]])

    await wrapper.setProps({ size: 48 })
    expect(wrapper.findAll('svg')).toHaveLength(2)
    expect(wrapper.get('button').attributes('aria-label')).toBe('刷新')
  })

  it('passes the localized status to the slot and only refreshes expired codes', async () => {
    const wrapper = mount(ElQrCode, {
      props: { value: url, size: 47 },
      global: { provide: { [localeContextKey]: ref(Chinese) } },
      slots: {
        status: ({ status, text, refresh }) => (
          <button data-status={status} onClick={() => refresh()}>
            {text}
          </button>
        ),
      },
    })
    expect(wrapper.find('svg[role="img"]').exists()).toBe(true)
    expect(wrapper.find('button').exists()).toBe(false)

    for (const [status, text] of [
      ['loading', '加载中'],
      ['scanned', '已扫描'],
      ['expired', '已过期'],
    ] as const) {
      await wrapper.setProps({ status })
      const custom = wrapper.get('button')
      expect(custom.attributes('data-status')).toBe(status)
      expect(custom.text()).toBe(text)
      await custom.trigger('click')
      expect(wrapper.emitted('refresh') ?? []).toEqual(
        status === 'expired' ? [[]] : []
      )
    }
  })

  describe('refresh focus', () => {
    function mountExpiredCode(
      slots?: ComponentMountingOptions<typeof ElQrCode>['slots']
    ) {
      const host = document.body.appendChild(document.createElement('div'))
      const outside = host.appendChild(document.createElement('button'))
      const wrapper = mount(ElQrCode, {
        attachTo: host,
        props: { value: url, status: 'expired' },
        slots,
      })
      onTestFinished(() => {
        wrapper.unmount()
        host.remove()
      })
      return { wrapper, refresh: wrapper.get('button'), outside }
    }

    it.each(['loading', 'active'] as const)(
      'moves focus from Refresh to the QR code when it becomes %s',
      async (status) => {
        const { wrapper, refresh } = mountExpiredCode()
        refresh.element.focus()
        await refresh.trigger('click')
        expect(document.activeElement).toBe(refresh.element)

        await wrapper.setProps({ status })
        expect(document.activeElement).toBe(wrapper.element)
        expect(wrapper.element.tabIndex).toBe(-1)
      }
    )

    it('transfers focus from a custom refresh button supplied by the status slot', async () => {
      const { wrapper, refresh } = mountExpiredCode({
        status: ({ refresh }) => <button onClick={refresh}>Retry</button>,
      })
      expect(refresh.text()).toBe('Retry')
      refresh.element.focus()
      await refresh.trigger('click')
      expect(wrapper.emitted('refresh')).toEqual([[]])
      expect(document.activeElement).toBe(refresh.element)

      await wrapper.setProps({ status: 'active' })
      expect(document.activeElement).toBe(wrapper.element)
    })

    it('preserves focus moved outside while waiting for a refresh', async () => {
      const { wrapper, refresh, outside } = mountExpiredCode()
      refresh.element.focus()
      await refresh.trigger('click')
      outside.focus()
      await wrapper.setProps({ status: 'active' })
      expect(document.activeElement).toBe(outside)
    })

    it('preserves outside focus when Refresh is clicked programmatically', async () => {
      const { wrapper, refresh, outside } = mountExpiredCode()
      outside.focus()
      await refresh.trigger('click')
      await wrapper.setProps({ status: 'active' })
      expect(document.activeElement).toBe(outside)
    })

    it('leaves focus alone when the status changes without a refresh', async () => {
      const { wrapper, refresh } = mountExpiredCode()
      refresh.element.focus()
      await wrapper.setProps({ status: 'loading' })
      expect(document.activeElement).not.toBe(wrapper.element)
    })
  })

  it('keeps the live region mounted across status changes', async () => {
    const wrapper = mount(ElQrCode, { props: { value: url } })
    const liveRegion = wrapper.get('[role="status"]')

    expect(liveRegion.text()).toBe('')
    expect(wrapper.get('svg[role="img"] path').attributes('d')).toBeTruthy()

    await wrapper.setProps({ status: 'loading' })

    expect(wrapper.get('[role="status"]').element).toBe(liveRegion.element)
    expect(liveRegion.text()).toBe('Loading')
    expect(wrapper.find('[role="img"]').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)

    await wrapper.setProps({ status: 'scanned' })

    expect(wrapper.get('[role="status"]').element).toBe(liveRegion.element)
    expect(liveRegion.text()).toBe('Scanned')
    expect(wrapper.find('[role="img"]').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)

    await wrapper.setProps({ status: 'active' })

    expect(wrapper.get('[role="status"]').element).toBe(liveRegion.element)
    expect(liveRegion.text()).toBe('')
    expect(wrapper.get('svg[role="img"] path').attributes('d')).toBeTruthy()
  })

  it('uses the configured locale for the image and status messages', () => {
    const wrapper = mount(() => (
      <ElConfigProvider locale={Chinese}>
        <ElQrCode value={url} />
        <ElQrCode value={url} status="expired" />
        <ElQrCode value={url} status="loading" />
        <ElQrCode value={url} status="scanned" />
      </ElConfigProvider>
    ))

    expect(wrapper.get('svg[role="img"]').attributes('aria-label')).toBe(
      '二维码'
    )
    expect(
      wrapper.findAll('[role="status"]').map((status) => status.text())
    ).toEqual(['', '已过期', '加载中', '已扫描'])
    expect(wrapper.get('button').text()).toBe('刷新')
  })

  it('recovers when a valid value replaces an empty or oversized value', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const wrapper = mount(ElQrCode, { props: { value: '' } })
      expect(wrapper.find('svg path').exists()).toBe(false)

      await wrapper.setProps({ value: '界'.repeat(1500) })
      expect(wrapper.find('svg path').exists()).toBe(false)

      await wrapper.setProps({ value: url })
      expect(wrapper.get('svg path').attributes('d')).toBeTruthy()
    } finally {
      warn.mockRestore()
    }
  })

  it('renders the QR pattern during SSR and preserves it on hydration', async () => {
    const App = () => h(ElQrCode, { value: url })
    const container = document.createElement('div')
    container.innerHTML = await renderToString(h(App))
    const path = container.querySelector('svg path')
    expect(path?.getAttribute('d')).toBeTruthy()

    const app = createSSRApp(App)
    app.mount(container)
    expect(container.querySelector('svg path')).toBe(path)
    app.unmount()
  })
})
