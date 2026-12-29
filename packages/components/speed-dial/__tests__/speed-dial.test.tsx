import { nextTick, ref } from 'vue'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import { ElForm } from '@element-plus/components/form'
import SpeedDial from '../src/speed-dial.vue'

enableAutoUnmount(afterEach)

const actions = [
  { value: 'create', label: 'Create' },
  { value: 'archive', label: 'Archive', disabled: true },
  { value: 0, label: 'Upload' },
]
const props = { ariaLabel: 'File actions', actions }
const triggerSelector = 'button[aria-haspopup="menu"]'
const itemSelector = 'button[role="menuitem"]'

async function clickWithPointer(
  element: Element,
  pointerType: 'mouse' | 'touch'
) {
  const click = new MouseEvent('click', { bubbles: true, detail: 1 })
  Object.defineProperty(click, 'pointerType', { value: pointerType })
  element.dispatchEvent(click)
  await nextTick()
}

describe('SpeedDial.vue', () => {
  test('opens on mouse hover by default without moving focus and closes on leave', async () => {
    const wrapper = mount(
      () => (
        <div>
          <input />
          <SpeedDial {...props} />
        </div>
      ),
      { attachTo: document.body }
    )
    const input = wrapper.get('input')
    input.element.focus()
    const dial = wrapper.getComponent(SpeedDial)
    const trigger = dial.get(triggerSelector)
    await dial.trigger('pointerenter', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(input.element)

    await trigger.trigger('pointerdown', { pointerType: 'mouse' })
    await clickWithPointer(trigger.element, 'mouse')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    await dial.trigger('pointerleave', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(dial.emitted('update:modelValue')).toEqual([[true], [false]])

    await dial.trigger('pointerenter', { pointerType: 'mouse' })
    await input.trigger('keydown', { key: 'Escape' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(input.element)
  })

  test('ignores hover and toggles on mouse clicks in click mode', async () => {
    const wrapper = mount(SpeedDial, { props: { ...props, trigger: 'click' } })
    const trigger = wrapper.get(triggerSelector)
    await wrapper.trigger('pointerenter', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await clickWithPointer(trigger.element, 'mouse')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    await wrapper.trigger('pointerleave', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('true')
    await clickWithPointer(trigger.element, 'mouse')
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  test('preserves keyboard focus in the open menu when the mouse leaves', async () => {
    const wrapper = mount(SpeedDial, { props, attachTo: document.body })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    const action = wrapper.get(itemSelector)
    expect(document.activeElement).toBe(action.element)
    await wrapper.trigger('pointerenter', { pointerType: 'mouse' })
    await wrapper.trigger('pointerleave', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(action.element)
  })

  test('supports tapping the trigger on touch devices in hover mode', async () => {
    const wrapper = mount(SpeedDial, { props })
    const trigger = wrapper.get(triggerSelector)
    await wrapper.trigger('pointerenter', { pointerType: 'touch' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('pointerdown', { pointerType: 'touch' })
    // Some browsers follow a touch pointerdown with a plain MouseEvent.
    trigger.element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 })
    )
    await wrapper.trigger('pointerleave', { pointerType: 'touch' })
    expect(trigger.attributes('aria-expanded')).toBe('true')
    await trigger.trigger('pointerdown', { pointerType: 'touch' })
    await clickWithPointer(trigger.element, 'touch')
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  test('connects the trigger to its menu and updates v-model', async () => {
    const expanded = ref(false)
    const wrapper = mount(() => (
      <SpeedDial {...props} v-model={expanded.value} trigger="click" />
    ))
    const trigger = wrapper.get(triggerSelector)
    expect(wrapper.classes()).toContain('el-speed-dial--up')
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    expect(expanded.value).toBe(true)
    expect(trigger.attributes('aria-expanded')).toBe('true')
    const menu = wrapper.get('[role="menu"]')
    expect(menu.isVisible()).toBe(true)
    expect(menu.attributes('id')).toBeTruthy()
    expect(trigger.attributes('aria-controls')).toBe(menu.attributes('id'))
    expect(menu.attributes('aria-label')).toBe(props.ariaLabel)
    expect(menu.findAll(itemSelector)).toHaveLength(actions.length)

    expanded.value = false
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  test('only enabled actions emit their value and return focus to the trigger', async () => {
    const wrapper = mount(SpeedDial, { props, attachTo: document.body })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('click')
    const [, disabled, upload] = wrapper.findAll(itemSelector)
    await disabled.trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(trigger.attributes('aria-expanded')).toBe('true')

    await upload.trigger('click')
    expect(wrapper.emitted('select')).toEqual([[0]])
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
  })

  test.each([
    ['up', 'ArrowUp', 'ArrowDown'],
    ['down', 'ArrowDown', 'ArrowUp'],
    ['left', 'ArrowLeft', 'ArrowRight'],
    ['right', 'ArrowRight', 'ArrowLeft'],
  ] as const)(
    'navigates a menu opening %s',
    async (direction, next, previous) => {
      const wrapper = mount(SpeedDial, {
        props: { ...props, direction },
        attachTo: document.body,
      })
      expect(wrapper.classes()).toContain(`el-speed-dial--${direction}`)
      const trigger = wrapper.get(triggerSelector)
      await trigger.trigger('keydown', { key: next, code: next })
      const [first, , last] = wrapper.findAll(itemSelector)
      expect(document.activeElement).toBe(first.element)
      await first.trigger('keydown', { key: next, code: next })
      expect(document.activeElement).toBe(last.element)
      await last.trigger('keydown', { key: previous, code: previous })
      expect(document.activeElement).toBe(first.element)
      await first.trigger('keydown', { key: previous, code: previous })
      expect(document.activeElement).toBe(trigger.element)
    }
  )

  test('supports Home, End and Escape from inside the menu', async () => {
    const wrapper = mount(SpeedDial, { props, attachTo: document.body })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    const [first, , last] = wrapper.findAll(itemSelector)
    await first.trigger('keydown', { key: 'End', code: 'End' })
    expect(document.activeElement).toBe(last.element)
    await last.trigger('keydown', { key: 'Home', code: 'Home' })
    expect(document.activeElement).toBe(first.element)
    await first.trigger('keydown', { key: 'Escape', code: 'Escape' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  test('makes closing actions inert and restores keyboard access on immediate reopen', async () => {
    const wrapper = mount(SpeedDial, { props, attachTo: document.body })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    const menu = wrapper.get('[role="menu"]')
    const [create, , upload] = menu.findAll(itemSelector)
    await create.trigger('keydown', { key: 'Escape', code: 'Escape' })
    expect(menu.element.isConnected).toBe(true)
    expect(menu.element.hasAttribute('inert')).toBe(true)
    expect(menu.attributes('aria-hidden')).toBe('true')
    expect(document.activeElement).toBe(trigger.element)

    await trigger.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    expect(menu.element.hasAttribute('inert')).toBe(false)
    expect(menu.attributes('aria-hidden')).not.toBe('true')
    expect(document.activeElement).toBe(create.element)
    await create.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    expect(document.activeElement).toBe(upload.element)
    await upload.trigger('click')
    expect(wrapper.emitted('select')).toEqual([[0]])
    expect(document.activeElement).toBe(trigger.element)
  })

  test('allows Tab to move focus outside and closes the menu', async () => {
    const wrapper = mount(
      () => (
        <div>
          <SpeedDial {...props} />
          <button class="next-control">Next control</button>
        </div>
      ),
      { attachTo: document.body }
    )
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    const tab = new KeyboardEvent('keydown', {
      key: 'Tab',
      code: 'Tab',
      bubbles: true,
      cancelable: true,
    })
    expect(wrapper.get(itemSelector).element.dispatchEvent(tab)).toBe(true)
    const outside = wrapper.get<HTMLButtonElement>('.next-control')
    outside.element.focus()
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(outside.element)
  })

  test('closes on an outside click', async () => {
    const wrapper = mount(SpeedDial, { props, attachTo: document.body })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('click')
    for (const type of ['mousedown', 'mouseup', 'click']) {
      document.body.dispatchEvent(new MouseEvent(type, { bubbles: true }))
    }
    await nextTick()
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  test('disables the trigger', async () => {
    const wrapper = mount(SpeedDial, { props: { ...props, disabled: true } })
    const trigger = wrapper.get<HTMLButtonElement>(triggerSelector)
    expect(trigger.element.disabled).toBe(true)
    await wrapper.trigger('pointerenter', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('enables actions when the speed dial overrides a disabled form', async () => {
    const wrapper = mount(
      () => (
        <ElForm disabled>
          <SpeedDial {...props} disabled={false} />
        </ElForm>
      ),
      { attachTo: document.body }
    )
    const dial = wrapper.getComponent(SpeedDial)
    await dial.get(triggerSelector).trigger('keydown', {
      key: 'ArrowUp',
      code: 'ArrowUp',
    })
    const [create, archive, upload] = dial.findAll(itemSelector)
    expect(create.element.hasAttribute('disabled')).toBe(false)
    expect(archive.element.hasAttribute('disabled')).toBe(true)
    expect(upload.element.hasAttribute('disabled')).toBe(false)
    expect(document.activeElement).toBe(create.element)
    await create.trigger('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
    expect(document.activeElement).toBe(upload.element)
    await upload.trigger('click')
    expect(dial.emitted('select')).toEqual([[0]])
  })

  test('enables the trigger when an empty actions list is populated', async () => {
    const wrapper = mount(SpeedDial, { props: { ...props, actions: [] } })
    const trigger = wrapper.get<HTMLButtonElement>(triggerSelector)
    expect(trigger.element.disabled).toBe(true)
    await wrapper.trigger('pointerenter', { pointerType: 'mouse' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await wrapper.setProps({ actions })
    expect(trigger.element.disabled).toBe(false)
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
  })

  test('closes when disabled while open and stays closed when enabled again', async () => {
    const wrapper = mount(SpeedDial, { props })
    const trigger = wrapper.get<HTMLButtonElement>(triggerSelector)
    await trigger.trigger('click')
    await wrapper.setProps({ disabled: true })
    expect(trigger.element.disabled).toBe(true)
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true], [false]])
    await wrapper.setProps({ disabled: false })
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  test('retains the controlled value until the parent accepts an update', async () => {
    const wrapper = mount(SpeedDial, { props: { ...props, modelValue: false } })
    const trigger = wrapper.get(triggerSelector)
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])

    await wrapper.setProps({ modelValue: true })
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true], [false]])
  })

  test('restores focus when the parent closes a menu containing focus', async () => {
    const wrapper = mount(SpeedDial, {
      props: { ...props, modelValue: true },
      attachTo: document.body,
    })
    const action = wrapper.get<HTMLButtonElement>(itemSelector)
    action.element.focus()
    expect(document.activeElement).toBe(action.element)
    await wrapper.setProps({ modelValue: false })
    const trigger = wrapper.get(triggerSelector)
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
  })

  test('exposes the expanded state and action through the slots', async () => {
    const wrapper = mount(SpeedDial, {
      props,
      slots: {
        icon: ({ expanded }) => (expanded ? 'Close' : 'Open'),
        action: ({ action }) => <strong>{action.label}</strong>,
      },
    })
    const trigger = wrapper.get(triggerSelector)
    expect(trigger.text()).toContain('Open')
    await trigger.trigger('click')
    expect(trigger.text()).toContain('Close')
    expect(wrapper.get(itemSelector).get('strong').text()).toBe('Create')
  })
})
