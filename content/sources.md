## About this guide

This is an unofficial fan guide to Slay the Spire 2. It is not made or endorsed by Mega Crit. The advice was checked against the main branch, game version v0.111.1 (Major Update #3), on 20 Dec 2026. Content that exists only on the beta branch is left out.

## Credits

- **Mega Crit** made Slay the Spire 2. The game, its card, relic and potion art, and its names belong to Mega Crit. Buy the game on its Steam store page: https://store.steampowered.com/app/2868840/
- **The Slay the Spire Wiki editors** (slaythespire.wiki.gg) wrote the card, relic and potion text used in the pop-ups. That text is used under the Creative Commons Attribution-ShareAlike 4.0 licence (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/ . The card, relic and potion pictures in the pop-ups are copied from the wiki and shrunk for phones. They are Mega Crit's art, and the wiki's licence does not cover them.
- **Run-data sites**: sts2.untapped.gg, SenseOS (MadeByKeo), and the NOTE win-rate ranking by カツヲキルユー.
- **Players whose advice this guide follows**: Baalorlord, Jorbs and vmService (tier lists and articles on sts2.untapped.gg), Japanese Export (Mobalytics Ironclad guide), Dakota Chinnick (metabot.gg deck-thinning guide), the sts2guides.com card removal guide, the AFK Journal staff and GamesRadar+.


Every source used to write this guide, with its date. All web sources were read between 1 Nov and 21 Dec 2026.

## Official patch notes and news (Mega Crit, on Steam)

| Source | Date | Used for |
|---|---|---|
| Major Update #3 - v0.111.1 (MU3), https://store.steampowered.com/news/app/2868840/view/1849458702691833 | 17 Nov 2026 | The main-branch version this guide is checked against; co-op card list |
| Major Update #2 - v0.107.1 (MU2), https://store.steampowered.com/news/app/2868840/view/1835871199305790 | 19 Jun 2026 | Doormaker's replacement by Aeonglass |
| Major Update #1 - v0.103.2 (MU1), https://store.steampowered.com/news/app/2868840/view/1830163047258879 | 17 Apr 2026 | A6 rework, Sly changes, Daily and Custom rules |
| Beta notes v0.108.0, v0.109.0, v0.109.1, v0.110.0, v0.111.0 | 3 Jul to 14 Aug 2026 | Dating content that reached main in MU3; inferring which branch an expert's runs used |
| Beta notes v0.113.0, v0.113.1, v0.114.0, v0.115.0 | 12 Nov, 14 Nov, 25 Nov, 11 Dec 2026 | Only to find and exclude beta content |
| The Neowsletter, May 2026 (NL-May), https://store.steampowered.com/news/app/2868840/view/1833334318573126 | 23 May 2026 | Mega Crit's run totals (240 million runs, 25% won; before MU2 and MU3) |
| The Neowsletter, August 2026 (NL-Aug), https://store.steampowered.com/news/app/2868840/view/1840944183781031 | 14 Aug 2026 | Designer comment that A10 is near the planned top difficulty |

## The wiki (slaythespire.wiki.gg)

| Source | Date | Used for |
|---|---|---|
| "Slay the Spire 2:" pages (characters, cards, relics, Ancients, bosses, Ascension, Merchant, Rest Site, Map Locations, Multiplayer, Game Modes and others) | Revisions 10 Oct to 18 Dec 2026, each dated where cited. Pages revised after 12 Nov 2026 were checked for beta text | Game rules and text |
| Cargo tables: Cards (726 rows), Relics (315), Potions (67), Enemies (106), Encounters (62), Patches | Downloaded 20 Dec 2026 | Checking every named card, relic, potion and enemy, and their numbers |
| Main-against-beta comparison of card (635) and relic (306) pages, built from the last revisions before 12 Nov 2026 | Built 20 Dec 2026 | Main-branch text where the wiki now shows beta text |
| Lua data modules: Bosses and Elites, Act enemy modules, Events, Powers, Potions, Relics | Last edited 27 Aug 2026 | Enemy HP, moves and powers. Where MU3 changed a value, the MU3 number is used |
| Card, relic and potion pictures (1,575 files) | Copied 20 Dec 2026 | The pictures in the pop-ups |
| Lua modules: Ascension (19 Nov 2026), Enchantments (14 Aug 2026), Afflictions (22 May 2026) | As dated | Ascension levels, enchantment and affliction text |

## Run data

| Source | Date read | Filter | Sample | Used for |
|---|---|---|---|---|
| sts2.untapped.gg home page, https://sts2.untapped.gg/en | 20 Dec 2026 | Main v0.111.1, singleplayer Standard runs since 17 Nov 2026 | Not shown | Character A10 win and play rates; win rate by Ascension |
| untapped card stats, Ironclad, https://sts2.untapped.gg/en/cards/ironclad?patch=v0.111.1&ascension=10 | 20 Dec 2026 | Main v0.111.1, A10, all acts | 93,000 card rewards | Ironclad pick and Run figures |
| untapped card stats, Silent | 20 Dec 2026 | Main v0.111.1, A7–10; A10 only; A10 upgrades | 180,000 card rewards; 100,000; 16,000 smith events | Silent pick, Run and upgrade figures |
| untapped card stats, Regent, https://sts2.untapped.gg/en/cards/regent | 20 Dec 2026 | Main v0.111.1, A7–10; A10 only | 100,000 card rewards; 52,000 | Regent pick and Run figures |
| untapped card stats, Necrobinder | 20 Dec 2026 | Main v0.111.1, A7–10; A10 only | 120,000 card rewards; 56,000 | Necrobinder pick and Run figures |
| untapped card stats, Defect, https://sts2.untapped.gg/en/cards/defect?patch=v0.111.1 | 20 Dec 2026 | Main v0.111.1, A7–10; A10 only; A10 upgrades | 140,000 card rewards; 74,000; 11,000 smith events | Defect pick, Run and upgrade figures |
| untapped card stats, Defect, beta v0.111.0 | 20 Dec 2026 | Beta v0.111.0 (14 Aug to 12 Nov 2026, the content main v0.111.1 shipped), A7–10 | 1,000,000 card rewards | Cross-check of the Defect's main figures |
| untapped Ancient relic stats, per character, for example https://sts2.untapped.gg/en/relics/ancient?character=ironclad&patch=v0.111.1 | 20 Dec 2026 | Main v0.111.1, A7–10 (the Defect also beta v0.111.0) | 150 to 1,800 offers per relic on main, most flagged low-data; 1,300 to 11,000 on beta v0.111.0 | Ancient picks in each chapter's section 6 |
| untapped relic pool and Merchant stats, per character | 20 Dec 2026 | Main v0.111.1, A7–10 or A10 | Every relic flagged low-data | Relic notes in section 6 |
| NOTE, カツヲキルユー, "[StS 2] A10 Win Rate Ranking", https://note.com/recorded_normal/n/n63b44dccbfcb | Posted 19 Nov 2026; data to 18 Nov 2026 | Solo A10 standard runs, all versions (main v0.109 to v0.111.1 plus beta v0.113.x); abandoned runs count as losses | 460,294 runs | Character A10 win rates |
| SenseOS, MadeByKeo, character tier list, https://senseos.gg/guides/slay-the-spire-2/character-tier-list/ | Rates read 1 Nov 2026; page updated 28 Nov 2026 | All uploaded runs to 31 Oct 2026 (before MU3), solo and co-op mixed | 2,490,977 runs (A10 sample not given) | Character win rates |
| metabot.gg Silent page | 20 Dec 2026 | No version or date window stated | 9,216 runs | Mentioned in the Silent chapter only; not used to rank |
| Baalorlord's run logs, https://baalorlord.tv/profile/11/runs and /profile/12/runs | 20 Dec 2026 | A10 Standard runs; branch not recorded | Ironclad 69 runs (16 May to 16 Dec 2026); Defect 22 (18 Aug to 10 Nov); Necrobinder 40 (1 Jul to 15 Dec); Regent wins on 29 Oct, 1 Dec and 18 Dec 2026 | Expert deck examples. Each set is under 100 runs, so none is used to rank |
| Baalorlord's 5 most recent A10 Ironclad wins on the two profiles above, for example https://baalorlord.tv/runs/1797457755 | 21 Dec 2026 | Wins listed on page 1 of each profile | 5 runs | Ironclad removals: 11 cards removed (5 curses, 4 Strikes, 2 Defends); 3 to 8 Defends kept; Bash kept; decks of 31 to 63 cards |

## Expert and editorial sources

| Source | Date | Used for |
|---|---|---|
| Baalorlord, Ironclad tier list, https://sts2.untapped.gg/en/tier-list/004de170-026a-4dd4-a280-3b904be0b5d6 | v0.107.1; updated 21 Aug 2026 | Ironclad card ratings and quotes |
| Baalorlord, Silent tier list, https://sts2.untapped.gg/en/tier-list/6d61ea21-0552-4c49-8bb5-a5c15530fc00 | Page dated 21 Aug 2026; record updated 15 Sep 2026 | Silent card ratings and quotes |
| Baalorlord, Regent tier list, https://sts2.untapped.gg/en/tier-lists/regent | About 6 Sep 2026; built on 55,000 runs | Regent card ratings and quotes |
| Baalorlord, Necrobinder tier list, https://sts2.untapped.gg/en/tier-list/43d0b41f-7d6d-4ce9-928e-c1310a413983 | 21 Aug 2026 | Necrobinder card ratings and quotes |
| Baalorlord, Defect tier list, https://sts2.untapped.gg/en/tier-list/5a512e04-4583-4a16-9271-d46864c6cb4c | v0.107.1; updated 21 Aug 2026 | Defect card ratings and quotes |
| Jorbs, Ironclad tier list, https://sts2.untapped.gg/en/tier-list/6b3390b7-bcbc-4ebc-ae78-ae9a400c66dc | v0.107.1; updated 5 Aug 2026 | Ironclad card ratings and quotes |
| Jorbs, Silent tier list, https://sts2.untapped.gg/en/tier-list/2cd72d4b-eeb4-42ab-89ca-4ac682137672 | v0.111.0 list; updated 15 Sep 2026 | Silent card ratings and quotes |
| Jorbs, Regent tier list, https://sts2.untapped.gg/en/tier-lists/regent | About 7 Aug 2026; built on 45,000 runs | Regent card ratings and quotes |
| Jorbs, Necrobinder tier list, https://sts2.untapped.gg/en/tier-list/3ae661e6-6190-4a45-b00e-63e8400fff94 | 5 Aug 2026 | Necrobinder card ratings and quotes |
| Jorbs, Defect tier list, https://sts2.untapped.gg/en/tier-list/5f8d3e04-1f50-4b56-b51a-d8650b000ce3 | v0.107.1; updated 5 Aug 2026 | Defect card ratings and quotes |
| vmService, Ironclad A10 tier list, https://sts2.untapped.gg/en/tier-list/aaf5fe7b-5bb2-4a21-862e-4f7cb6522502 | v0.107.1; updated 15 Sep 2026 | Ironclad card ratings |
| vmService, Silent A10 tier list, https://sts2.untapped.gg/en/tier-list/125f47fa-0587-4c95-8ed2-9c8bc699e2f2 | v0.107.1; updated 15 Sep 2026 | Silent card ratings |
| Baalorlord, "Core Deckbuilding Concepts in Slay the Spire" (BL1), https://sts2.untapped.gg/articles/core-deckbuilding-concepts-in-slay-the-spire | 4 Mar 2026 | Card evaluation (Foundations F3) |
| Baalorlord, "In Defense of 2-Cost Cards" (BL2), https://sts2.untapped.gg/en/articles/in-defense-of-2-cost-cards | 9 Mar 2026 | Card evaluation (Foundations F3) |
| Jorbs, "Solving the Spire with 'Jobs'" (JB), https://sts2.untapped.gg/en/articles/slay-the-spire-deckbuilding-strategy-solving-the-spire-with-jobs | 6 Mar 2026 | General method only (Foundations F3) |
| untapped, "Slay the Spire 2 Ascensions Guide" (UA), https://sts2.untapped.gg/guides/ascensions-list-best-strategies | Undated; after 17 Apr 2026 | Ascension advice (Foundations F2) |
| Mobalytics, "Slay the Spire 2: Ironclad Guide" by Japanese Export, https://mobalytics.gg/slay-the-spire-2/characters/ironclad-guide | Undated; before MU3 | Ironclad quotes |
| AFK Journal Staff, character tier list, https://afkjournal.com/guides/slay-the-spire-2-character-tier-list | 3 Oct 2026 | Character tiers; its reading of a 1 Sep 2026 Reddit thread |
| STS2 Guides, "Card Removal Strategy: When, What & How Many Cards to Cut", https://sts2guides.com/en/guides/card-removal-guide.html | Tagged v0.106.1; updated 3 Jun 2026; no author named | Card removal per character, in each chapter's Removals section. Its Ironclad and Necrobinder Defend advice is not followed; each chapter says why |
| Dakota Chinnick, metabot.gg, "Deck Thinning in Slay the Spire 2: Why a Smaller Deck Wins", https://metabot.gg/en/slay-the-spire-2/guides/deck-thinning-and-deck-size | Published 25 Jul 2026; updated 28 Nov 2026; no version stated | Removal order (curses, Strikes, Defends last) |
| Slay the Spire Wiki, the first game's "The Merchant" and "Ascension" pages, https://slaythespire.wiki.gg/wiki/Merchant and https://slaythespire.wiki.gg/wiki/Ascension | Last edited 17 Dec and 14 Oct 2026 | How card removal differs from the first game (75 Gold, +25 each; A16 makes everything 10% dearer; Ascender's Bane at A10) |
| GamesRadar+, "The best Slay The Spire 2 characters tier list", https://www.gamesradar.com/games/roguelike/slay-the-spire-character-tier-list-best/ | Last updated 23 Mar 2026 | Character tiers |

## Read but not used for main-branch conclusions

| Source | Date | Why not used |
|---|---|---|
| tierspire.com | 19 Dec 2026 | Beta v0.115.0 runs only (60,554 runs): Regent 28.4%, Silent 27.1%, Ironclad 25.7%, Necrobinder 24.2%, Defect 23.2% |
| minmaxdb.com | Data 4 Dec 2026 | Beta v0.114.0 runs (77,572): Regent 27.3%, Silent 27.0%, Ironclad 26.7%, Necrobinder 26.5%, Defect 25.4%. It also refers to "Ascension 18+", which does not exist in this game |
| sts2front.com | 31 Mar 2026 | Opinion with errors (Ascension 20; calls Borrowed Time a Silent card) |
| metabot.gg character pages | Dec 2026 | Refused plain reads for the foundations research; no version stated |

