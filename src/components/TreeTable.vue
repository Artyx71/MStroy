<script setup lang="ts">
    import { AgGridVue } from 'ag-grid-vue3'
    import { AllEnterpriseModule, ModuleRegistry } from 'ag-grid-enterprise'
    import type { ColDef, GetDataPath, ICellRendererParams } from 'ag-grid-community'

    import { TreeStore } from '../store/TreeStore'
    import type { TreeItem } from '../types'

    import 'ag-grid-community/styles/ag-grid.css'
    import 'ag-grid-community/styles/ag-theme-alpine.css'

    ModuleRegistry.registerModules([AllEnterpriseModule])

    const items: TreeItem[] = [
    { id: 1,          parent: null,       label: 'Айтем 1' },
    { id: '91064cee', parent: 1,          label: 'Айтем 2' },
    { id: 3,          parent: 1,          label: 'Айтем 3' },
    { id: 4,          parent: '91064cee', label: 'Айтем 4' },
    { id: 5,          parent: '91064cee', label: 'Айтем 5' },
    { id: 6,          parent: '91064cee', label: 'Айтем 6' },
    { id: 7,          parent: 4,          label: 'Айтем 7' },
    { id: 8,          parent: 4,          label: 'Айтем 8' },
    ]

    const store = new TreeStore(items)

    const getDataPath: GetDataPath = (data: TreeItem) =>
    store.getAllParents(data.id).reverse().map(p => String(p.id))

    function categoryRenderer(params: ICellRendererParams)
    {
    return params.node.group ? '<b>Группа</b>' : 'Элемент'
    }

    const columnDefs: ColDef[] = [
    {
        headerName: '№ п\\п',
        valueGetter: params => params.node ? params.node.rowIndex! + 1 : '',
        width: 120,
    },
    {
        headerName: 'Наименование',
        field: 'label',
        flex: 1,
        cellStyle: params => params.node?.group ? { fontWeight: 'bold' } : null,
    },
    ]

    const popupParent = document.body

    const autoGroupColumnDef: ColDef = {
    headerName: 'Категория',
    minWidth: 200,
    flex: 1,
    cellRendererParams: {
        suppressCount: true,
        innerRenderer: categoryRenderer,
    },
    }
</script>

<template>
    <div class="wrapper">
        <div class="mode-bar">Режим: просмотр</div>
        <ag-grid-vue
            class="ag-theme-alpine"
            style="width: 100%; height: 500px"
            :row-data="store.getAll()"
            :column-defs="columnDefs"
            :auto-group-column-def="autoGroupColumnDef"
            :default-col-def="{ resizable: true }"
            :tree-data="true"
            :get-data-path="getDataPath"
            :group-default-expanded="-1"
            :popup-parent="popupParent"
        />
    </div>
</template>

<style scoped>
    .wrapper
    {
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    overflow: hidden;
    font-family: sans-serif;
    }

    .mode-bar
    {
    padding: 8px 16px;
    color: #1976d2;
    font-size: 14px;
    border-bottom: 1px solid #e0e0e0;
    }
</style>
