import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TreeTable from '../src/components/TreeTable.vue'

vi.mock('ag-grid-vue3', () => ({
  AgGridVue: {
    name: 'AgGridVue',
    template: '<div class="ag-grid-mock" />',
    props: ['rowData', 'columnDefs', 'treeData', 'getDataPath'],
  },
}))

vi.mock('ag-grid-enterprise', () => ({
  AllEnterpriseModule: {},
  ModuleRegistry: { registerModules: vi.fn() },
}))

vi.mock('ag-grid-community/styles/ag-grid.css', () => ({}))
vi.mock('ag-grid-community/styles/ag-theme-alpine.css', () => ({}))

describe('TreeTable', () => {
  it('renders mode bar', () => {
    const wrapper = mount(TreeTable)
    expect(wrapper.find('.mode-bar').text()).toBe('Режим: просмотр')
  })

  it('renders ag-grid', () => {
    const wrapper = mount(TreeTable)
    expect(wrapper.find('.ag-grid-mock').exists()).toBe(true)
  })

  it('passes treeData prop', () => {
    const wrapper = mount(TreeTable)
    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    expect(grid.props('treeData')).toBe(true)
  })

  it('passes rowData with 8 items', () => {
    const wrapper = mount(TreeTable)
    const grid = wrapper.findComponent({ name: 'AgGridVue' })
    expect((grid.props('rowData') as unknown[]).length).toBe(8)
  })
})
