/**
 * The map button a link names, among these buttons and their submenus, or nothing.
 *
 * @param {Object[]} buttons
 * @param {string} [query] - The query after the route, as the router's location gives it.
 */
export const linkedMapButton = (buttons, query) => {
  const named = new URLSearchParams(query || '').get('map')
  if (!named) return undefined
  return buttons
    .flatMap(btn => [btn, ...(Array.isArray(btn.data) ? btn.data : [])])
    .find(btn => btn.type === 'map' && btn.ID === named)
}
