// The Ember Road: 12 floors, 3 acts of 4. Act gates are elites at
// floors 4 and 8; the Cold Hearth waits at floor 12. Rest before the
// boss is guaranteed so a run is lost by choices, not by map luck.
export const FLOORS = 12;
export function actOf(floor){ return Math.min(3, Math.floor((floor-1)/4)+1); }
export const ACT_NAMES = ['The Ashen Nave','The Cinder Choir','The Cold Hearth'];

export function generateMap(rng) {
  const rows = FLOORS;
  const counts = [1,2,3,2, 2,3,2,2, 3,2,2,1];
  const nodes = [], edges = [], rowNodes = [];
  let id = 0;
  for (let r = 0; r < rows; r++) {
    const arr = [];
    for (let i = 0; i < counts[r]; i++) {
      const type = r===0 ? 'fight'
        : r===rows-1 ? 'boss'
        : r===rows-2 ? (i===0 ? 'rest' : 'elite')
        : (r===3 || r===7) && i===0 ? 'elite'
        : pickType(r, rng);
      const n = { id:id++, row:r, col:i, type, visited:false };
      nodes.push(n); arr.push(n);
    }
    rowNodes.push(arr);
  }
  for (let r = 0; r < rows-1; r++) {
    const cur = rowNodes[r], next = rowNodes[r+1];
    for (let i = 0; i < cur.length; i++) {
      const targets = new Set([Math.min(i, next.length-1)]);
      if (rng.next() < 0.65 && i+1 < next.length) targets.add(i+1);
      if (i > 0 && rng.next() < 0.35) targets.add(i-1);
      for (const t of targets) edges.push({ from:cur[i].id, to:next[t].id });
    }
    for (const n of next)
      if (!edges.some(e=>e.to===n.id))
        edges.push({ from:cur[Math.min(n.col,cur.length-1)].id, to:n.id });
  }
  return { nodes, edges, rows };
}
function pickType(r, rng){
  const roll = rng.next();
  if (roll < 0.38) return 'fight';
  if (roll < 0.56) return 'event';
  if (roll < 0.70) return 'rest';
  if (roll < 0.83) return 'treasure';
  if (roll < 0.92) return 'elite';
  return 'fight';
}
export function availableNext(map, nodeId){
  return map.edges.filter(e=>e.from===nodeId).map(e=>map.nodes.find(n=>n.id===e.to));
}
export function nodeById(map, id){ return map.nodes.find(n=>n.id===id); }
