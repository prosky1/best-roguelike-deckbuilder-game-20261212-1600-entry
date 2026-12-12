import { Run } from './run-state.js';

export function generateMap(rng) {
  const rows = 9; // 0..8
  const nodes = [];
  const edges = [];
  // number of nodes per row
  const counts = [1,2,2,3,2,3,2,2,1];
  let idCounter = 0;
  const rowNodes = [];
  for (let r = 0; r < rows; r++) {
    const c = counts[r];
    const arr = [];
    for (let i = 0; i < c; i++) {
      const type = (r === 0) ? 'fight' : (r === 8) ? 'boss' : pickType(r, i, rng);
      const n = { id: idCounter++, row: r, col: i, type, visited: false };
      nodes.push(n);
      arr.push(n);
    }
    rowNodes.push(arr);
  }
  // edges: connect each node to 1-2 nodes in next row with adjacent cols
  for (let r = 0; r < rows - 1; r++) {
    const cur = rowNodes[r];
    const next = rowNodes[r+1];
    for (let i = 0; i < cur.length; i++) {
      // connect to i and maybe i+1 clamped
      const targets = new Set();
      const base = Math.min(i, next.length-1);
      targets.add(base);
      if (rng.next() < 0.6 && base+1 < next.length) targets.add(base+1);
      if (i > 0 && rng.next() < 0.3) targets.add(i-1);
      for (const t of targets) {
        edges.push({ from: cur[i].id, to: next[t].id });
      }
    }
    // ensure every next node has at least one incoming
    for (const n of next) {
      if (!edges.some(e => e.to === n.id)) {
        const from = cur[Math.min(n.col, cur.length-1)];
        edges.push({ from: from.id, to: n.id });
      }
    }
  }
  return { nodes, edges, rows };
}

function pickType(r, i, rng) {
  const roll = rng.next();
  if (r === 7) return rng.next() < 0.5 ? 'elite' : 'fight';
  if (roll < 0.35) return 'fight';
  if (roll < 0.55) return 'event';
  if (roll < 0.7) return 'rest';
  if (roll < 0.82) return 'treasure';
  if (roll < 0.9) return 'elite';
  return 'fight';
}

export function availableNext(map, nodeId) {
  return map.edges.filter(e => e.from === nodeId).map(e => map.nodes.find(n=>n.id===e.to));
}

export function nodeById(map, id) { return map.nodes.find(n=>n.id===id); }