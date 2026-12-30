import { afterEach, describe, expect, it, vi } from 'vitest'
import { animateScrollTo, easeInOutCubic } from '../..'

describe('dom scroll', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('easeInOutCubic', () => {
    it('returns the end value when duration is zero or negative', () => {
      expect(easeInOutCubic(0, 100, 500, 0)).toBe(500)
      expect(easeInOutCubic(0, 100, 500, -100)).toBe(500)
    })

    it('keeps normal start and end boundary values', () => {
      expect(easeInOutCubic(0, 100, 500, 300)).toBe(100)
      expect(easeInOutCubic(300, 100, 500, 300)).toBe(500)
    })
  })

  describe('animateScrollTo', () => {
    it('scrolls an element immediately when duration is 0', () => {
      const container = document.createElement('div')
      container.scrollTop = 100
      const callback = vi.fn()
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame')

      const cancel = animateScrollTo(container, 100, 500, 0, callback)

      expect(container.scrollTop).toBe(500)
      expect(callback).toHaveBeenCalledTimes(1)
      expect(rafSpy).not.toHaveBeenCalled()
      expect(() => cancel()).not.toThrow()
    })

    it('scrolls window immediately when duration is 0', () => {
      const scrollSpy = vi
        .spyOn(window, 'scrollTo')
        .mockImplementation(() => undefined)
      const callback = vi.fn()
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame')

      animateScrollTo(window, 100, 500, 0, callback)

      expect(scrollSpy).toHaveBeenCalledTimes(1)
      expect(scrollSpy).toHaveBeenCalledWith(window.pageXOffset, 500)
      expect(callback).toHaveBeenCalledTimes(1)
      expect(rafSpy).not.toHaveBeenCalled()
    })

    it('scrolls immediately when duration is negative', () => {
      const container = document.createElement('div')
      container.scrollTop = 100
      const callback = vi.fn()
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame')

      animateScrollTo(container, 100, 500, -100, callback)

      expect(container.scrollTop).toBe(500)
      expect(callback).toHaveBeenCalledTimes(1)
      expect(rafSpy).not.toHaveBeenCalled()
    })

    it('animates to target and invokes callback when duration is positive', () => {
      vi.useFakeTimers()
      const container = document.createElement('div')
      container.scrollTop = 0
      const callback = vi.fn()
      let nextRafId = 1
      const rafCallbacks = new Map<number, FrameRequestCallback>()

      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        const id = nextRafId++
        rafCallbacks.set(id, cb)
        return id
      })

      animateScrollTo(container, 0, 400, 300, callback)

      expect(container.scrollTop).toBe(0)
      expect(callback).not.toHaveBeenCalled()

      vi.advanceTimersByTime(150)
      const midFrames = [...rafCallbacks.values()]
      rafCallbacks.clear()
      midFrames.forEach((cb) => cb(150))

      expect(container.scrollTop).toBeGreaterThan(0)
      expect(container.scrollTop).toBeLessThan(400)
      expect(callback).not.toHaveBeenCalled()

      vi.advanceTimersByTime(150)
      const endFrames = [...rafCallbacks.values()]
      rafCallbacks.clear()
      endFrames.forEach((cb) => cb(300))

      expect(container.scrollTop).toBe(400)
      expect(callback).toHaveBeenCalledTimes(1)
    })

    it('stops pending animation frames when canceled', () => {
      vi.useFakeTimers()
      const container = document.createElement('div')
      const callback = vi.fn()
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')

      vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42)

      const cancel = animateScrollTo(container, 0, 400, 300, callback)
      cancel()

      expect(cancelSpy).toHaveBeenCalledWith(42)
      expect(callback).not.toHaveBeenCalled()
    })
  })
})
