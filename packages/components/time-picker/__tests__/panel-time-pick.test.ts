import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import dayjs from 'dayjs'
import { PICKER_BASE_INJECTION_KEY } from '../src/constants'
import PanelTimePick from '../src/time-picker-com/panel-time-pick.vue'

import type { Dayjs } from 'dayjs'

describe('Time picker panel', () => {
  it.each([undefined, 'start', 'end'])(
    'passes the date being validated to disabled time callbacks (role: %s)',
    (datetimeRole) => {
      const date = dayjs('2001-09-10 12:30:45')
      const disabledHours = vi.fn((_role: string, compare?: Dayjs) =>
        compare?.isSame(date, 'day') ? [12] : []
      )
      const disabledMinutes = vi.fn(() => [30])
      const disabledSeconds = vi.fn(() => [45])
      const wrapper = mount(PanelTimePick, {
        props: {
          parsedValue: date,
          datetimeRole,
          visible: false,
          format: 'HH:mm:ss',
        },
        global: {
          provide: {
            [PICKER_BASE_INJECTION_KEY]: {
              props: { disabledHours, disabledMinutes, disabledSeconds },
            },
          },
        },
      })
      const options = Object.fromEntries(
        wrapper
          .emitted<[[string, (value: Dayjs) => Dayjs]]>('set-picker-option')!
          .map(([option]) => option)
      )
      const available = options.getRangeAvailableTime(date) as Dayjs

      expect(disabledHours).toHaveBeenCalledWith(datetimeRole || '', date)
      expect(disabledMinutes).toHaveBeenCalledWith(0, datetimeRole || '', date)
      expect(disabledSeconds).toHaveBeenCalledWith(
        0,
        0,
        datetimeRole || '',
        date
      )
      expect(available.format('YYYY-MM-DD HH:mm:ss')).toBe(
        '2001-09-10 00:00:00'
      )
      wrapper.unmount()
    }
  )
})
