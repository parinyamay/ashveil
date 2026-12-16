# The Shattered Kingdom Implementation Plan

**Goal** — Complete Chapter 1 and retain the original four-room campaign.
**Architecture** — World owns deterministic route generation, room population and transitions. Combat advances the simulation. Profile data survives a run. Canvas, audio and DOM menus present the same state.
**Tech Stack** — Plain JavaScript, Canvas 2D, Web Audio, node:test, GitHub Pages and an inline HTML build.

## Acceptance steps

- [x] 01 Test World.graph and optional reward pools in world-test.cjs. Replace last-room checks in core, HUD, music and art with node data.
- [x] 02 Migrate v1 without overwriting it. Verify Classic and Story progress are separate.
- [x] 03–04 Add the skippable opening, Last Ember, sword practice, three NPCs, journal and two languages in story.js and game.js.
- [x] 05–06 Verify both paths across many seeds and reachable upper ledges. Draw the run map, rest, shrine, chests, secrets, hazards and exits.
- [x] 07–08 Exercise the six new foes, both Keeper phases, counters and area tells in encounter-test.cjs.
- [x] 09 Test persistent shards, capped upgrades, death reset, core and boss reward.
- [x] 10 Review the pixel art, touch controls, adaptive score and compact mobile layouts in a browser.
- [x] 11 Run node --test *.cjs, play the routes with automated controls, bundle an offline copy, push and check GitHub Pages.

## Planned future chapters

- v5 Echoes of the Fallen adds four weapons, Perfect Dodge, skills, poise, stance breaks, 30+ blessings, synergies and Echo of Death.
- v6 Kingdom of Cinders adds Crimson Mines or Silent City, Cinder Bridge, The Twin Ashes, quests, shops, fog of war and puzzles.
- v7 The Last Eclipse adds Ivory Cathedral, The Hollow Throne, a third Veyr phase exclusive to Story, Heart of Eclipse and The Hollow Sun. Endings include The Eternal King, The Last Dawn and Remember Me. New Game Plus and Boss Rush follow.

These entries are design notes. The playable story ends after the Bell Keeper.
