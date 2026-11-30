import { computed, h, inject } from 'vue'
import { merge } from 'lodash-unified'
import { useNamespace } from '@element-plus/hooks'
import { hasOwn, isBoolean, isPropAbsent } from '@element-plus/utils'
import { getRowIdentity } from '../util'
import { TABLE_INJECTION_KEY } from '../tokens'
import useEvents from './events-helper'
import useStyles from './styles-helper'
import TdWrapper from './td-wrapper.vue'

import type { CSSProperties } from 'vue'
import type { TableBodyProps } from './defaults'
import type {
  DefaultRow,
  RenderRowData,
  Table,
  TableColumnCtx,
  TableProps,
  TreeNode,
} from '../table/defaults'
import type { TreeData } from '../store/tree'
import type { TableOverflowTooltipOptions } from '../util'

function useRender<T extends DefaultRow>(props: Partial<TableBodyProps<T>>) {
  const parent = inject(TABLE_INJECTION_KEY) as Table<T>
  const ns = useNamespace('table')
  const {
    handleDoubleClick,
    handleClick,
    handleContextMenu,
    handleMouseEnter,
    handleMouseLeave,
    handleCellMouseEnter,
    handleCellMouseLeave,
    tooltipContent,
    tooltipTrigger,
  } = useEvents(props)
  const {
    getRowStyle,
    getRowClass,
    getCellStyle,
    getCellClass,
    getSpan,
    getColspanRealWidth,
  } = useStyles(props)

  let displayIndex = -1

  // Per-cell values that must keep their identity between renders, so that a
  // cell whose inputs did not change skips its update when the body re-renders.
  // The caches are rebuilt on every body render from the entries still in use,
  // which keeps them bounded to the rendered cells and columns.
  let cellCache = new Map<string, CellCacheEntry<T>>()
  let prevCellCache = cellCache
  let columnCache = new Map<TableColumnCtx<T>, ColumnCacheEntry<T>>()
  let prevColumnCache = columnCache

  const resetRenderCache = () => {
    prevCellCache = cellCache
    cellCache = new Map()
    prevColumnCache = columnCache
    columnCache = new Map()
  }

  const getCellCacheEntry = (key: string): CellCacheEntry<T> => {
    // duplicated keys (e.g. a non unique `row-key`) must not share an entry
    if (cellCache.has(key)) return createCellCacheEntry()
    const entry = prevCellCache.get(key) ?? createCellCacheEntry()
    cellCache.set(key, entry)
    return entry
  }

  const createCellCacheEntry = (): CellCacheEntry<T> => {
    const entry: CellCacheEntry<T> = {
      row: undefined as unknown as T,
      tooltipOptions: undefined,
      style: undefined,
      onMouseenter: ($event: MouseEvent) =>
        handleCellMouseEnter(
          $event,
          entry.row,
          entry.tooltipOptions as TableOverflowTooltipOptions
        ),
    }
    return entry
  }

  // `renderCell` gets a copy of the column with the cell's own `realWidth`.
  // The copy is reused while the column is shallowly equal to it, and a new
  // copy is created as soon as any property of the column changes.
  const getColumnData = (column: TableColumnCtx<T>, realWidth: number) => {
    let entry = columnCache.get(column)
    if (!entry) {
      const prevEntry = prevColumnCache.get(column)
      entry =
        prevEntry && isShallowEqual(prevEntry.snapshot, column)
          ? prevEntry
          : { snapshot: Object.assign({}, column), copies: new Map() }
      columnCache.set(column, entry)
    }
    let columnData = entry.copies.get(realWidth)
    if (!columnData) {
      columnData = Object.assign({}, entry.snapshot, { realWidth })
      entry.copies.set(realWidth, columnData)
    }
    return columnData
  }

  const firstDefaultColumnIndex = computed(() => {
    return props.store?.states.columns.value.findIndex(
      ({ type }) => type === 'default'
    )
  })
  const getKeyOfRow = (row: T, index: number) => {
    const rowKey = (parent?.props as Partial<TableProps<T>>)?.rowKey
    if (rowKey) {
      return getRowIdentity(row, rowKey)
    }
    return index
  }
  const rowRender = (
    row: T,
    $index: number,
    treeRowData?: TreeNode,
    expanded = false
  ) => {
    const { tooltipEffect, tooltipOptions, store } = props
    const { indent, columns } = store!.states
    const rowClasses: string[] = []
    let display = true
    if (treeRowData) {
      rowClasses.push(ns.em('row', `level-${treeRowData.level}`))
      display = !!treeRowData.display
    }
    if ($index === 0) {
      displayIndex = -1
    }
    if (props.stripe && display) {
      displayIndex++
    }
    rowClasses.push(...getRowClass(row, $index, displayIndex))
    const displayStyle = display ? null : { display: 'none' }
    return h(
      'tr',
      {
        style: [displayStyle, getRowStyle(row, $index)],
        class: rowClasses,
        key: getKeyOfRow(row, $index),
        onDblclick: ($event: MouseEvent) => handleDoubleClick($event, row),
        onClick: ($event: PointerEvent) => handleClick($event, row),
        onContextmenu: ($event: PointerEvent) => handleContextMenu($event, row),
        onMouseenter: () => handleMouseEnter($index),
        onMouseleave: handleMouseLeave,
      },
      columns.value.map((column, cellIndex) => {
        const { rowspan, colspan } = getSpan(row, column, $index, cellIndex)
        if (!rowspan || !colspan) {
          return null
        }
        const columnData = getColumnData(
          column,
          getColspanRealWidth(columns.value, colspan, cellIndex)
        )
        const data: RenderRowData<T> = {
          store: store!,
          _self: props.context || parent!,
          column: columnData,
          row,
          $index,
          cellIndex,
          expanded,
        }
        if (cellIndex === firstDefaultColumnIndex.value && treeRowData) {
          data.treeNode = {
            indent: treeRowData.level && treeRowData.level * indent.value,
            level: treeRowData.level,
          }
          if (isBoolean(treeRowData.expanded)) {
            data.treeNode.expanded = treeRowData.expanded
            // 表明是懒加载
            if ('loading' in treeRowData) {
              data.treeNode.loading = treeRowData.loading
            }
            if ('noLazyChildren' in treeRowData) {
              data.treeNode.noLazyChildren = treeRowData.noLazyChildren
            }
          }
        }
        const baseKey = `${getKeyOfRow(row, $index)},${cellIndex}`
        const patchKey = columnData.columnKey || columnData.rawColumnKey || ''
        const key = `${patchKey}${baseKey}`
        const mergedTooltipOptions =
          column.showOverflowTooltip &&
          merge(
            {
              effect: tooltipEffect,
            },
            tooltipOptions,
            column.showOverflowTooltip
          )
        const cache = getCellCacheEntry(key)
        cache.row = row
        cache.tooltipOptions = mergedTooltipOptions
        const style = getCellStyle($index, cellIndex, row, column)
        if (!cache.style || !isShallowEqual(cache.style, style)) {
          cache.style = style
        }
        return h(
          TdWrapper,
          {
            style: cache.style,
            class: getCellClass($index, cellIndex, row, column, colspan - 1),
            key,
            rowspan,
            colspan,
            // everything the slot below reads from this render, so that the
            // cell updates when one of these changes and skips otherwise
            row,
            column: columnData,
            index: $index,
            expanded,
            treeNode: data.treeNode && getTreeNodeSignature(data.treeNode),
            onMouseenter: cache.onMouseenter,
            onMouseleave: handleCellMouseLeave,
          },
          {
            default: () => cellChildren(cellIndex, column, data),
            // the slot only depends on the props above (and on the reactive
            // state it reads itself), so it does not force an update
            $stable: true,
          }
        )
      })
    )
  }
  const cellChildren = <T extends DefaultRow>(
    _cellIndex: number,
    column: TableColumnCtx<T>,
    data: RenderRowData<T>
  ) => {
    return column.renderCell(data)
  }

  const wrappedRowRender = (row: T, $index: number) => {
    const store = props.store!
    const { isRowExpanded, assertRowKey } = store
    const { treeData, lazyTreeNodeMap, childrenColumnName, rowKey } =
      store.states
    const columns = store.states.columns.value
    const hasExpandColumn = columns.some(({ type }) => type === 'expand')
    if (hasExpandColumn) {
      const expanded = isRowExpanded(row)
      const tr = rowRender(row, $index, undefined, expanded)
      const renderExpanded = parent?.renderExpanded
      if (!renderExpanded) {
        console.error('[Element Error]renderExpanded is required.')
        return tr
      }

      // 在没设置时候避免 h 执行
      // 非保留模式且未展开时，直接返回
      // 使用二维数组包装，避免修改 $index
      const rows = [[tr]]

      // 仅在需要时创建展开行（保留模式或展开状态）
      if (parent.props.preserveExpandedContent || expanded) {
        rows[0].push(
          h(
            'tr',
            {
              key: `expanded-row__${tr.key as string}`,
              style: { display: expanded ? '' : 'none' },
            },
            [
              h(
                'td',
                {
                  colspan: columns.length,
                  class: `${ns.e('cell')} ${ns.e('expanded-cell')}`,
                },
                [renderExpanded({ row, $index, store, expanded })]
              ),
            ]
          )
        )
      }

      return rows
    } else if (Object.keys(treeData.value).length) {
      assertRowKey()
      // TreeTable 时，rowKey 必须由用户设定，不使用 getKeyOfRow 计算
      // 在调用 rowRender 函数时，仍然会计算 rowKey，不太好的操作
      const key = getRowIdentity(row, rowKey.value)
      let cur = treeData.value[key]
      let treeRowData: TreeNode | null = null
      if (cur) {
        treeRowData = {
          expanded: cur.expanded,
          level: cur.level,
          display: true,
          noLazyChildren: undefined as boolean | undefined,
          loading: undefined as boolean | undefined,
        }
        if (isBoolean(cur.lazy)) {
          if (treeRowData && isBoolean(cur.loaded) && cur.loaded) {
            treeRowData.noLazyChildren = !(cur.children && cur.children.length)
          }
          treeRowData.loading = cur.loading
        }
      }
      const tmp = [rowRender(row, $index, treeRowData ?? undefined)]
      // 渲染嵌套数据
      if (cur) {
        // currentRow 记录的是 index，所以还需主动增加 TreeTable 的 index
        let i = 0
        const traverse = (children: T[], parent: TreeData) => {
          if (!(children && children.length && parent)) return
          children.forEach((node) => {
            // 父节点的 display 状态影响子节点的显示状态
            const innerTreeRowData: Partial<Record<string, any>> = {
              display: parent.display && parent.expanded,
              level: parent.level! + 1,
              expanded: false,
              noLazyChildren: false,
              loading: false,
            }
            const childKey = getRowIdentity(node, rowKey.value)
            if (isPropAbsent(childKey)) {
              throw new Error('For nested data item, row-key is required.')
            }
            cur = { ...treeData.value[childKey] }
            // 对于当前节点，分成有无子节点两种情况。
            // 如果包含子节点的，设置 expanded 属性。
            // 对于它子节点的 display 属性由它本身的 expanded 与 display 共同决定。
            if (cur) {
              innerTreeRowData.expanded = cur.expanded
              // 懒加载的某些节点，level 未知
              cur.level = cur.level || innerTreeRowData.level
              cur.display = !!(cur.expanded && innerTreeRowData.display)
              if (isBoolean(cur.lazy)) {
                if (isBoolean(cur.loaded) && cur.loaded) {
                  innerTreeRowData.noLazyChildren = !(
                    cur.children && cur.children.length
                  )
                }
                innerTreeRowData.loading = cur.loading
              }
            }
            i++
            tmp.push(rowRender(node, $index + i, innerTreeRowData))
            if (cur) {
              const nodes =
                lazyTreeNodeMap.value[childKey] ||
                node[childrenColumnName.value]
              traverse(nodes, cur)
            }
          })
        }
        // 对于 root 节点，display 一定为 true
        cur.display = true
        const nodes =
          lazyTreeNodeMap.value[key] || row[childrenColumnName.value]
        traverse(nodes, cur)
      }
      return tmp
    } else {
      return rowRender(row, $index, undefined)
    }
  }

  return {
    resetRenderCache,
    wrappedRowRender,
    tooltipContent,
    tooltipTrigger,
  }
}

interface CellCacheEntry<T extends DefaultRow> {
  row: T
  tooltipOptions: TableOverflowTooltipOptions | false | undefined
  style: CSSProperties | undefined
  onMouseenter: ($event: MouseEvent) => void
}

interface ColumnCacheEntry<T extends DefaultRow> {
  snapshot: TableColumnCtx<T>
  copies: Map<number, TableColumnCtx<T>>
}

function isShallowEqual<O extends object>(a: O, b: O) {
  const keys = Object.keys(a) as (keyof O)[]
  if (keys.length !== Object.keys(b).length) return false
  return keys.every((key) => hasOwn(b, key as string) && a[key] === b[key])
}

function getTreeNodeSignature({
  indent,
  level,
  expanded,
  loading,
  noLazyChildren,
}: TreeNode) {
  return [indent, level, expanded, loading, noLazyChildren].join()
}

export default useRender
