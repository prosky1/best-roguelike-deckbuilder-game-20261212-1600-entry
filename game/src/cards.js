export const CARDS = {
  strike: { id:'strike', name:'Strike', cost:1, type:'attack', rarity:'common', text:'Deal 6 damage.', up:'Deal 9 damage.' },
  heavy: { id:'heavy', name:'Heavy Blow', cost:2, type:'attack', rarity:'common', text:'Deal 12 damage.', up:'Deal 16 damage.' },
  twin: { id:'twin', name:'Twin Cut', cost:1, type:'attack', rarity:'common', text:'Deal 3 damage twice.', up:'Deal 4 damage twice.' },
  sweep: { id:'sweep', name:'Sweep', cost:2, type:'attack', rarity:'uncommon', text:'Deal 5 damage to ALL enemies.', up:'Deal 7 damage to ALL.' },
  ward: { id:'ward', name:'Ward', cost:1, type:'ward', rarity:'common', text:'Gain 6 Ward.', up:'Gain 9 Ward.' },
  bastion: { id:'bastion', name:'Bastion', cost:2, type:'ward', rarity:'uncommon', text:'Gain 12 Ward.', up:'Gain 16 Ward.' },
  draw2: { id:'draw2', name:'Draw', cost:1, type:'skill', rarity:'common', text:'Draw 2 cards.', up:'Draw 3 cards.' },
  energize: { id:'energize', name:'Energize', cost:0, type:'skill', rarity:'uncommon', text:'Gain 1 energy. Exhaust.', up:'Gain 2 energy. Exhaust.' },
  kindle: { id:'kindle', name:'Kindle', cost:0, type:'kindle', rarity:'uncommon', text:'Burn 2 from deck; deal 8 damage.', up:'Burn 1; deal 10 damage.' },
  rekindle: { id:'rekindle', name:'Rekindle', cost:1, type:'rekindle', rarity:'uncommon', text:'Shuffle 3 Ash into deck; draw 1.', up:'Shuffle 4 Ash; draw 2.' },
  exhaust: { id:'exhaust', name:'Cinder', cost:1, type:'attack', rarity:'rare', text:'Exhaust a card in hand; deal 9 damage.', up:'Exhaust; deal 12 damage.' },
  expose: { id:'expose', name:'Expose', cost:1, type:'skill', rarity:'uncommon', text:'Apply Exposed 2 to an enemy.', up:'Apply Exposed 3.' },
  weaken: { id:'weaken', name:'Weaken', cost:1, type:'skill', rarity:'uncommon', text:'Apply Weak 2 to an enemy.', up:'Apply Weak 3.' },
  ignite: { id:'ignite', name:'Ignite', cost:1, type:'attack', rarity:'uncommon', text:'Deal 4 damage; apply Burning 3.', up:'Deal 6; Burning 4.' },
  ember: { id:'ember', name:'Ember', cost:0, type:'skill', rarity:'rare', text:'Gain 1 energy; burn 1 from deck.', up:'Gain 1 energy; burn 0.' },
  ashstorm: { id:'ashstorm', name:'Ash Storm', cost:2, type:'attack', rarity:'rare', text:'Deal 4 to ALL; burn 1 from deck.', up:'Deal 6 to ALL; burn 0.' },
  salvage: { id:'salvage', name:'Salvage', cost:2, type:'rekindle', rarity:'rare', text:'Shuffle ALL Ash into deck.', up:'Shuffle all Ash; draw 2.' },
  ashwisp: { id:'ashwisp', name:'Ash Wisp', cost:0, type:'curse', rarity:'curse', text:'Unplayable. Kindle fodder.', up:'Unplayable.' },
};

export const CARD_LIST = Object.values(CARDS);

export function cardName(c) { return CARDS[c.id].name + (c.upgraded ? '+' : ''); }
export function cardCost(c) { return CARDS[c.id].cost; }
export function isPlayable(c) { return CARDS[c.id].id !== 'ashwisp'; }

export function rarityColor(r) {
  return r === 'common' ? '#b0b0b0' : r === 'uncommon' ? '#4ade80' : r === 'rare' ? '#fbbf24' : r === 'curse' ? '#ef4444' : '#fff';
}