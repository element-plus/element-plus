// @ts-nocheck
import { afterEach, describe, expect, it, vi } from 'vitest'
import triggerEvent from '@element-plus/test-utils/trigger-event'
import ElTable from '../src/table.vue'
import ElTableColumn from '../src/table-column'
import { doubleWait, getTestData, mount } from './table-test-common'

import type { VueWrapper } from '@vue/test-utils'
import type { ComponentPublicInstance } from 'vue'

const getRows = (wrapper: VueWrapper<ComponentPublicInstance>) =>
  wrapper.findAll('.el-table__body-wrapper tbody tr')

const getColumnTexts = (
  wrapper: VueWrapper<ComponentPublicInstance>,
  columnIndex: number
) => getRows(wrapper).map((row) => row.findAll('td')[columnIndex].text())

describe('Table body rendering', () => {
  let wrapper: VueWrapper<ComponentPublicInstance>
  afterEach(() => wrapper?.unmount())

  const createFormatterTable = (tableAttrs = '') => {
    const formatter = vi.fn((row, column, value) => `${value}`)
    wrapper = mount({
      components: { ElTable, ElTableColumn },
      template: `
        <el-table ref="table" :data="testData" ${tableAttrs}>
          <el-table-column prop="name" :formatter="formatter" />
          <el-table-column prop="release" :formatter="formatter" />
          <el-table-column prop="director" :formatter="formatter" />
          <el-table-column prop="runtime" :formatter="formatter" />
        </el-table>
      `,
      data() {
        return { testData: getTestData() }
      },
      methods: { formatter },
    })
    return formatter
  }

  describe('cells skip updates when their inputs did not change', () => {
    it('does not re-render cells when the current row changes', async () => {
      const formatter = createFormatterTable('highlight-current-row')
      await doubleWait()
      expect(formatter).toHaveBeenCalled()
      formatter.mockClear()

      const rows = getRows(wrapper)
      triggerEvent(rows[1].element, 'click', true, false)
      await doubleWait()
      expect(rows[1].classes()).toContain('current-row')
      expect(formatter).not.toHaveBeenCalled()

      wrapper.vm.$refs.table.setCurrentRow(wrapper.vm.testData[3])
      await doubleWait()
      expect(rows[1].classes()).not.toContain('current-row')
      expect(rows[3].classes()).toContain('current-row')
      expect(formatter).not.toHaveBeenCalled()
    })

    it('only re-renders the cell whose row field changed', async () => {
      const formatter = createFormatterTable('highlight-current-row')
      await doubleWait()
      formatter.mockClear()

      wrapper.vm.testData[2].runtime = 123
      await doubleWait()
      expect(formatter).toHaveBeenCalledTimes(1)
      expect(formatter.mock.calls[0][0]).toBe(wrapper.vm.testData[2])
      expect(formatter.mock.calls[0][2]).toBe(123)
      expect(getColumnTexts(wrapper, 3)[2]).toBe('123')
    })

    it('only re-renders the changed row when the body re-renders', async () => {
      const formatter = createFormatterTable(
        'row-key="id" :row-class-name="({ row }) => (row.runtime > 100 ? \'long\' : \'\')"'
      )
      await doubleWait()
      formatter.mockClear()

      // read by `row-class-name`, so the whole body re-renders
      wrapper.vm.testData[2].runtime = 123
      await doubleWait()
      expect(getRows(wrapper)[2].classes()).toContain('long')
      expect(getColumnTexts(wrapper, 3)[2]).toBe('123')
      expect(formatter).toHaveBeenCalledTimes(1)
      expect(formatter.mock.calls[0][0]).toBe(wrapper.vm.testData[2])
    })
  })

  it('does not re-render a static slot column when the parent updates the columns', async () => {
    const render = vi.fn((row) => row.name)
    wrapper = mount({
      components: { ElTable, ElTableColumn },
      template: `
        <el-table :data="testData">
          <el-table-column prop="name">
            <template #default="{ row }">{{ render(row) }}</template>
          </el-table-column>
          <el-table-column v-for="item in columns" :key="item.prop" :prop="item.prop" :label="item.label">
            <template #default="{ row }">{{ item.label }}{{ row[item.prop] }}</template>
          </el-table-column>
        </el-table>
      `,
      data() {
        return {
          testData: getTestData(),
          columns: [{ prop: 'director', label: 'x' }],
        }
      },
      methods: { render },
    })
    await doubleWait()
    render.mockClear()

    wrapper.vm.columns[0].label = 'y'
    await doubleWait()
    expect(getColumnTexts(wrapper, 1)[0]).toBe('yJohn Lasseter')
    // replaces the dynamic slot of the v-for column only
    wrapper.vm.columns[0] = { prop: 'director', label: 'z' }
    await doubleWait()
    expect(getColumnTexts(wrapper, 1)[0]).toBe('zJohn Lasseter')
    expect(render).not.toHaveBeenCalled()
  })

  describe('cells still update when their inputs change', () => {
    it('column default slot replaced by the parent', async () => {
      const formatter = vi.fn((row) => row.director)
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table ref="table" :data="testData" row-key="id" highlight-current-row>
            <el-table-column prop="director" :formatter="formatter" />
            <el-table-column v-for="item in columns" :key="item.key" :prop="item.prop">
              <template #default="{ row }">{{ item.prefix }}{{ row.name }}</template>
            </el-table-column>
          </el-table>
        `,
        data() {
          return {
            testData: getTestData(),
            columns: [{ key: 'name', prop: 'name', prefix: 'a:' }],
          }
        },
        methods: { formatter },
      })
      await doubleWait()
      const names = getTestData().map(({ name }) => name)
      expect(getColumnTexts(wrapper, 1)).toEqual(names.map((n) => `a:${n}`))
      formatter.mockClear()

      // same key and column props, new object with a different prefix
      wrapper.vm.columns[0] = { ...wrapper.vm.columns[0], prefix: 'b:' }
      await doubleWait()
      expect(getColumnTexts(wrapper, 1)).toEqual(names.map((n) => `b:${n}`))
      // a column with a static slot is not re-rendered
      expect(formatter).not.toHaveBeenCalled()

      // the new object is tracked by the cells
      wrapper.vm.columns[0].prefix = 'c:'
      await doubleWait()
      expect(getColumnTexts(wrapper, 1)).toEqual(names.map((n) => `c:${n}`))

      wrapper.vm.columns[0] = { ...wrapper.vm.columns[0], prefix: 'd:' }
      // a later unrelated body render must not leave the cells stale
      wrapper.vm.$refs.table.setCurrentRow(wrapper.vm.testData[1])
      await doubleWait()
      expect(getColumnTexts(wrapper, 1)).toEqual(names.map((n) => `d:${n}`))
      expect(formatter).not.toHaveBeenCalled()
    })

    it('column formatter change', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData">
            <el-table-column prop="name" :formatter="formatter" />
            <el-table-column prop="runtime" />
          </el-table>
        `,
        data() {
          return {
            testData: getTestData(),
            formatter: (row) => `a:${row.name}`,
          }
        },
      })
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)[0]).toBe('a:Toy Story')

      wrapper.vm.formatter = (row) => `b:${row.name}`
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)).toEqual(
        getTestData().map(({ name }) => `b:${name}`)
      )
    })

    it('column prop change', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData">
            <el-table-column :prop="prop" />
          </el-table>
        `,
        data() {
          return { testData: getTestData(), prop: 'name' }
        },
      })
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)).toEqual(
        getTestData().map(({ name }) => name)
      )

      wrapper.vm.prop = 'director'
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)).toEqual(
        getTestData().map(({ director }) => director)
      )
    })

    it('scope.$index after the data is reordered', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData" row-key="id">
            <el-table-column type="index" />
            <el-table-column prop="name">
              <template #default="{ row, $index }">{{ $index }}-{{ row.name }}</template>
            </el-table-column>
          </el-table>
        `,
        data() {
          return { testData: getTestData() }
        },
      })
      await doubleWait()
      const names = getTestData().map(({ name }) => name)
      expect(getColumnTexts(wrapper, 1)).toEqual(
        names.map((name, index) => `${index}-${name}`)
      )

      wrapper.vm.testData.reverse()
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)).toEqual(['1', '2', '3', '4', '5'])
      expect(getColumnTexts(wrapper, 1)).toEqual(
        [...names].reverse().map((name, index) => `${index}-${name}`)
      )
    })

    it('scope.$index after sorting', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData" row-key="id">
            <el-table-column prop="runtime" sortable>
              <template #default="{ row, $index }">{{ $index }}-{{ row.runtime }}</template>
            </el-table-column>
          </el-table>
        `,
        data() {
          return { testData: getTestData() }
        },
      })
      await doubleWait()
      triggerEvent(
        wrapper.find('.el-table__header-wrapper th').element,
        'click'
      )
      await doubleWait()
      const sorted = getTestData()
        .map(({ runtime }) => runtime)
        .sort((a, b) => a - b)
      expect(getColumnTexts(wrapper, 0)).toEqual(
        sorted.map((runtime, index) => `${index}-${runtime}`)
      )
    })

    it('row object replaced with the same key', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData" row-key="id" @cell-mouse-enter="onEnter">
            <el-table-column prop="name" />
            <el-table-column prop="runtime" />
          </el-table>
        `,
        data() {
          return { testData: getTestData(), entered: null }
        },
        methods: {
          onEnter(row) {
            this.entered = row
          },
        },
      })
      await doubleWait()
      const newRow = { ...wrapper.vm.testData[1], name: 'Replaced' }
      wrapper.vm.testData[1] = newRow
      await doubleWait()
      expect(getColumnTexts(wrapper, 0)[1]).toBe('Replaced')

      // the cached mouseenter handler passes the current row
      triggerEvent(getRows(wrapper)[1].findAll('td')[1].element, 'mouseenter')
      expect(wrapper.vm.entered.name).toBe('Replaced')
    })

    it('cell-style and cell-class-name depending on row data', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table
            :data="testData"
            :cell-style="({ row }) => (row.runtime > 100 ? { color: 'red' } : {})"
            :cell-class-name="({ row }) => (row.runtime > 100 ? 'long' : '')"
          >
            <el-table-column prop="name" />
            <el-table-column prop="runtime" />
          </el-table>
        `,
        data() {
          return { testData: getTestData() }
        },
      })
      await doubleWait()
      const cell = () => getRows(wrapper)[0].findAll('td')[0]
      expect(cell().attributes('style')).toBeFalsy()

      wrapper.vm.testData[0].runtime = 200
      await doubleWait()
      expect(cell().attributes('style')).toContain('color: red')
      expect(cell().classes()).toContain('long')

      wrapper.vm.testData[0].runtime = 10
      await doubleWait()
      expect(cell().attributes('style') ?? '').not.toContain('color')
      expect(cell().classes()).not.toContain('long')
    })

    it('selection and expand columns', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table ref="table" :data="testData" row-key="id">
            <el-table-column type="selection" />
            <el-table-column type="expand">
              <template #default="{ row }">detail {{ row.name }}</template>
            </el-table-column>
            <el-table-column prop="name" />
          </el-table>
        `,
        data() {
          return { testData: getTestData() }
        },
      })
      await doubleWait()
      wrapper.vm.$refs.table.toggleRowSelection(wrapper.vm.testData[1], true)
      await doubleWait()
      const checkboxes = wrapper.findAll('.el-table__body-wrapper .el-checkbox')
      expect(checkboxes[1].classes()).toContain('is-checked')
      expect(checkboxes[0].classes()).not.toContain('is-checked')

      wrapper.vm.$refs.table.toggleRowExpansion(wrapper.vm.testData[0], true)
      await doubleWait()
      expect(wrapper.findAll('.el-table__expand-icon--expanded').length).toBe(1)
      expect(wrapper.find('.el-table__expanded-cell').text()).toBe(
        'detail Toy Story'
      )

      wrapper.vm.$refs.table.toggleRowExpansion(wrapper.vm.testData[0], false)
      await doubleWait()
      expect(wrapper.findAll('.el-table__expand-icon--expanded').length).toBe(0)
    })

    it('tree expand icon state', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData" row-key="id">
            <el-table-column prop="name" />
            <el-table-column prop="runtime" />
          </el-table>
        `,
        data() {
          const testData = getTestData()
          testData[1].children = [
            { id: 21, name: 'child 1', runtime: 1 },
            { id: 22, name: 'child 2', runtime: 2 },
          ]
          return { testData }
        },
      })
      await doubleWait()
      const icon = () => wrapper.find('.el-table__expand-icon')
      expect(icon().classes()).not.toContain('el-table__expand-icon--expanded')

      await icon().trigger('click')
      await doubleWait()
      expect(icon().classes()).toContain('el-table__expand-icon--expanded')
      expect(wrapper.findAll('.el-table__indent').length).toBe(2)

      await icon().trigger('click')
      await doubleWait()
      expect(icon().classes()).not.toContain('el-table__expand-icon--expanded')
    })

    it('span-method depending on row data', async () => {
      wrapper = mount({
        components: { ElTable, ElTableColumn },
        template: `
          <el-table :data="testData" :span-method="spanMethod">
            <el-table-column prop="name" />
            <el-table-column prop="director" />
            <el-table-column prop="runtime" />
          </el-table>
        `,
        data() {
          return { testData: getTestData() }
        },
        methods: {
          spanMethod({ row, columnIndex }) {
            if (row.merged && columnIndex === 0) return [1, 2]
            if (row.merged && columnIndex === 1) return [0, 0]
            return [1, 1]
          },
        },
      })
      await doubleWait()
      expect(getRows(wrapper)[0].findAll('td').length).toBe(3)

      wrapper.vm.testData[0].merged = true
      await doubleWait()
      const tds = getRows(wrapper)[0].findAll('td')
      expect(tds.length).toBe(2)
      expect(tds[0].attributes('colspan')).toBe('2')
      expect(tds[0].text()).toBe('Toy Story')
      expect(tds[1].text()).toBe('80')

      wrapper.vm.testData[0].merged = false
      await doubleWait()
      expect(getRows(wrapper)[0].findAll('td').length).toBe(3)
    })
  })
})
