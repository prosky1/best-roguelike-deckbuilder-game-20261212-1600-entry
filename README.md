# BURNWARD — Your Deck Is Your Life

A roguelike deckbuilder where your deck is your life.

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/prosky1/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/prosky1/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` then http://localhost:8080).

- Title: click ENTER THE CATHEDRAL.
- Map: click a lit node to advance. Node types: fight, elite, boss, rest (rekindle or upgrade), event, treasure (relic).
- Combat: click a card in your hand to play it (targeted cards then need an enemy click). Keys 1-8 select cards, Space/E ends turn, Esc cancels targeting. End Turn button bottom-right.
- Ward (blue) absorbs damage. Damage past Ward burns cards off your draw pile (DECK = LIFE) into Ash. Run out of cards and you die.
- Kindle cards burn your own deck for power. Rekindle/rest shuffles Ash back.
- After a fight pick 1 of 3 cards or skip for gold. M mutes sound.

Seed shown on screen; add `?seed=123` to URL. Screenshots use `?shot=cover|map|reward|boss`.