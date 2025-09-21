const KEY = 'tripcraft_trips'
const read = () => JSON.parse(localStorage.getItem(KEY) || '[]')
const write = (arr) => localStorage.setItem(KEY, JSON.stringify(arr))

export const Trip = {
  async list(order = '-created_date') {
    const items = read()
    if (order === '-created_date') {
      items.sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    }
    return items
  },
  async create(data) {
    const items = read()
    const id = (crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2))
    const now = new Date().toISOString()
    const record = { id, created_date: now, status: data.status || 'planning', ...data }
    items.push(record)
    write(items)
    return record
  },
  async delete(id) {
    const items = read().filter((t) => t.id !== id)
    write(items)
    return true
  },
}
