import { computed, defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import Chinese from '@element-plus/locale/lang/zh-cn'
import English from '@element-plus/locale/lang/en'
import Malay from '@element-plus/locale/lang/ms'
import { buildTranslator, useLocale } from '../use-locale'

import type { Language } from '@element-plus/locale'
import type { ComponentPublicInstance, DefineComponent, PropType } from 'vue'
import type { VueWrapper } from '@vue/test-utils'

const TestComp = defineComponent({
  props: {
    locale: {
      type: Object as PropType<Language>,
      default: Chinese,
    },
  },
  setup(props) {
    const { t } = useLocale(computed(() => props.locale))
    return () => (
      <div class="locale-manifest">{t('el.popconfirm.confirmButtonText')}</div>
    )
  },
})

describe('use-locale', () => {
  let wrapper: VueWrapper<ComponentPublicInstance>

  beforeEach(() => {
    wrapper = mount(TestComp)
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('should provide locale correctly', async () => {
    await nextTick()
    expect(wrapper.find('.locale-manifest').text()).toBe(
      Chinese.el.popconfirm.confirmButtonText
    )
  })

  it('should update the text reactively', async () => {
    await nextTick()
    expect(wrapper.find('.locale-manifest').text()).toBe(
      Chinese.el.popconfirm.confirmButtonText
    )
    await wrapper.setProps({
      locale: English,
    })

    expect(wrapper.find('.locale-manifest').text()).toBe(
      English.el.popconfirm.confirmButtonText
    )
  })

  it('interpolates color and slider values in Malay labels', () => {
    const t = buildTranslator(Malay)
    expect(t('el.colorpicker.description', { color: '#112233' })).toContain(
      '#112233'
    )
    expect(t('el.slider.defaultLabel', { min: -10, max: 0 })).toBe(
      'peluncur antara -10 dan 0'
    )
  })

  it('return key name if not defined', () => {
    const t = buildTranslator(English)
    expect(t('el.popconfirm.someThing')).toBe('el.popconfirm.someThing')
  })

  describe('overrides', () => {
    it('should be override correctly', () => {
      const override = computed(() => English)

      const wrapper = mount(
        defineComponent({
          setup(_, { expose }) {
            const { locale } = useLocale(override)
            expose({
              locale,
            })
          },
          template: '<div></div>',
        }) as DefineComponent<
          unknown,
          { locale: ReturnType<typeof useLocale>['locale'] }
        >,
        {
          global: {
            provide: {
              locale: Chinese,
            },
          },
        }
      )

      expect(wrapper.vm.locale).toBe(override.value)
    })
  })
})
