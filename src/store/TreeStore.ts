import type { ItemId, TreeItem } from '../types';

export class TreeStore {
  private items: TreeItem[]
  private itemMap: Map<ItemId, TreeItem>
  private childrenMap: Map<ItemId | null, ItemId[]>

  constructor(items: TreeItem[]) {
    this.items = items
    this.itemMap = new Map()
    this.childrenMap = new Map()

    for (const item of items) {
      this.itemMap.set(item.id, item)
      if (!this.childrenMap.has(item.parent)) {
        this.childrenMap.set(item.parent, [])
      }
      this.childrenMap.get(item.parent)!.push(item.id)
    }
  }

  getAll(): TreeItem[] {
    return this.items
  }

  getItem(id: ItemId): TreeItem | undefined {
    return this.itemMap.get(id)
  }

  getChildren(id: ItemId): TreeItem[] {
    return (this.childrenMap.get(id) ?? []).map(cid => this.itemMap.get(cid)!)
  }

  getAllChildren(id: ItemId): TreeItem[] {
    const result: TreeItem[] = []
    const queue = this.childrenMap.get(id) ? [...this.childrenMap.get(id)!] : []
    while (queue.length) {
      const cid = queue.shift()!
      result.push(this.itemMap.get(cid)!)
      const grandChildren = this.childrenMap.get(cid)
      if (grandChildren) queue.push(...grandChildren)
    }
    return result
  }

  getAllParents(id: ItemId): TreeItem[] {
    const result: TreeItem[] = []
    let current = this.itemMap.get(id)
    while (current) {
      result.push(current)
      current = current.parent != null ? this.itemMap.get(current.parent) : undefined
    }
    return result
  }

  addItem(item: TreeItem): void {
    this.items.push(item)
    this.itemMap.set(item.id, item)
    if (!this.childrenMap.has(item.parent)) {
      this.childrenMap.set(item.parent, [])
    }
    this.childrenMap.get(item.parent)!.push(item.id)
  }

  removeItem(id: ItemId): void {
    const queue = [id]
    while (queue.length) {
      const cid = queue.shift()!
      const item = this.itemMap.get(cid)
      if (!item) continue
      const children = this.childrenMap.get(cid)
      if (children) queue.push(...children)
      this.childrenMap.delete(cid)
      this.itemMap.delete(cid)
      if (item.parent != null) {
        const siblings = this.childrenMap.get(item.parent)
        if (siblings) {
          const idx = siblings.indexOf(cid)
          if (idx !== -1) siblings.splice(idx, 1)
        }
      }
    }
    this.items = this.items.filter(i => this.itemMap.has(i.id))
  }

  updateItem(updated: TreeItem): void {
    const old = this.itemMap.get(updated.id)
    if (!old) return
    if (old.parent !== updated.parent) {
      const oldSiblings = this.childrenMap.get(old.parent)
      if (oldSiblings) {
        const idx = oldSiblings.indexOf(updated.id)
        if (idx !== -1) oldSiblings.splice(idx, 1)
      }
      if (!this.childrenMap.has(updated.parent)) {
        this.childrenMap.set(updated.parent, [])
      }
      this.childrenMap.get(updated.parent)!.push(updated.id)
    }
    this.itemMap.set(updated.id, updated)
    const idx = this.items.findIndex(i => i.id === updated.id)
    if (idx !== -1) this.items[idx] = updated
  }
}
