---
title: Speed Dial
lang: en-US
---

# Speed Dial ^(2.14.10)

A floating button gives quick access to a small set of related actions.

## Basic usage

Hover over the button to open the menu. Give the trigger an accessible name with `aria-label`. Each action has a visible `label` and a unique `value`. Selecting an action closes the menu and emits its value.

:::demo The trigger is fixed to a corner of the viewport by default. This example uses absolute positioning to keep it inside the preview.

speed-dial/basic

:::

## Click to open

Set `trigger="click"` to toggle the menu by clicking the button. Use `direction` to choose where the actions open and the `icon` slot to change the trigger icon when the menu expands.

:::demo

speed-dial/custom

:::

## Keyboard navigation

- Press Enter or Space on the trigger to toggle the menu.
- Press the arrow key that matches the expansion direction to focus the first enabled action. Use the arrows along that axis to move between enabled actions.
- Inside the menu, Home and End focus the first and last enabled actions. Enter or Space selects the focused action.
- When focus is inside the speed dial, Escape requests that the menu close and returns focus to the trigger. When focus is outside, only `trigger="hover"` responds to Escape. It requests closure and leaves focus on the current control.
- Tab leaves the menu and closes it.

## API

### Attributes

| Name                  | Description                                                                                            | Type                                         | Default   |
| --------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------- | --------- |
| actions               | Actions to display, in order from the trigger (required). An empty array disables the trigger          | ^[array]`SpeedDialAction[]`                  | —         |
| aria-label ^(a11y)    | Accessible name for the trigger and menu (required)                                                    | ^[string]                                    | —         |
| model-value / v-model | Omit to let the dial manage its state (initially closed). Pass a boolean to control it from the parent | ^[boolean]                                   | undefined |
| trigger               | Pointer interaction that opens the menu                                                                | ^[enum]`'hover' \| 'click'`                  | hover     |
| direction             | Direction in which the actions expand                                                                  | ^[enum]`'up' \| 'down' \| 'left' \| 'right'` | up        |
| disabled              | Inherits the form's disabled state when omitted. Set to `false` to enable the dial in a disabled form  | ^[boolean]                                   | undefined |

### Action fields

| Name     | Description                                    | Type                  | Default |
| -------- | ---------------------------------------------- | --------------------- | ------- |
| value    | Unique identifier emitted on selection         | ^[string] / ^[number] | —       |
| label    | Accessible name and default text of the action | ^[string]             | —       |
| icon     | Optional icon displayed alongside the label    | ^[Component]          | —       |
| disabled | Whether to disable this action                 | ^[boolean]            | false   |

### Events

| Name              | Description                                                                                                      | Type                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| select            | Emitted when an action is selected                                                                               | ^[Function]`(value: string \| number) => void` |
| update:modelValue | Requests that the menu open or close. In controlled mode, the menu changes when the parent updates `model-value` | ^[Function]`(expanded: boolean) => void`       |

### Slots

| Name   | Description           | Type                                   |
| ------ | --------------------- | -------------------------------------- |
| icon   | Trigger icon          | ^[object]`{ expanded: boolean }`       |
| action | Action button content | ^[object]`{ action: SpeedDialAction }` |
