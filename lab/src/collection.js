const FEATURED = ['sol', 'sounding', 'horizon', 'glass', 'city']

// Keep direct URLs reachable without adding retired rooms to the tour.
export function collection(rooms) {
  const find = id => rooms.find(room => room.id === id)
  const main = FEATURED.map(find)
  function neighbors(id) {
    const room = find(id)
    const i = main.indexOf(room)
    return {
      room,
      prev: main[i < 0 ? main.length - 1 : (i + main.length - 1) % main.length],
      next: main[(i + 1) % main.length],
    }
  }
  return { main, neighbors }
}
