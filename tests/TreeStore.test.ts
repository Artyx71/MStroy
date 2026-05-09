import { describe, it, expect, beforeEach } from 'vitest'
import { TreeStore } from '../src/store/TreeStore'
import type { TreeItem } from '../src/types'

const items: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

describe('TreeStore', () => {
  let store: TreeStore

  beforeEach(() => {
    store = new TreeStore(structuredClone(items))
  })

  it('getAll returns original array', () => {
    expect(store.getAll()).toHaveLength(8)
  })

  it('getItem returns correct item', () => {
    expect(store.getItem(1)?.label).toBe('Айтем 1')
    expect(store.getItem('91064cee')?.label).toBe('Айтем 2')
    expect(store.getItem(999)).toBeUndefined()
  })

  it('getChildren returns direct children only', () => {
    const children = store.getChildren(1)
    expect(children).toHaveLength(2)
    expect(children.map(c => c.id)).toEqual(expect.arrayContaining(['91064cee', 3]))
  })

  it('getChildren returns empty array for leaf', () => {
    expect(store.getChildren(7)).toEqual([])
  })

  it('getAllChildren returns all descendants', () => {
    const all = store.getAllChildren(1)
    expect(all.map(c => c.id)).toEqual(expect.arrayContaining(['91064cee', 3, 4, 5, 6, 7, 8]))
    expect(all).toHaveLength(7)
  })

  it('getAllChildren returns empty for leaf', () => {
    expect(store.getAllChildren(7)).toEqual([])
  })

  it('getAllParents returns chain from item to root', () => {
    const parents = store.getAllParents(7)
    expect(parents.map(p => p.id)).toEqual([7, 4, '91064cee', 1])
  })

  it('getAllParents for root returns only itself', () => {
    expect(store.getAllParents(1).map(p => p.id)).toEqual([1])
  })

  it('addItem adds to store', () => {
    store.addItem({ id: 99, parent: 1, label: 'Новый' })
    expect(store.getItem(99)?.label).toBe('Новый')
    expect(store.getChildren(1).map(c => c.id)).toContain(99)
    expect(store.getAll()).toHaveLength(9)
  })

  it('removeItem removes item and all descendants', () => {
    store.removeItem('91064cee')
    expect(store.getItem('91064cee')).toBeUndefined()
    expect(store.getItem(4)).toBeUndefined()
    expect(store.getItem(7)).toBeUndefined()
    expect(store.getChildren(1).map(c => c.id)).not.toContain('91064cee')
    expect(store.getAll()).toHaveLength(2)
  })

  it('updateItem updates data', () => {
    store.updateItem({ id: 3, parent: 1, label: 'Обновлён' })
    expect(store.getItem(3)?.label).toBe('Обновлён')
  })

  it('updateItem moves item to new parent', () => {
    store.updateItem({ id: 3, parent: '91064cee', label: 'Айтем 3' })
    expect(store.getChildren(1).map(c => c.id)).not.toContain(3)
    expect(store.getChildren('91064cee').map(c => c.id)).toContain(3)
  })
})
