import { withInstall, withNoopInstall } from '@element-plus/utils'
import Radio from './src/radio.vue'
import RadioButton from './src/radio-button.vue'
import RadioGroupVue from './src/radio-group.vue'

import type { SFCWithInstall } from '@element-plus/utils'
import type { RadioGroupInstance, radioOption } from './src/radio-group'

type Props = RadioGroupInstance['$props']
type ModelValue = Props['modelValue']
type OptionValue<T, K extends string> = string extends K
  ? ModelValue
  : [T] extends [Record<K, infer V extends NonNullable<ModelValue>>]
    ? V
    : ModelValue

type GroupProps<T extends readonly radioOption[], K extends string> = Omit<
  Props,
  'options' | 'props' | 'onUpdate:modelValue' | 'onChange'
> & {
  readonly options?: T
  readonly props?: Props['props'] & { value?: K }
  readonly 'onUpdate:modelValue'?: (value: OptionValue<T[number], K>) => void
  readonly onChange?: (value: OptionValue<T[number], K>) => void
}

// Keep the static members but replace the constructor so Vue can infer
// v-model assignments from the options passed to each instance.
const RadioGroup = RadioGroupVue as Omit<typeof RadioGroupVue, never> & {
  new <
    T extends readonly radioOption[] = radioOption[],
    K extends string = 'value',
  >(
    props?: GroupProps<T, K>
  ): Omit<RadioGroupInstance, '$props'> & { $props: GroupProps<T, K> }
}

export const ElRadio: SFCWithInstall<typeof Radio> & {
  RadioButton: typeof RadioButton
  RadioGroup: typeof RadioGroup
} = withInstall(Radio, {
  RadioButton,
  RadioGroup,
})
export default ElRadio
export const ElRadioGroup: SFCWithInstall<typeof RadioGroup> =
  withNoopInstall(RadioGroup)
export const ElRadioButton: SFCWithInstall<typeof RadioButton> =
  withNoopInstall(RadioButton)

export * from './src/radio'
export * from './src/radio-group'
export * from './src/radio-button'
export * from './src/constants'
