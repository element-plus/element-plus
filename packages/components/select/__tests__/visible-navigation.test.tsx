/**
 * @vitest-environment happy-dom
 */
import { nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, expect, test } from 'vitest'
import Select from '../src/select.vue'
import Option from '../src/option.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

test.each([
  {
    filterable: false,
    multiple: false,
    direction: 'next',
    disabled: false,
    expected: 'first',
  },
  {
    filterable: true,
    multiple: false,
    direction: 'next',
    disabled: false,
    expected: 'first',
  },
  {
    filterable: false,
    multiple: true,
    direction: 'next',
    disabled: false,
    expected: 'first',
  },
  {
    filterable: false,
    multiple: false,
    direction: 'prev',
    disabled: false,
    expected: 'second',
  },
  {
    filterable: false,
    multiple: false,
    direction: 'next',
    disabled: true,
    expected: 'second',
  },
] as const)(
  'keeps navigation from visible-change: %j',
  async ({ filterable, multiple, direction, disabled, expected }) => {
    const select = ref<InstanceType<typeof Select>>()
    const value = ref<string | string[]>(multiple ? [] : '')
    const wrapper = mount(() => (
      <Select
        ref={select}
        v-model={value.value}
        filterable={filterable}
        multiple={multiple}
        onVisible-change={(visible: boolean) => {
          if (visible) select.value!.navigateOptions(direction)
        }}
      >
        <Option label="First" value="first" disabled={disabled} />
        <Option label="Second" value="second" />
      </Select>
    ))

    await nextTick()
    await wrapper.find('input').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    expect(value.value).toEqual(multiple ? [expected] : expected)
    wrapper.unmount()
  }
)
