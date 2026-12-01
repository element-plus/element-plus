// @ts-nocheck
import { nextTick, ref } from 'vue'
import { describe, expect, test, vi } from 'vitest'
import { NOOP } from '@element-plus/utils'
import { makeMountFunc } from '@element-plus/test-utils/make-mount'
import Tree from '../src/tree.vue'

import type {
  FilterMethod,
  TreeData,
  TreeKey,
  TreeNode,
  TreeNodeData,
  TreeOptionProps,
} from '../src/types'

let id = 1

const NODE_NUMBER = 5
const TREE_NODE_CLASS_NAME = '.el-tree-node'
const TREE_NODE_CONTENT_CLASS_NAME = '.el-tree-node__content'
const TREE_NODE_EXPAND_ICON_CLASS_NAME = '.el-tree-node__expand-icon'
const TREE_NODE_CHECKBOX_CLASS_NAME = '.el-checkbox__original'

const getUniqueId = () => id++

const createData = (
  maxDeep,
  maxChildren,
  minNodesNumber,
  deep = 1,
  disabled = false
) => {
  return Array.from({ length: minNodesNumber })
    .fill(deep)
    .map(() => {
      const id = getUniqueId()
      const childrenNumber =
        deep === maxDeep ? 0 : Math.round(Math.random() * maxChildren)
      return {
        id,
        disabled: disabled ? Math.random() > 0.7 : false,
        label: `node-${id}`,
        children: childrenNumber
          ? createData(maxDeep, maxChildren, childrenNumber, deep + 1, disabled)
          : [],
      }
    })
}

const data = createData(4, 30, NODE_NUMBER)

const _mount = makeMountFunc({
  components: {
    'el-tree': Tree,
  },
})

interface TreeProps {
  data?: TreeData
  emptyText?: string
  height?: number
  props?: TreeOptionProps
  highlightCurrent?: boolean
  showCheckbox?: boolean
  defaultCheckedKeys?: TreeKey[]
  checkStrictly?: boolean
  defaultExpandedKeys?: TreeKey[]
  indent?: number
  iconClass?: string
  expandOnClickNode?: boolean
  checkOnClickNode?: boolean
  checkOnClickLeaf?: boolean
  scrollbarAlwaysOn?: boolean
  currentNodeKey?: TreeKey
  filterMethod?: FilterMethod
}

interface TreeEvents {
  onNodeClick?: (nodeData?: TreeNodeData, node?: TreeNode) => void
  onNodeExpand?: (nodeData?: TreeNodeData, node?: TreeNode) => void
  onNodeCheck?: (
    nodeData?: TreeNodeData,
    checked?: {
      checkedKeys: TreeKey[]
      checkedNodes: TreeNodeData[]
      halfCheckedKeys: TreeKey[]
      halfCheckedNodes: TreeNodeData[]
    }
  ) => void
  onCurrentChange?: (nodeData?: TreeNodeData, node?: TreeNode) => void
  onNodeContextMenu?: (
    e?: Event,
    nodeData?: TreeNodeData,
    node?: TreeNode
  ) => void
}

const createTree = (
  options: {
    data?: () => TreeProps
    methods?: TreeEvents
    slots?: {
      default?: string
      empty?: string
    }
  } = {}
) => {
  const defaultSlot =
    (options.slots &&
      options.slots.default &&
      `<template #default="{node}">${options.slots.default}</template>`) ||
    ''
  const emptySlot =
    (options.slots &&
      options.slots.empty &&
      `<template #empty>${options.slots.empty}</template>`) ||
    ''
  const wrapper = _mount(
    `
      <el-tree
        ref="tree"
        :data="data"
        :empty-text="emptyText"
        :height="height"
        :props="props"
        :highlight-current="highlightCurrent"
        :show-checkbox="showCheckbox"
        :default-checked-keys="defaultCheckedKeys"
        :check-strictly="checkStrictly"
        :default-expanded-keys="defaultExpandedKeys"
        :indent="indent"
        :item-size="itemSize"
        :icon-class="iconClass"
        :expand-on-click-node="expandOnClickNode"
        :check-on-click-node="checkOnClickNode"
        :check-on-click-leaf="checkOnClickLeaf"
        :current-node-key="currentNodeKey"
        :filter-method="filterMethod"
        :scrollbar-always-on="scrollbarAlwaysOn"
        @node-click="onNodeClick"
        @node-drop="onNodeDrop"
        @node-expand="onNodeExpand"
        @check="onNodeCheck"
        @current-change="onCurrentChange"
        @node-contextmenu="onNodeContextMenu"
      >${defaultSlot}${emptySlot}</el-tree>
    `,
    {
      data() {
        return {
          data,
          emptyText: undefined,
          height: undefined,
          props: {
            children: 'children',
            label: 'label',
            disabled: 'disabled',
            value: 'id',
          },
          highlightCurrent: false,
          showCheckbox: false,
          defaultCheckedKeys: undefined,
          checkStrictly: false,
          defaultExpandedKeys: undefined,
          indent: 16,
          itemSize: 26,
          iconClass: undefined,
          expandOnClickNode: true,
          checkOnClickNode: false,
          checkOnClickLeaf: true,
          currentNodeKey: undefined,
          filterMethod: undefined,
          scrollbarAlwaysOn: undefined,
          ...(options.data && options.data()),
        }
      },
      methods: {
        onNodeClick: NOOP,
        onNodeDrop: NOOP,
        onNodeExpand: NOOP,
        onNodeCheck: NOOP,
        onCurrentChange: NOOP,
        onNodeContextMenu: NOOP,
        ...options.methods,
      },
    }
  )
  const treeWrapper = wrapper.findComponent(Tree)
  const vm = wrapper.vm as any
  return {
    wrapper,
    treeRef: vm.$refs.tree,
    vm,
    treeWrapper,
    treeVm: treeWrapper.vm as any,
  }
}

describe('Virtual Tree', () => {
  test('create', async () => {
    const { wrapper, treeVm } = createTree()
    await nextTick()
    expect(treeVm.flattenTree.length).toEqual(NODE_NUMBER)
    const iconWrapper = wrapper.find(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(iconWrapper.find('svg').exists()).toBeTruthy()
  })

  test('click node', async () => {
    const onNodeClick = vi.fn()
    const { wrapper, treeVm } = createTree({
      methods: {
        onNodeClick,
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    expect(onNodeClick).toBeCalled()
    expect(treeVm.flattenTree.length).toBeGreaterThanOrEqual(NODE_NUMBER)
  })

  test('getCurrentKey returns clicked node key in node-click event', async () => {
    const currentKeys: TreeKey[] = []
    const { wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'node-1',
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
        }
      },
      methods: {
        onNodeClick() {
          currentKeys.push(this.$refs.tree.getCurrentKey())
        },
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    await nodes[1].trigger('click')
    expect(currentKeys).toEqual(['1', '2'])
  })

  test('drop on node', async () => {
    const onNodeDrop = vi.fn()
    const { wrapper, treeVm } = createTree({
      methods: {
        onNodeDrop,
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('drop')
    expect(onNodeDrop).toBeCalled()
    expect(treeVm.flattenTree.length).toBeGreaterThanOrEqual(NODE_NUMBER)
  })

  test('emptyText', async () => {
    const emptyText = '暂无数据'
    const { wrapper } = createTree({
      data() {
        return {
          emptyText,
          data: [],
        }
      },
    })
    await nextTick()
    expect(wrapper.find('.el-tree__empty-text').text()).toBe(emptyText)
  })

  test('render slot empty', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          data: [],
        }
      },
      slots: {
        empty: `<div class="empty-slot-wrapper">empty</div>`,
      },
    })
    await nextTick()
    expect(wrapper.find('.empty-slot-wrapper').exists()).toBeTruthy()
  })

  test('height', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          height: 300,
        }
      },
    })
    await nextTick()
    const el = wrapper.find('.el-tree-virtual-list').element as any
    expect(el.style.height).toBe('300px')
  })

  test('item-size', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          itemSize: 40,
        }
      },
    })
    await nextTick()
    const node = wrapper.find('.el-tree-node').element
    const content = wrapper.find('.el-tree-node__content').element
    expect(node.style.height).toBe('40px')
    expect(content.style.height).toBe('40px')
  })

  test('props', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          data: [
            {
              key: '1',
              text: 'node-1',
              readonly: false,
              sub: [
                {
                  key: '1-1',
                  text: 'node-1-1',
                  readonly: false,
                },
              ],
            },
            {
              key: '2',
              text: 'node-2',
              readonly: false,
              sub: [
                {
                  key: '2-1',
                  text: 'node-2-1',
                },
                {
                  key: '2-2',
                  text: 'node-2-2',
                  readonly: true,
                },
              ],
            },
          ],
          props: {
            value: 'key',
            label: 'text',
            disabled: 'readonly',
            children: 'sub',
          },
        }
      },
    })
    await nextTick()
    let nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    // test props.label
    expect(nodes[0].text()).toBe('node-1')
    expect(nodes[1].text()).toBe('node-2')
    // expand node-2
    await nodes[1].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    // test props.children
    expect(nodes[2].text()).toBe('node-2-1')
    expect(nodes[3].text()).toBe('node-2-2')
    // test props.disabled
    expect(nodes[3].classes()).not.toContain('is-focusable')
  })

  test('highlightCurrent', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          highlightCurrent: true,
        }
      },
    })
    await nextTick()
    expect(wrapper.classes()).toContain('el-tree--highlight-current')
  })

  test('showCheckbox', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          showCheckbox: true,
        }
      },
    })
    await nextTick()
    expect(wrapper.find('.el-checkbox').exists()).toBeTruthy()
    // expand all nodes
    let nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[1].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[4].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes.length).toBe(8)
    // When node-1 is checked, all child nodes should be checked
    await nodes[0].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(7)
    // When cancel node-1 checked, all child nodes should not be checked
    await nodes[0].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(0)
    // When node-1-1 is checked, node-1-1-1 and node-1-1-2 should be checked
    await nodes[1].find('.el-checkbox').trigger('click')
    expect(
      wrapper
        .findAll(`${TREE_NODE_CLASS_NAME}.is-checked`)
        .map((el) => el.text())
        .toString()
    ).toBe(['node-1-1', 'node-1-1-1', 'node-1-1-2'].toString())
    // When cancel node-1-1, node-1-1-1 and node-1-1-2 should not be checked
    await nodes[1].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(0)
    // When node-1-1-1 is checked, node-1 and node-1-1 should be indeterminate
    await nodes[2].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(1)
    expect(wrapper.findAll('.el-checkbox .is-indeterminate').length).toBe(2)
    // When node-1-1-1 and node-1-1-2 are checked, node-1-1 should be checked, node-1 should be indeterminate
    await nodes[3].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(3)
    expect(wrapper.findAll('.el-checkbox .is-indeterminate').length).toBe(1)
    await nodes[3].find('.el-checkbox').trigger('click')
    await nodes[2].find('.el-checkbox').trigger('click')
    // test one leaf node
    // When node-1-2-1 is checked, node-1-2 should be checked
    await nodes[5].find('.el-checkbox').trigger('click')
    expect(
      wrapper
        .findAll(`${TREE_NODE_CLASS_NAME}.is-checked`)
        .map((el) => el.text())
        .toString()
    ).toBe(['node-1-2', 'node-1-2-1'].toString())
    // cancel node-1-2-1, node-1-2 should not be checked
    await nodes[5].find('.el-checkbox').trigger('click')
    expect(wrapper.findAll('.el-checkbox.is-checked').length).toBe(0)
    expect(wrapper.findAll('.el-checkbox .is-indeterminate').length).toBe(0)
  })

  test('should correctly handle checkbox state when disabled nodes exist', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          showCheckbox: true,
          height: 400,
          defaultExpandedKeys: ['1', '1-1', '1-2', '1-3'],
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                      disabled: true,
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                  disabled: true,
                  children: [
                    {
                      id: '1-3-1',
                      label: 'node-1-3-1',
                    },
                    {
                      id: '1-3-2',
                      label: 'node-1-3-2',
                    },
                  ],
                },
              ],
            },
          ],
        }
      },
    })

    await nextTick()
    expect(treeRef.getCheckedKeys()).toHaveLength(0)

    let nodes = wrapper.findAll(TREE_NODE_CHECKBOX_CLASS_NAME)
    await nodes[0].trigger('click')
    expect(treeRef.getCheckedKeys()).toEqual([
      '1-1-1',
      '1-2',
      '1-2-1',
      '1-3',
      '1-3-1',
      '1-3-2',
    ])
    nodes = wrapper.findAll(TREE_NODE_CHECKBOX_CLASS_NAME)
    await nodes[1].trigger('click')
    expect(treeRef.getCheckedKeys()).toEqual([
      '1-2',
      '1-2-1',
      '1-3',
      '1-3-1',
      '1-3-2',
    ])

    nodes = wrapper.findAll(TREE_NODE_CHECKBOX_CLASS_NAME)
    await nodes[0].trigger('click')
    expect(treeRef.getCheckedKeys()).toEqual([
      '1-2',
      '1-2-1',
      '1-3',
      '1-3-1',
      '1-3-2',
      '1-1-1',
    ])
  })

  test('showCheckbox checkOnClickLeaf', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          showCheckbox: true,
          checkOnClickLeaf: true,
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
        }
      },
    })
    await nextTick()
    expect(treeRef.getCheckedKeys()).toHaveLength(0)
    let nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[1].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)

    expect(nodes).toHaveLength(7)
    await nodes[2].trigger('click')
    expect(treeRef.getCheckedKeys().toString()).toBe(['1-1-1'].toString())
    await nodes[3].trigger('click')
    expect(nodes).toHaveLength(7)
    expect(treeRef.getCheckedKeys().toString()).toBe(
      ['1-1-1', '1-1-2', '1-1'].toString()
    )
  })

  test('showCheckbox :checkOnClickLeaf="false"', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          showCheckbox: true,
          checkOnClickLeaf: false,
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
        }
      },
    })
    await nextTick()
    expect(treeRef.getCheckedKeys()).toHaveLength(0)
    let nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[1].trigger('click')
    nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)

    expect(nodes).toHaveLength(7)
    await nodes[2].trigger('click')
    expect(treeRef.getCheckedKeys()).toHaveLength(0)
  })

  test('defaultCheckedKeys', async () => {
    const { treeRef } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          defaultCheckedKeys: ['1-1-1', '1-1-2'],
          showCheckbox: true,
        }
      },
    })
    await nextTick()
    // node-1-1 should be checked
    expect(treeRef.getCheckedKeys().length).toBe(3)
    // node-1-1 should be indeterminate
    expect(treeRef.getHalfCheckedKeys().length).toBe(1)
  })

  test('checkStrictly', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          defaultCheckedKeys: ['1-1-1', '1-1-2'],
          showCheckbox: true,
          checkStrictly: true,
        }
      },
    })
    await nextTick()
    // node-1-1 should not be checked
    expect(treeRef.getCheckedKeys().length).toBe(2)
    // node-1-1 should not be indeterminate
    expect(treeRef.getHalfCheckedKeys().length).toBe(0)
    // manual
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].find('.el-checkbox').trigger('click')
    expect(treeRef.getCheckedKeys().length).toBe(3)
  })

  test('defaultExpandedKeys', async () => {
    const defaultExpandedKeys = ref([])
    const { wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          defaultExpandedKeys,
        }
      },
    })
    await nextTick()
    defaultExpandedKeys.value = ['1']
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes.length).toBe(5)
  })

  test('defaultExpandedKeys change should update expand icon state', async () => {
    const defaultExpandedKeys = ref<string[]>([])
    const { wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          defaultExpandedKeys,
        }
      },
    })
    await nextTick()
    let expandIcons = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(expandIcons.length).toBe(2)
    expect(expandIcons[0].classes()).not.toContain('expanded')
    defaultExpandedKeys.value = ['1']
    await nextTick()
    expandIcons = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(expandIcons[0].classes()).toContain('expanded')
    defaultExpandedKeys.value = []
    await nextTick()
    expandIcons = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(expandIcons[0].classes()).not.toContain('expanded')
  })

  test('defaultExpandedKeys with child key should expand parent nodes', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    { id: '1-1-1', label: 'node-1-1-1' },
                    { id: '1-1-2', label: 'node-1-1-2' },
                  ],
                },
                { id: '1-2', label: 'node-1-2' },
                { id: '1-3', label: 'node-1-3' },
              ],
            },
            { id: '2', label: 'node-2' },
          ],
          defaultExpandedKeys: ['1-1-1'],
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes.length).toBe(7)
    const expandIcons = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(expandIcons[0].classes()).toContain('expanded')
    expect(expandIcons[1].classes()).toContain('expanded')
  })

  test('setExpandedKeys', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                      children: [
                        {
                          id: '1-1-1-1',
                          label: 'node-1-1-1-1',
                        },
                        {
                          id: '1-1-1-2',
                          label: 'node-1-1-1-2',
                        },
                      ],
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
              children: [
                {
                  id: '2-1',
                  label: 'node-2-1',
                  children: [
                    {
                      id: '2-1-1',
                      label: 'node-2-1-1',
                    },
                    {
                      id: '2-1-2',
                      label: 'node-2-1-2',
                    },
                  ],
                },
              ],
            },
          ],
        }
      },
    })
    await nextTick()
    treeRef.setExpandedKeys(['1-1'])
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes.length).toBe(5)
  })

  test('indent', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          indent: 20,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          defaultExpandedKeys: ['1'],
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    const node = nodes[1].element.querySelector(
      TREE_NODE_CONTENT_CLASS_NAME
    ) as any
    expect(node.style.paddingLeft).toBe('20px')
  })

  test('expandOnClickNode', async () => {
    const onNodeExpand = vi.fn()
    const { wrapper } = createTree({
      data() {
        return {
          expandOnClickNode: false,
        }
      },
      methods: {
        onNodeExpand,
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    expect(onNodeExpand).not.toHaveBeenCalled()
    await nodes[0].find(TREE_NODE_EXPAND_ICON_CLASS_NAME).trigger('click')
    expect(onNodeExpand).toHaveBeenCalled()
  })

  test('checkOnClickNode', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          showCheckbox: true,
          expandOnClickNode: false,
          checkOnClickNode: true,
          checkStrictly: true,
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    await nodes[0].trigger('click')
    expect(treeRef.getCheckedKeys().toString()).toBe([1].toString())
  })

  test('currentNodeKey', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          currentNodeKey: '2',
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes[1].classes()).toContain('is-current')
  })

  test('currentNodeKey with zero key', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          currentNodeKey: 0,
          data: [
            {
              id: 0,
              label: 'node-0',
            },
          ],
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes[0].classes()).toContain('is-current')
    expect(treeRef.getCurrentKey()).toBe(0)
    expect(treeRef.getCurrentNode()).toMatchObject({
      id: 0,
      label: 'node-0',
    })
  })

  test('currentNodeKey with empty string key', async () => {
    const { wrapper, treeRef } = createTree({
      data() {
        return {
          currentNodeKey: '',
          data: [
            {
              id: '',
              label: 'empty',
            },
          ],
        }
      },
    })
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes[0].classes()).toContain('is-current')
    expect(treeRef.getCurrentKey()).toBe('')
    expect(treeRef.getCurrentNode()).toMatchObject({
      id: '',
      label: 'empty',
    })
  })

  test('customNodeClass', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'node-1',
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          props: {
            value: 'id',
            label: 'label',
            children: 'children',
            class: (data) => (data.id === '1' ? 'is-test' : ''),
          },
        }
      },
    })
    await nextTick()
    const currentNodeLabelWrapper = wrapper.find(
      '.is-test .el-tree-node__label'
    )
    expect(currentNodeLabelWrapper.text()).toEqual('node-1')
  })

  test('custom node content', async () => {
    const { wrapper } = createTree({
      slots: {
        default: `<div class="custom-tree-node-content">cc {{node.label}}</div>`,
      },
    })
    await nextTick()
    expect(wrapper.find('.custom-tree-node-content').text()).toBe('cc node-1')
  })

  test('scrollbar-always-on', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          scrollbarAlwaysOn: true,
        }
      },
    })
    const el = wrapper.find('.el-virtual-scrollbar.always-on')
    expect(el.exists()).toBe(true)
  })

  test('filter', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          currentNodeKey: '2',
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
                {
                  id: '1-3',
                  label: 'node-1-3',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          filterMethod(query: string, node: TreeNodeData) {
            return node.label.includes(query)
          },
        }
      },
    })
    await nextTick()
    treeRef.filter('node-1-1-1')
    await nextTick()
    const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
    expect(nodes.map((node) => node.text()).toString()).toBe(
      ['node-1', 'node-1-1', 'node-1-1-1'].toString()
    )
    expect(wrapper.findAll('.expanded').length).toBe(2)
  })

  test('filter clear should restore pre-filter expanded state', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                    },
                  ],
                },
                {
                  id: '1-2',
                  label: 'node-1-2',
                  children: [
                    {
                      id: '1-2-1',
                      label: 'node-1-2-1',
                    },
                  ],
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
              children: [
                {
                  id: '2-1',
                  label: 'node-2-1',
                },
              ],
            },
          ],
          filterMethod(query: string, node: TreeNodeData) {
            return node.label.includes(query)
          },
        }
      },
    })
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(0)

    // Filter expands matching path
    treeRef.filter('node-1-1-1')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-1-1',
      'node-1-1-1',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(2)

    // Subsequent non-empty filter keeps original pre-filter snapshot
    treeRef.filter('node-1-2-1')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-1-2',
      'node-1-2-1',
    ])

    // Clearing filter collapses back to initial state
    treeRef.filter('')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(0)
  })

  test('filter clear should preserve defaultExpandedKeys and handle empty query directly', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          defaultExpandedKeys: ['2'],
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
              children: [
                {
                  id: '2-1',
                  label: 'node-2-1',
                },
              ],
            },
          ],
          filterMethod(query: string, node: TreeNodeData) {
            return node.label.includes(query)
          },
        }
      },
    })
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
      'node-2-1',
    ])

    // Calling filter('') directly should not expand node-1
    treeRef.filter('')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
      'node-2-1',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(1)

    // Filter to a non-matching query then clear should restore defaultExpandedKeys
    treeRef.filter('not-found')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).length).toBe(0)

    treeRef.filter('')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
      'node-2-1',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(1)
  })

  test('filter clear should still respect custom filterMethod hiding nodes on empty query', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'hidden-child',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
            },
          ],
          filterMethod(query: string, node: TreeNodeData) {
            if (node.label === 'hidden-child') return false
            return node.label.includes(query)
          },
        }
      },
    })
    await nextTick()
    treeRef.filter('node-1')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
    ])

    treeRef.filter('')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(0)
    // Expand icon on node-1 should still be hidden since its only child is filtered out
    expect(
      wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)[0].classes()
    ).toContain('is-hidden')
  })

  test('setExpandedKeys during filter should not be overwritten on filter clear', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
              children: [
                {
                  id: '2-1',
                  label: 'node-2-1',
                },
              ],
            },
          ],
          filterMethod(query: string, node: TreeNodeData) {
            return node.label.includes(query)
          },
        }
      },
    })
    await nextTick()
    treeRef.filter('node-1-1')
    await nextTick()
    treeRef.setExpandedKeys(['2'])
    treeRef.filter('')
    await nextTick()
    expect(wrapper.findAll(TREE_NODE_CLASS_NAME).map((n) => n.text())).toEqual([
      'node-1',
      'node-2',
      'node-2-1',
    ])
    expect(wrapper.findAll('.expanded').length).toBe(1)
  })

  describe('events', () => {
    test('current-change', async () => {
      const onCurrentChange = vi.fn()
      const { wrapper, vm, treeVm } = createTree({
        methods: {
          onCurrentChange,
        },
      })
      await nextTick()
      await wrapper.find(TREE_NODE_CLASS_NAME).trigger('click')
      expect(onCurrentChange).toHaveBeenCalledTimes(1)
      expect(onCurrentChange).toHaveBeenCalledWith(
        vm.data[0],
        treeVm.flattenTree[0]
      )
    })
    test('check', async () => {
      const onNodeCheck = vi.fn()
      const { wrapper } = createTree({
        data() {
          return {
            showCheckbox: true,
            defaultExpandedKeys: ['1-1', '1'],
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
        methods: {
          onNodeCheck,
        },
      })
      await nextTick()
      const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
      await nodes[2].find('.el-checkbox').trigger('click')
      expect(onNodeCheck).toHaveBeenCalledTimes(1)
      expect(onNodeCheck).toHaveBeenCalledWith(
        { id: '1-1-1', label: 'node-1-1-1' },
        {
          checkedKeys: ['1-1-1'],
          checkedNodes: [{ id: '1-1-1', label: 'node-1-1-1' }],
          halfCheckedKeys: ['1-1', '1'],
          halfCheckedNodes: [
            {
              children: [
                { id: '1-1-1', label: 'node-1-1-1' },
                { id: '1-1-2', label: 'node-1-1-2' },
              ],
              id: '1-1',
              label: 'node-1-1',
            },
            {
              children: [
                {
                  children: [
                    { id: '1-1-1', label: 'node-1-1-1' },
                    { id: '1-1-2', label: 'node-1-1-2' },
                  ],
                  id: '1-1',
                  label: 'node-1-1',
                },
                {
                  children: [{ id: '1-2-1', label: 'node-1-2-1' }],
                  id: '1-2',
                  label: 'node-1-2',
                },
                { id: '1-3', label: 'node-1-3' },
              ],
              id: '1',
              label: 'node-1',
            },
          ],
        }
      )
    })
    test('context-menu', async () => {
      const onNodeContextMenu = vi.fn()
      const { wrapper } = createTree({
        methods: {
          onNodeContextMenu,
        },
      })
      await nextTick()
      await wrapper.find(TREE_NODE_CLASS_NAME).trigger('contextmenu')
      expect(onNodeContextMenu).toHaveBeenCalledTimes(1)
    })
  })

  describe('methods', () => {
    test('getChecked', async () => {
      const { treeRef } = createTree({
        data() {
          return {
            showCheckbox: true,
            defaultCheckedKeys: ['1-1-2'],
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      const checkedKeys = treeRef.getCheckedKeys()
      const checkedNodes = treeRef.getCheckedNodes()
      const halfCheckedKeys = treeRef.getHalfCheckedKeys()
      const halfCheckedNodes = treeRef.getHalfCheckedNodes()
      expect(checkedKeys.toString()).toBe(['1-1-2'].toString())
      expect(checkedNodes.map((node) => node.id).toString()).toBe(
        ['1-1-2'].toString()
      )
      expect(halfCheckedKeys.toString()).toBe(['1-1', '1'].toString())
      expect(halfCheckedNodes.map((node) => node.id).toString()).toBe(
        ['1-1', '1'].toString()
      )
    })

    test('setCheckedKeys', async () => {
      const { treeRef, wrapper } = createTree({
        data() {
          return {
            showCheckbox: true,
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      treeRef.setCheckedKeys(['1-1'])
      await nextTick()
      const checkedKeys = treeRef.getCheckedKeys()
      const halfCheckedKeys = treeRef.getHalfCheckedKeys()
      expect(checkedKeys.toString()).toBe(['1-1', '1-1-1', '1-1-2'].toString())
      expect(halfCheckedKeys.toString()).toBe(['1'].toString())

      const allCheckedKeys = [
        '1',
        '1-1',
        '1-1-1',
        '1-1-2',
        '1-2',
        '1-2-1',
        '1-3',
      ]
      treeRef.setCheckedKeys(['1'])
      await nextTick()
      expect(treeRef.getCheckedKeys()).toEqual(allCheckedKeys)

      treeRef.setCheckedKeys([])
      await nextTick()
      expect(treeRef.getCheckedKeys()).toHaveLength(0)

      await wrapper.find(TREE_NODE_CHECKBOX_CLASS_NAME).trigger('click')
      expect(treeRef.getCheckedKeys()).toEqual(allCheckedKeys)
    })

    test('setChecked', async () => {
      const { treeRef } = createTree({
        data() {
          return {
            showCheckbox: true,
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      treeRef.setChecked('1-1', true)
      const checkedKeys = treeRef.getCheckedKeys()
      const halfCheckedKeys = treeRef.getHalfCheckedKeys()
      expect(checkedKeys.toString()).toBe(['1-1', '1-1-1', '1-1-2'].toString())
      expect(halfCheckedKeys.toString()).toBe(['1'].toString())
    })

    test('should respect deep option when calling setChecked in checkStrictly mode', async () => {
      const { treeRef } = createTree({
        data() {
          return {
            showCheckbox: true,
            checkStrictly: true,
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()

      treeRef.setChecked('1-1', true)
      expect(treeRef.getCheckedKeys()).toEqual(['1-1'])

      treeRef.setChecked('1-1', true, true)
      expect(treeRef.getCheckedKeys()).toEqual(['1-1', '1-1-1', '1-1-2'])
    })

    test('getCurrent', async () => {
      const { treeRef, wrapper } = createTree({
        data() {
          return {
            defaultExpandedKeys: ['1', '1-1'],
            data: [
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
      await nodes[2].trigger('click')
      expect(treeRef.getCurrentNode()).toMatchObject({
        id: '1-1-1',
        label: 'node-1-1-1',
      })
      expect(treeRef.getCurrentKey()).toBe('1-1-1')
      treeRef.setCurrentKey('1-1-2')
      expect(treeRef.getCurrentNode()).toMatchObject({
        id: '1-1-2',
        label: 'node-1-1-2',
      })
      expect(treeRef.getCurrentKey()).toBe('1-1-2')
    })

    test('setCurrentKey', async () => {
      const { treeRef, wrapper } = createTree({
        data() {
          return {
            data: [
              {
                id: 0,
                label: 'node-0',
              },
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      treeRef.setCurrentKey(0)
      await nextTick()
      const currentKeys = treeRef.getCurrentKey()
      const nodes = wrapper.findAll(TREE_NODE_CLASS_NAME)
      expect(currentKeys).toBe(0)
      expect(nodes[0].classes()).toContain('is-current')
    })
    test('scrollToNode', async () => {
      const { treeVm } = createTree({
        data() {
          return {
            data: [
              {
                id: 0,
                label: 'node-0',
              },
              {
                id: '1',
                label: 'node-1',
                children: [
                  {
                    id: '1-1',
                    label: 'node-1-1',
                    children: [
                      {
                        id: '1-1-1',
                        label: 'node-1-1-1',
                      },
                      {
                        id: '1-1-2',
                        label: 'node-1-1-2',
                      },
                    ],
                  },
                  {
                    id: '1-2',
                    label: 'node-1-2',
                    children: [
                      {
                        id: '1-2-1',
                        label: 'node-1-2-1',
                      },
                    ],
                  },
                  {
                    id: '1-3',
                    label: 'node-1-3',
                  },
                ],
              },
              {
                id: '2',
                label: 'node-2',
              },
            ],
          }
        },
      })
      await nextTick()
      const scrollToItem = vi.spyOn(treeVm.listRef, 'scrollToItem')
      treeVm.scrollToNode('22', 'start')
      expect(scrollToItem).not.toHaveBeenCalled()
      treeVm.scrollToNode('1', 'start')
      expect(scrollToItem).toHaveBeenCalledWith(1, 'start')
    })
    test('scrollTo', async () => {
      const { treeVm } = createTree()
      await nextTick()
      const scrollTo = vi.spyOn(treeVm.listRef, 'scrollTo')
      treeVm.scrollTo(100)
      expect(scrollTo).toHaveBeenCalledWith(100)
    })
  })

  test('icon display should be normal when expanding nodes using setExpandedKeys', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          height: 400,
          data: [
            {
              id: '1',
              label: 'node-1',
              children: [
                {
                  id: '1-1',
                  label: 'node-1-1',
                  children: [
                    {
                      id: '1-1-1',
                      label: 'node-1-1-1',
                      children: [
                        {
                          id: '1-1-1-1',
                          label: 'node-1-1-1-1',
                        },
                        {
                          id: '1-1-1-2',
                          label: 'node-1-1-1-2',
                        },
                      ],
                    },
                    {
                      id: '1-1-2',
                      label: 'node-1-1-2',
                    },
                  ],
                },
              ],
            },
            {
              id: '2',
              label: 'node-2',
              children: [
                {
                  id: '2-1',
                  label: 'node-2-1',
                  children: [
                    {
                      id: '2-1-1',
                      label: 'node-2-1-1',
                    },
                    {
                      id: '2-1-2',
                      label: 'node-2-1-2',
                    },
                  ],
                },
              ],
            },
          ],
        }
      },
    })
    await nextTick()
    const firstTreeNode = wrapper.find(TREE_NODE_CLASS_NAME)
    await firstTreeNode.trigger('click')
    const firstExpandedNodes = wrapper.findAll('.expanded')
    expect(firstExpandedNodes.length).toBe(1)
    treeRef.setExpandedKeys(['2-1'])
    await nextTick()
    const secondExpandedNodes = wrapper.findAll('.expanded')
    expect(secondExpandedNodes.length).toBe(2)
  })

  test('call collapseNode/expandNode icon status error', async () => {
    const { treeRef, wrapper } = createTree({
      data() {
        return {
          expandOnClickNode: false,
          highlightCurrent: true,
          data: [
            {
              id: '1',
              label: 'Level one 1',
              children: [
                {
                  id: '1-1',
                  label: 'Level two 1-1',
                },
              ],
            },
          ],
        }
      },
      methods: {
        toggleExpand(node) {
          if (node.expanded) {
            treeRef.collapseNode(node)
          } else {
            treeRef.expandNode(node)
          }
        },
      },
      slots: {
        default: `<div class='dblclick-node' @dblclick="toggleExpand(node)">{{ node.label }}</div>`,
      },
    })

    await nextTick()
    const dblclickNode = wrapper.find('.dblclick-node')

    await dblclickNode.trigger('dblclick')
    await nextTick()
    const iconWrapper = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(iconWrapper.length).toBe(2)
    expect(iconWrapper[0].classes()).toContain('expanded')

    await dblclickNode.trigger('dblclick')
    await nextTick()
    const iconWrapper1 = wrapper.findAll(TREE_NODE_EXPAND_ICON_CLASS_NAME)
    expect(iconWrapper1.length).toBe(1)
    expect(iconWrapper1[0].classes()).not.toContain('expanded')
  })

  test('default slot. node.expanded value', async () => {
    const { wrapper } = createTree({
      data() {
        return {
          data: [
            {
              id: '1',
              label: 'Level one 1',
              children: [
                {
                  id: '1-1',
                  label: 'Level two 1-1',
                },
              ],
            },
          ],
        }
      },
      slots: {
        default: `<div class='node'>{{ node.expanded ? '1' : '2' }}</div>`,
      },
    })

    await nextTick()
    const nodeDiv = wrapper.find('.node')
    expect(nodeDiv.text()).toBe('2')

    await nodeDiv.trigger('click')
    await nextTick()
    expect(nodeDiv.text()).toBe('1')

    await nodeDiv.trigger('click')
    await nextTick()
    expect(nodeDiv.text()).toBe('2')
  })
})
