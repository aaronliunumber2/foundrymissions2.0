# Stock squads

The Foundry's ready-made squads, by the number an export gives them (`ObjectID`). 514 are used in 77 different exports. An export never names the stock squad, so everything here was worked out from how authors used it.

**Don't edit this file.** `npm run squads` writes it. To correct or fill in a squad, add it to `src/data/squad-corrections.json`, then run `npm run squads` and `npm run playable`:

```json
{ "-1234567890": { "faction": "Romulan", "name": "Romulan squadron - Cruiser 01", "note": "how you know" } }
```

Every part is optional. Giving a faction sets the side: Federation is friendly in Starfleet missions, Klingon in Klingon missions, and anything else is hostile. To say otherwise, add `"side"` with one of: `Starfleet`, `Klingon`, `everyone`, `nobody`, `ally of Starfleet`, `ally of Klingon`, `not Starfleet`, `not Klingon`.

Decisions about one squad in one mission are in `src/data/playable.json` instead.

- [Starfleet squads](#starfleet-squads)
- [Klingon squads](#klingon-squads)
- [Allies in Starfleet missions](#allies-in-starfleet-missions)
- [Crowds and neutrals](#crowds-and-neutrals)
- [Always hostile](#always-hostile)
- [Hostile in Starfleet missions](#hostile-in-starfleet-missions)
- [Hostile in Klingon missions](#hostile-in-klingon-missions)
- [Unknown](#unknown)

## Starfleet squads

Friendly in Starfleet missions, hostile in Klingon ones. 17 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -1676985374 | Federation | Federation squad - Captain 01 | default name | CH - Combat Holograms, Duritanium Man - Brig, Federation Peacekeepers, frnBlackSnow and 2 more | EV Suit, Black Snow, CH - Combat Hologram, CH - Combat Holograms and 26 more | 25 in 13 missions |
| -1660205854 | Federation | Federation squad - Captain 02 | default name | Federation Personnel 1, frnMACOsCapt, Crew, Patrons 2 and 3 more | Engineering Crew, Risian Lizard, Alien Performer, Turret and 11 more | 15 in 11 missions |
| -1643426334 | Federation | Federation squad - Captain 03 | default name | Optional Trigger, Bulk Killer Squad, Bulk Killer Squad 2, 02A - Friend and 17 more | Station Security, Federation Forces, Compound Security, Ibi Security Officer and 15 more | 56 in 24 missions |
| -1207349824 | Federation | Federation squad - Ens and Lt 01 | default name | extStarfleet, frnMACOsLt, Civilians - Conference Room 1, Sestito's Squad and 5 more | Klingon Forces, Club 47 Guest, Ensign, Dying Visitor and 7 more | 23 in 13 missions |
| -737594942 | Federation | Federation squad - Ens and Lt 01 | default name | Federation squad - Ens Lt Cmd 02, Federation group, walkers, frnDevidians | Federation visitor, Civilian, Dying Visitor, Engineer and 29 more | 11 in 8 missions |
| -1140232512 | Federation | Federation squad - Ens and Lt 02 | default name | extStarfleet, frnMACOsLt, Richardson's Squad, frnStarfleet and 3 more | ESH - Emergency Security Hologram, Dying Visitor, Dying Umbral, Lieutenant Richardson and 1 more | 22 in 13 missions |
| -1073115200 | Federation | Federation squad - Ens and Lt 03 | default name | extStarfleet, frnMACOsLt, frnMACOfinal, Klingon squad - Ens and Lt 03 and 7 more | Bajoran Resistance Fighter, MACO, Klingon Forces, Federation Forces and 22 more | 34 in 19 missions |
| -989218624 | Federation | Federation squad - Ens Lt Cmd 01 | default name | Federation squad - Ens and Lt 01, Civilians 2 - Conference Room 1, Fed strollers, Dravians and 4 more | Romulan, Civilian, Fed stroller, Black Snow and 11 more | 15 in 11 missions |
| -670477630 | Federation | Federation squad - Ens Lt Cmd 03 | default name | Federation tourists, chatty folk, frnDevidians, Reception Combat 2 and 1 more | Federation tourist, Dying Visitor, Fed rep, Fed visitor and 5 more | 13 in 10 missions |
| -603360318 | Federation | Federation squad - Ens Lt Cmd 04 | default name | Security Detail, extVacationers, Dead bodies, 00B - Engineering and 23 more | Security Officer, Klingon Forces, Agent, Visitor and 52 more | 73 in 28 missions |
| -1291246400 | Federation | Federation squad - Ensigns only | default name | Starbase personnel, Gate Security, Obani civilians hiding from rain, frnMACOfinal and 87 more | Convention Attendee, Civilian, Scientist, Miner and 118 more | 194 in 38 missions |
| -351714894 | Federation | Federation squadron - Battleship 01 | default name | 04 - Timer Killer, Cheater Squadron, 01 - Edler Wing B1 - Before Attack, 02 - Edler Wing B1 - Attack and 49 more | Escaping B'Rel, Freighter, Romulan Warbird, U.S.S. Kissinger and 63 more | 110 in 30 missions |
| -402053454 | Federation | Federation squadron - Cruiser 01 | default name | I.O.D. Defense fleet, 01 - Edler Wing C1 - Before Attack, 01- Higgins Wing C1 - Before Attack, 02 - Higgins Wing C1 - Attack and 14 more | I.O.D. Cruiser, Federation Cruiser, U.S.S. Shaw, U.S.S. Norfstar and 32 more | 48 in 23 missions |
| -385273934 | Federation | Federation squadron - Cruiser 02 | default name | Ally 2, Klingon Cruiser Squadron, Klingon D7 squadron - Cruiser 02, Cardassian Cruiser and 10 more | D7, Federation Cruiser, U.S.S. Dies Irae, Typhoon Class Battleship and 19 more | 37 in 21 missions |
| -334935374 | Federation | Federation squadron - Fighter 01 | default name | Obani Ships, U.S.S. Yale, frnStarfleetNearFighter, frnStarfleetFarFighter and 1 more | Station Defense Craft, Obani Freighter, ., Constitution Class and 8 more | 12 in 9 missions |
| -318155854 | Federation | Federation squadron - Fighter 02 | default name | Drones R, "Klingon" Ships, Cardassian Fighter, frnStarfleetFarFighter | Klingon Ship, Cardassian Fighter, Ionization, B'Rel and 7 more | 17 in 10 missions |
| -368494414 | Federation | Federation squadron - Frigate 01 | default name | Cardassian Frigates, frnStarfleetFarFrigate, 01 - Edler Wing F1 - Before Attack, 01 - Edler Wing F2 - Before Attack and 24 more | Cardassian Frigate, Escaping B'Rel, Ionization, I.O.D. Patrol Vessel and 73 more | 67 in 24 missions |

## Klingon squads

Friendly in Klingon missions, hostile in Starfleet ones. 13 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -368467530 | Klingon | Klingon squad - Captain 02 | default name | Ferasan Merchants | Ferasan | 2 in 2 missions |
| -1760991582 | Klingon | Klingon squad - Ens and Lt 01 | default name | hstKlingonPath, Klingon Squad 1 |  | 9 in 4 missions |
| -1559639902 | Klingon | Klingon squad - Ens and Lt 03 | default name | Klingon Squad 2, hstKlingonHQ |  | 5 in 4 missions |
| -1475743326 | Klingon | Klingon squad - Ens Lt Cmd 01 | default name | Klingon Squad 3 |  | 2 in 2 missions |
| -1391912284 | Klingon | Klingon squad - Ens Lt Cmd 02 | default name | Klingon squad - Ens Lt Cmd 04 |  | 2 in The Great Escape |
| -1291236444 | Klingon | Klingon squad - Ens Lt Cmd 03 | default name | Klingon Squad 4 | Ferasan, Ferengi | 6 in 3 missions |
| -1190560604 | Klingon | Klingon squad - Ens Lt Cmd 04 | default name | hstKlingonLukag | Klingon Warrior, Commander Glesh | 6 in 5 missions |
| -2096511582 | Klingon | Klingon squad - Ensigns only | default name, and a target in Starfleet missions | Watch the Test NPC Group, Gas Finished Venting NPC Group, Test part 2, Fail the test and 15 more | Patron, Federation Forces, Yan Isleth, Bortasqu' Crewman and 7 more | 38 in 7 missions |
| -116903024 | Klingon | Klingon squadron - 3-4 | default name | Secure Array 02 - Cruiser 01, hstKlingon, Klingon squadron - 3-5, Klingon squadron - 2-2 and 9 more | Federation Tactical Response Vessel, Keplis Directorate Cruiser, Directorate Battlecruiser, Fremen Carrier and 1 more | 24 in 9 missions |
| -1895242096 | Klingon | Klingon squadron - Battleship 01 | default name | Station Defense - Battleship, Secure Array 02 - Battleship 01, Secure Array 01 - Battleship 01, hstKlingon and 5 more | Federation Tactical Response Vessel, Fremen Carrier, Fremen Flagship | 22 in 9 missions |
| -2113373040 | Klingon | Klingon squadron - Cruiser 02 | default name | Station Defense - Cruiser, hstKlingonMain, Klingon squadron - 2-3, Secure Array 02 - Cruiser 02 and 3 more | Federation Tactical Response Vessel, I.K.S. Torgoth | 16 in 8 missions |
| -1693955950 | Klingon | Klingon squadron - Fighter 02 | default name | hstKlingonMain, Secure Array 02 - Fighter 02, hstDrones, Klingon Shuttles and 1 more | Escape Pod, Unknown Orion Frigate, Unknown Gorn Frigate, Work Bee and 12 more | 9 in 5 missions |
| -2012697200 | Klingon | Klingon squadron - Frigate 01 | default name | hstKlingon, Secure Array 02 - Frigate 01, hstKlingonMain, Klingon squadron - 3-3 and 10 more | Federation Tactical Response Vessel, Klingon Retired D-7, Fremen Cruiser, Fremen Escort and 1 more | 35 in 9 missions |

## Allies in Starfleet missions

Friendly in Starfleet missions, not known for Klingon ones. Many look like Romulan Republic or allied Klingon squads. 12 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -1508869986 |  |  | labelled friendly | Trident Super, Q Cat Reinf, frnWave1KDFHortagh, frnWave2KDFHortagh and 4 more | Trident Super Drone, I.K.S. Hor'tagh, K't'inga Battlecruiser, D.C.V. Vertex and 2 more | 22 in 10 missions |
| -1592907966 |  |  | labelled friendly | frnVerinex, Romulan Ship, frnWave1Verinex, frnWave3RRLleiset and 5 more | R.R.W. Lleiset, R.R.W. Khorin, R.R.W. Meshelt, R.R.W. Tecinius and 6 more | 20 in 8 missions |
| -1643186622 |  |  | labelled friendly | frnWave2RepFrigate, Klingon Ship, frnWave1RR, frnRepublic and 1 more | Klingon Raider, I.K.S. P'Grol, I.K.S. G'Tagh, I.K.S. Baroch | 16 in 6 missions |
| -1894819490 |  |  | labelled friendly | Romulan Republic city tourers, Romulans, walkers, frnTelegängersE and 6 more | Romulan, Uhlan, Romulan Republic stroller, Romulan Republic pedestrian and 8 more | 10 in 5 missions |
| -1559214178 |  |  | labelled friendly | Allied Romulans, Allied Reinf1, Final Reinf 1, frnKlingonWave3Beta | T'varo Light Warbird | 9 in 5 missions |
| -1878124982 |  |  | labelled friendly | frnWave2RR, frnWave2RepCruiser, frnWave2Romulan, frnRepublic and 1 more |  | 8 in 6 missions |
| -2045786532 |  |  | labelled friendly | extImperial, frnRepublicClub47Wave1, extImperialPatrol, frnPowerplant | Uhlan, Centurion, Powerplant Technician, Resistance Fighter and 1 more | 7 in 3 missions |
| -1995442340 |  |  | labelled friendly | extImperialPatrol, extImperial, Romulan, frnRepublicOutsideClub47 and 1 more | Uhlan, Centurion, Romulan | 7 in 3 missions |
| -1928403640 |  |  | labelled friendly | frnWave2RepCruiser, frnRepublicWave2Beta |  | 5 in 4 missions |
| -1609558370 |  |  | labelled friendly | frnWave2Klingon, frnKlingonWave2Delta, Voth Friendly, Klingon squadron |  | 4 in 4 missions |
| -1492219582 |  |  | labelled friendly | frnRepublic, frnWave2RepFighter |  | 4 in 3 missions |
| -1542563774 |  |  | labelled friendly | frnWave2RepFighter |  | 2 in Valley of the Shadow 3 [Rom][F] |

## Crowds and neutrals

Friendly in every mission. 35 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -317838726 | Warrigul neutral | Warrigul neutral squad - Ensigns only | default name | Targolan Guard Dogs, Dogs, Extras, Dogs#2 | Dog, Targolan Guard Dog, Calsie Hanone, Tysa Koj | 13 in 3 missions |
| -1425447508 |  |  | used as a crowd | Attendant, Security, Infected Crew Member, Shadow Fiend and 18 more | Ibi Security, Fleeing Sajan Commander, Federation Security, Honor Guard and 50 more | 136 in 18 missions |
| -1274604678 |  |  | used as a crowd | Survivor, Citizen, Compound Security, Museum security and 38 more | Survivor, Kurat Citizen, Compound Security, Arnod Bane and 40 more | 99 in 14 missions |
| -2096130724 |  |  | used as a crowd | extNivayans, extWorkersCargo, frnNivayanPatrol, extImperial and 28 more | Civilian, Telegänger, Uhlan, Cargo inspector and 30 more | 51 in 8 missions |
| -1794131106 |  |  | used as a crowd | listeners, sitters, hstImperial, extImperial and 17 more | Romulan Republic officer, Field Operative, Uhlan, Romulan visitor and 97 more | 29 in 4 missions |
| -1743786914 |  |  | used as a crowd | Locals, hstImperial, Chatty folk, City crowds and 19 more | Uhlan, Resistance Fighter, Starfleet Embassy guard, Pedestrian and 36 more | 29 in 8 missions |
| -1861266068 |  |  | used as a crowd | Citizens, Zombies, clappers, Civilians and 10 more | Citizen, Local, Starfleet, Kirri and 32 more | 19 in 4 missions |
| -1760588948 |  |  | used as a crowd | People, Relaxed visitors, Relaxing people, Tourists and 11 more | Horta, Ozakduun warrior, Andorian visitor, Starfleet officer and 59 more | 16 in Shore Leave Under Siege |
| -1659989176 |  |  | used as a crowd | Dravians, Citizens 2, Klingon Group, Citizens 1 and 6 more | Photonic, Dravian, Bajoran Citizen, Cardassian Soldier and 12 more | 16 in 5 missions |
| -1694104752 |  |  | used as a crowd | extImperial, Pedestrians, frnRepublicClub47Wave3, frnRomulanRepublic and 7 more | Uhlan, Resistance Fighter, Centurion, Pedestrian and 14 more | 15 in 7 missions |
| -1207232016 |  |  | labelled friendly | frnPatrolJemHadarPathNW, frnStartJemHadar, frnPatrolJemHadarPathE, frnPatrolJemHadarPathS | Jem'Hadar Soldier, Jem'Hadar Veteran | 10 in 2 missions |
| -821426968 |  |  | labelled friendly | frnWave2JemHadar, frnWave3JemHadar | Jem'Hadar Attack Ship | 10 in 2 missions |
| -1072911090 |  |  | labelled friendly | frnWave3BorgCoop |  | 9 in 3 missions |
| -485659844 |  |  | labelled friendly | frnWave2BorgCoop, frnBorgCoop, After Combat, Prior to Combat | Pheles, Cooperative Lieutenant, Kudal'akar | 8 in 3 missions |
| -1743809428 |  |  | used as a crowd | "Klingons", Citizens, City folk, Civilians | Klingon, Civilian, Romulan diner, Cardassian hotel guest and 15 more | 7 in 2 missions |
| -1106324138 |  |  | used as a crowd | Civilians, Dioramas, Museum holographic display, Tourists and 1 more | Tourist, Bearcat, Adult Horn-back, civilian and 2 more | 7 in Shore Leave Under Siege |
| -854836702 |  |  | labelled friendly | frnBorgCoop, frnBorgCoopAlcove16 | Borg Drone, Cooperative Lieutenant, Kudal'akar | 7 in 4 missions |
| -200614678 |  |  | labelled friendly | frnStartJemHadar, frnJemHadar, extJemHadar, Timer | Jem'Hadar Soldier, Jem'Hadar Third, Timer, Jem'Hadar Veteran and 3 more | 7 in 3 missions |
| -1542973548 |  |  | used as a crowd | hstOrionPerimeter, Hurt Civilians | Patron, Reman Patron, Hurt Ferengi, Hurt Nausicaan and 3 more | 6 in 3 missions |
| -1240729618 |  |  | labelled friendly | frnAmbushJemHadar | Jem'Hadar Soldier, Jem'Hadar Second | 6 in 3 missions |
| -871705626 |  |  | labelled friendly | frnWave2JemHadar, frnWave3JemHadar | Jem'Hadar Heavy Escort, Jem'Hadar Attack Ship | 6 in 2 missions |
| -687023334 |  |  | labelled friendly | frnBorgCoop, frnBorgCoopAlcove19 | Cooperative Lieutenant, Liberated Drone, Liberated Tactical Drone, Liberated Heavy Tactical Drone | 6 in 2 missions |
| -1056130546 |  |  | labelled friendly | frnWave2BorgCoop |  | 5 in 3 missions |
| -1005786354 |  |  | labelled friendly | frnWave1BorgCoop |  | 5 in 3 missions |
| -787864088 |  |  | labelled friendly | frnWave2JemHadar, frnWave3JemHadar |  | 4 in 2 missions |
| -502547726 |  |  | labelled friendly | frnJemHadarAlcove24, frnJemHadarAlcove09&10 | Jem'Hadar Soldier, Jem'Hadar Veteran, First Jikar'iklan | 4 in 2 missions |
| -368429078 |  |  | labelled friendly | frnJemHadar | Jem'Hadar Soldier, Jem'Hadar Veteran | 4 in 2 missions |
| -636744678 |  |  | labelled friendly | frnBorgCoopAlcove05&06 | Cooperative Lieutenant, Kudal'akar | 3 in 3 missions |
| -485712102 |  |  | labelled friendly | frnBorgCoop | Cooperative Lieutenant | 3 in 3 missions |
| -1190541386 |  |  | correction: The children in Trill Death Do Us Part - Part I, who must not be killed. Squads that a mission needs defeated stay hostile. | Children, Guards | Children | 2 in 2 missions |
| -770929886 |  |  | labelled friendly | frnBorgCoop | Cooperative Lieutenant | 2 in 2 missions |
| -586400486 |  |  | labelled friendly | frnBorgCoopAlcove18 | Liberated Drone, Liberated Tactical Drone, Liberated Heavy Tactical Drone | 2 in 2 missions |
| -1827707028 |  |  | used as a crowd | Strolling people | Alien stroller, Local suit, Ferengi merchant, Alien tourist and 1 more | 1 in Shore Leave Under Siege |
| -1794147988 |  |  | used as a crowd | Cardassian visitors | Cardassian Union visitor | 1 in Shore Leave Under Siege |
| -1542492532 |  |  | used as a crowd | Civilians | Museum visitor, Bar patron, Visitor, Andorian visitor | 1 in Shore Leave Under Siege |

## Always hostile

Hostile in every mission. 116 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -401903904 | Cardassian | Cardassian squad - Captain 01 | default name |  | Gul Tamar | 1 in Memory Lane |
| -318121534 | Cardassian | Cardassian squad - Ens and Lt 01 | default name | Cardassian Squad - Secure Mess Hall, hstCardassian, hstCardassianHall1 |  | 5 in 4 missions |
| -167173438 | Cardassian | Cardassian squad - Ens and Lt 02 | default name | Cardassian Squad - Secure Cargo Bay |  | 8 in 2 missions |
| -1995785278 | Cardassian | Cardassian squad - Ens and Lt 03 | default name | hstCardassianRoom2, hstCardassian, hstCardassians, hstCardassianHall2 and 1 more | Technician, Senior Technician | 10 in 6 missions |
| -1794499132 | Cardassian | Cardassian squad - Ens Lt Cmd 02 | default name |  |  | 6 in Memory Lane |
| -1710602556 | Cardassian | Cardassian squad - Ens Lt Cmd 03 | default name |  |  | 3 in 2 missions |
| -1626705980 | Cardassian | Cardassian squad - Ens Lt Cmd 04 | default name | Cardassian Squad - Lt. Cmd - Defend Yourself, hstCardassian, hstCardassians, hstCardassianRoom2 and 1 more | True Way Soldier, Glinn Jarot | 10 in 8 missions |
| -687265598 | Cardassian | Cardassian squad - Ensigns only | default name | hstCardassianPatrol, hstCardassians, extCardassianRoom1 |  | 10 in 7 missions |
| -1643447100 | Devidian | Devidian squad - Captain 02 | default name | hstDevidianOps, extDevidianRoom1 | Vurgat, Devidian "Veledrus" | 4 in 4 missions |
| -536282974 | Devidian | Devidian squad - Ens and Lt 02 | default name | hstDevidianAux, hstDevidians, hstDevidiansShipyard, hstDevidiansClub47 and 7 more | Visitor, Umbral | 14 in 6 missions |
| -49749084 | Devidian | Devidian squad - Ens Lt Cmd 02 | default name | hstDevidiansClub47Wave1, extDevidianRoom1, hstDevice8Devidians |  | 4 in 4 missions |
| -838291568 | Fekihri | Fekihri squadron - Cruiser 01 | default name |  | I.F.S. Ship, I.F.S. Bazalope-D | 6 in More Than Just Missing |
| -821512048 | Fekihri | Fekihri squadron - Cruiser 02 | default name |  | I.F.S. Ship | 4 in More Than Just Missing |
| -737614448 | Fekihri | Fekihri squadron - Weak 01 | default name | Unknown Hostile Squadron | I.F.S. Ship, Hostile | 2 in 2 missions |
| -972569998 | Gorn | Gorn squadron - Frigate 01 | default name |  |  | 8 in 3 missions |
| -2146883660 | Hirogen | Hirogen squad - Captain 01 | default name | hstWave1Hirogen | Alpha Reytan | 3 in 3 missions |
| -2130104140 | Hirogen | Hirogen squad - Captain 02 | default name |  |  | 1 in Enemies of the Empire |
| -15798642 | Hirogen | Hirogen squad - Captain 03 | default name | Kazon 4 | Kazon | 2 in 2 missions |
| -1173780060 | Hirogen | Hirogen squad - Ens and Lt 01 | default name | hstClashHirogen, hstHirogen1, hstPatrol2 |  | 14 in 5 missions |
| -1157000540 | Hirogen | Hirogen squad - Ens and Lt 02 | default name | hstFinalHirogen, hstHirogen2, hstPatrol3 | Orion Thug, Orion Brute | 11 in 7 missions |
| -1140221020 | Hirogen | Hirogen squad - Ens and Lt 03 | default name | Group 2, Group 1, hstScanSiteHirogen, hstWave1IsoHirogen and 5 more | Nausicaan, Nausicaan Mercinary, Brutish Nausicaan | 21 in 8 missions |
| -1123441500 | Hirogen | Hirogen squad - Ens Lt Cmd 01 | default name | hstFinalHirogen, hstClashHirogen, hstHirogenAmbush1, hstHirogenTower |  | 10 in 5 missions |
| -1106661980 | Hirogen | Hirogen squad - Ens Lt Cmd 02 | default name | hstHirogenAmbush2, Group 3 |  | 3 in 3 missions |
| -1190559580 | Hirogen | Hirogen squad - Ensigns only | default name | hstClashHirogen, hstPatrol1, hstHirogenTower, Group 2 and 1 more |  | 7 in 5 missions |
| -1459031662 | Hirogen | Hirogen squadron - Battleship 01 | default name | Ferengi Marauder, hstWave2Hirogen, hstPrelnarHirogen, hstWave3Hirogen and 2 more | Keplis Cruiser, Ferengi Marauder, K.D.S. Mantappa, K.D.S. Velzin and 4 more | 11 in 5 missions |
| -1509370222 | Hirogen | Hirogen squadron - Cruiser 01 | default name | hstHirogen, hstPrelnarHirogen, hstWave1Hirogen, hstWave2Hirogen and 3 more | Keplis Battleship, Keplis Fighter, K.D.S. Alberont | 21 in 7 missions |
| -1475811182 | Hirogen | Hirogen squadron - Frigate 01 | default name | hstPrelnarHirogen, hstWave2Hirogen, hstWave1Hirogen, hstHirogen and 9 more | Fremen Fighter, Keplis Fighter, KDC Craft, KDC and 8 more | 33 in 8 missions |
| -1257426396 | Mirror Federation | Mirror Federation squad - Captain 02 | default name | Fremen Soldiers, hstECLIPSEfinal | Fremen Soldier, Obani Ensign, Obani Lieutenant, Obani Commander and 1 more | 4 in 3 missions |
| -1307764956 | Mirror Federation | Mirror Federation squad - Ens and Lt 01 | default name | hstECLIPSEperimeter, Keplis Force with Erdin | Obani Ensign, Incompetent Ferengi, Obani Lieutenant, Ferengi and 4 more | 9 in 4 missions |
| -1290985436 | Mirror Federation | Mirror Federation squad - Ens and Lt 02 | default name | Directorate Strike Team, Compound Security3, Compound Security1, hstECLIPSEperimeter | Compound Security, Keplis Security, Obani Ensign, Keplis Forces and 3 more | 9 in 5 missions |
| -1274205916 | Mirror Federation | Mirror Federation squad - Ens and Lt 03 | default name | hstECLIPSEfinal, Shrall's Goons 1, Naturals1, hstIrregulars4 and 6 more | Hooligan, Obani Ensign, Guerilla, Obani Goon and 4 more | 15 in 6 missions |
| -1240646876 | Mirror Federation | Mirror Federation squad - Ens Lt Cmd 02 | default name | hstNivayanIrregulars, Cafeteria Goons, hstGoonsTransporterRoom | Hooligan, Obani, ECLIPSE Goon, Mirror Universe Security Team and 8 more | 8 in 6 missions |
| -1223867356 | Mirror Federation | Mirror Federation squad - Ens Lt Cmd 03 | default name | hstNivayanIrregulars, Shrall's Goons 2, Keplis Forces | Mirror Universe Guard, Hooligan, Obani Goon, Keplis Soldier and 5 more | 7 in 5 missions |
| -1173871452 | Nausicaan | Nausicaan squadron - Cruiser 01 | default name | Alert Group 2, Final Wave 1, Wave 2, Optional - Hard and 5 more | Heavy Raider, Conclave Destroyer, Unknown Destroyer | 15 in 5 missions |
| -1140312412 | Nausicaan | Nausicaan squadron - Frigate 01 | default name | Alert Group, Final Wave 2, Spawn Wave 2, Wave 2 and 7 more | Conclave Frigate, Unknown Destroyer, Corsair | 21 in 8 missions |
| -1039697020 | Orion | Orion squadron - Battleship 01 | default name |  | O.S.S. Helera | 4 in 3 missions |
| -1006137980 | Orion | Orion squadron - Fighter 02 | default name |  |  | 1 in The Honour of Profit |
| -1626839924 | Reman | Lobby Reman squad - Ens Lt Cmd 03 | default name | Final Ferasans 2, Shiassi_2 |  | 4 in 2 missions |
| -1677178484 | Reman | Plaza Reman squad - Ens Lt Cmd 01 | default name | hstImperial2, hstImperialWave3N, Shiassi Thieves |  | 4 in 3 missions |
| -1610060404 | Reman | Reman squad - Captain 01 | default name | Lobby Reman squad - Ensigns only, Lobby Reman squad - Ens Lt Cmd 04, hstSkirmish3, hstImperialD and 8 more | Reman, Commander Jalnith, Shiassi Telepath Commander, Shiassi Telepath | 17 in 4 missions |
| -653726308 | Reman | Reman squad - Captain 02 | default name | Final Reman Squad | Subcommander Bakaar | 2 in 2 missions |
| -1660398964 | Reman | Reman squad - Ens and Lt 01 | default name | Plaza Reman squad - Ens and Lt Cmd 01, Reman squad - Ens Lt Cmd 01, shiassi 1, Ferasan Engineers and 2 more | Shiassi Telepath | 8 in 2 missions |
| -1693958004 | Reman | Reman squad - Ens and Lt 02 | default name |  |  | 2 in 2 missions |
| -1643619444 | Reman | Reman squad - Ens Lt Cmd 02 | default name | Shiassi3, Final Ferasans 4, Final Ferasans 6 |  | 5 in 2 missions |
| -1727517044 | Reman | Reman squad - Ensigns only | default name | Reman Chicken Squad, Plaza Reman squad - Ensigns only, hstSkirmish3, Final Ferasans 9 and 8 more | Reman Technician, Shiassi Telepathic Interrogator | 16 in 4 missions |
| -1710737524 | Reman | Reman squad - Ensigns only | default name | hstImperialWave1W, Final Ferasans 1 |  | 4 in 3 missions |
| -1744004084 | Reman | Reman squadron - Battleship 01 | default name | Unknown Vessel, Terellian Diamond Freighter, hstTerran, hstTerranWave4a and 1 more | Armoured Ferengi Cruiser, Unknown Vessel, I.S.S. Crichton, Advanced Ferengi Cruiser and 9 more | 9 in 7 missions |
| -1777563124 | Reman | Reman squadron - Cruiser 02 | default name | hstTerranReinforcements, hstTerranWave3b, hstTerranWave2Delta, hstTerranWave3Gamma | Ferengi Cruiser, Weak Ferengi Cruiser, Armoured Ferengi Cruiser, I.S.S. Sauron and 6 more | 7 in 4 missions |
| -620285062 | Reman | Reman squadron - Cruiser 02 | default name |  |  | 3 in Duritanium Man |
| -536387462 | Reman | Reman squadron - Fighter 02 - Fake Scimitar | default name | hstWave1LowerStarboard | Scimitar Dreadnought | 2 in 2 missions |
| -1760783604 | Reman | Reman squadron - Frigate 01 | default name | hstTerranReinforcements, hstTerran, hstTerranWave2b, hstTerranWave1Delta and 2 more | Weak Ferengi Cruiser, Armoured Ferengi Cruiser, I.S.S. Goldfinger, I.S.S. Stromberg and 6 more | 7 in 3 missions |
| -603505542 | Reman | Reman squadron - Frigate 01 | default name | hstWave3LowerStarboard |  | 3 in 2 missions |
| -1693665524 | Reman | Reman squadron - Weak 01 | default name | hstTerranWave2a, Figure out your next move | Weak Ferengi Cruiser, Armoured Ferengi Cruiser, I.S.S. Loki, I.S.S. Pyongyang | 3 in 3 missions |
| -401992260 | Romulan | Romulan squad - Captain 01 | default name | hstRomulanTertiary89571, hstRomulanSecondaryA | Ferasan Shiassi, Centurion, Hakeev, Ferasan Shiassi Honor Guard and 1 more | 6 in 4 missions |
| -234199364 | Romulan | Romulan squad - Captain 02 | default name | hstRomulanTertiary89421, hstRomulanSecondaryB | Centurion | 3 in 2 missions |
| -1207304796 | Romulan | Romulan squad - Ens and Lt 01 | default name | hstImperial, hstImperialBlastSurvivors, hstGeoTap, Ferasans 2 and 2 more | Uhlan, Centurion, Security officer | 16 in 7 missions |
| -1140253020 | Romulan | Romulan squad - Ens and Lt 02 | default name | hstImperialBlastVictims, hstImperialRomulan, hstImperialWave2S, hstLeavingSecondaryE and 5 more |  | 16 in 7 missions |
| -1056356444 | Romulan | Romulan squad - Ens and Lt 03 | default name | hstLeavingPrimaryN, hstImperialRomulan, hstImperial4, hstMessHall and 3 more | Romulan Senator, Major Troth | 14 in 6 missions |
| -989239132 | Romulan | Romulan squad - Ens Lt Cmd 01 | default name | Ja'rod Crew, hstImperialRomulan, hstImperial, Angry Romulans and 1 more | Romulan, Romulan Captain, Romulan Commander, Klingon and 2 more | 8 in 6 missions |
| -922121820 | Romulan | Romulan squad - Ens Lt Cmd 02 | default name | hstImperialRomulan |  | 4 in 4 missions |
| -771107932 | Romulan | Romulan squad - Ens Lt Cmd 04 | default name | hstImperialRomulan, hstCommand, hstImperialA, hstImperialWave4E and 3 more | Centurion | 15 in 6 missions |
| -1324759900 | Romulan | Romulan squad - Ensigns only | default name | hstCommand, Romulan squad - Ens Lt Cmd 01, hstImperialRomulan, hstImperialWarehouse and 3 more |  | 19 in 9 missions |
| -1140232810 | Romulan | Romulan squadron - Cruiser 01 | default name | hstImperial, hstBlockadeMainRow6, hstBlockadeMainRow2, 25th Century Romulan Cruiser and 1 more | Romulan Timeship Prototype, I.R.W. Zenekus, I.R.W. Shavara, I.R.W. Kharax | 14 in 7 missions |
| -1173791082 | Romulan | Romulan squadron - Cruiser 02 | default name | hstImperial, hstWave2ImpCruiser, hstWave3LowerPort, hstBlockadeMainRow4 | I.R.W. Traelar, I.R.W. Tarath, I.R.W. Avaru | 10 in 4 missions |
| -1408634218 | Romulan | Romulan squadron - Fighter 02 | default name | hstRomulan, hstImperial, hstWave2ImpFighter, Swarming Mines 1 and 7 more | Mine, Romulan Drone | 22 in 8 missions |
| -1224128618 | Romulan | Romulan squadron - Frigate 01 | default name | hstImperial, hstWave2ImpFrigate, hstRomulan, hstWave3UpperStarboard and 7 more |  | 35 in 9 missions |
| -972438634 | Romulan | Romulan squadron - Weak 01 | default name | hstRomulan, Swarming Mines 2, Swarming Mines 4, hstImperial | Mine | 17 in 4 missions |
| -183859772 | Saur | Saur enemy squad - Ens and Lt 02 | default name |  | Spider | 4 in More Than Just Missing |
| -116741692 | Saur | Saur enemy squad - Ens Lt Cmd 03 | default name |  | Spider | 1 in More Than Just Missing |
| -217418812 | Saur | Saur enemy squad - Ensigns only | default name | Cave spiders, Reptiles | Cave Spider, Lizard, Spider | 23 in 2 missions |
| -2012487204 | Sehlat | Sehlat enemy squad - Ens Lt Cmd 01 | default name |  |  | 1 in The Honour of Profit |
| -234337390 | True Way | True Way squadron - Battleship 01 | default name | hstFleetTrueWay |  | 5 in 3 missions |
| -284675950 | True Way | True Way squadron - Cruiser 01 | default name | hstTrueWay, hstFleetTrueWay, hstLeadTrueWay, hstTrueWayKillObj |  | 12 in 4 missions |
| -251116910 | True Way | True Way squadron - Frigate 01 | default name | hstTrueWay, hstFleetTrueWay, 05 - True Way Frigates |  | 13 in 6 missions |
| -2096621690 | Undine | Undine squadron - Cruiser 01 | default name |  |  | 4 in 2 missions |
| -2079842170 | Undine | Undine squadron - Cruiser 02 | default name |  |  | 2 in 2 missions |
| -2063062650 | Undine | Undine squadron - Frigate 01 | default name |  |  | 5 in 2 missions |
| -1995944570 | Undine | Undine squadron - Weak 01 | default name | Undine Patrol, Undine R, Undine Squadron | Gedda, Vyrma, Meluzin, Necturu and 8 more | 10 in 4 missions |
| -1223965960 | Warrigul | Warrigul enemy squad - Ens Lt Cmd 01 | default name |  | Sewer Creature, Megaran Drackal, Adult Megaran Drackal, Mature Megaran Drackal | 2 in 2 missions |
| -1291084040 | Warrigul | Warrigul enemy squad - Ensigns only | default name | Warrigul - Brig Timer 1, Wild Hornbacks, Observers, crtNagras and 1 more | Sewer Creature, Wild Hornback, Nagra, Hatham | 9 in 7 missions |
| -1173667360 |  |  | has to be defeated | hstElachi, hstWave2UpperStarboard, hstBlockadeTopRow3, hstBlockadeTopRow1 and 13 more | Ganaldan Rebel, Ganaldan Rebel Ship, Ganaldan Rebels, Elachi | 31 in 7 missions |
| -670571394 |  |  | has to be defeated | hstBorg, hstBorgPatrol1, hstBorgAlcove01, hstBorgPatrol2 and 5 more |  | 29 in 6 missions |
| -1257686890 |  |  | has to be defeated | hstImperial, hstImperialPralix, hstWave2ImpBattleship, hstWave3Battleship and 3 more | I.R.W. Pralix, I.R.W. S'harien, I.R.W. Tomalak, Shiassi Aftermarket Dreadnought | 24 in 6 missions |
| -1693898332 |  |  | has to be defeated | Corruption, Wave 2.1, Wave 2.2, Wave 2.3 and 4 more | Screev, Nanov, Shiassi Assault Epohh, Genetically Modified Epohh and 2 more | 22 in 7 missions |
| -1492590702 |  |  | has to be defeated | hstHirogen, hstPrelnarHirogen, hstWave2Hirogen, hstWave1Hirogen and 7 more | Unknown Cruiser, Unknown Escort, Unknown Shuttle | 20 in 6 missions |
| -871910030 |  |  | has to be defeated | hstWave3Borg, The Borg Queen | The Borg Queen, Borg Dreadnought | 15 in 6 missions |
| -1140052000 |  |  | has to be defeated | hstPrelnarVoth, hstVoth, Shiassi Squad 1 |  | 14 in 6 missions |
| -888689550 |  |  | has to be defeated | hstWave2Borg, hstWave1Borg, hstWave3Borg |  | 14 in 5 missions |
| -603164438 |  |  | has to be defeated | hstScanSiteVoth, hstPatrolVothPathE, hstPatrolVothPathMiddle, hstPatrolVothPathS |  | 14 in 4 missions |
| -972598914 |  |  | has to be defeated | hstBorg |  | 13 in 5 missions |
| -1039363616 |  |  | has to be defeated | hstPrelnarVoth, Voth Automated Defence, hstVoth | Voth Automated Defence | 12 in 5 missions |
| -989019424 |  |  | has to be defeated | hstPrelnarVoth | Ferasan Aftermarket Frigate, Ferasan Aftermarket Cruiser, Voth Tech Shiassi Mobile Base Dreadnought | 12 in 6 missions |
| -653910930 |  |  | has to be defeated | hstWave1Borg, hstWave2Borg, Borg Queen, Unknown Ship | Borg Queen | 11 in 7 missions |
| -653584914 |  |  | has to be defeated | crtSandSpidersWander, Shadow Beings, crtSandSpidersW, crtSandSpidersE and 2 more | Sand spider, Shadow Being, Unmodified Feral Epohh | 11 in 3 missions |
| -2130238346 |  |  | has to be defeated | hstFleetBreen, Shiassi Squadron, hstBreen, hstLeadBreen and 2 more |  | 10 in 6 missions |
| -1224011552 |  |  | has to be defeated | hstWave2LowerPort, hstBlockadeUpperRow2, hstBlockadeUpperRow5, hstWave1Elachi and 2 more | Rebel Ship, Ganaldan Rebel Ship, Ganaldan Rebel | 10 in 3 missions |
| -1089707808 |  |  | labelled hostile | hstPrelnarVoth, hstVoth |  | 10 in 4 missions |
| -938944858 |  |  | has to be defeated | hstJemHadar, hstJemHadarPatrol, hstJemHadarHall1, hstJemHadarHall2 and 2 more |  | 10 in 5 missions |
| -2147017866 |  |  | has to be defeated | hstFleetBreen, Tarellian Diamond Clipper, hstWave4Breen, Ferasan Heavy Squad and 1 more | Tarellian Diamond Clipper | 8 in 7 missions |
| -2130169728 |  |  | labelled hostile | hstBorg, hstBorgAlcove05&06, hstBorgAlcove09&10 | Borg Infected | 8 in 3 missions |
| -1794342644 |  |  | has to be defeated | hstTerran, hstTerranWave3a, hstTerranWave2Gamma, hstTerranWave3Beta | I.S.S. Carter, I.S.S. Brittan B, Ganaldan Rebel, I.S.S. Drax | 7 in 4 missions |
| -1274290210 |  |  | has to be defeated | Unknown Ship, Elachi Squadron | Elachi, Ganaldan Rebel | 7 in 3 missions |
| -855143810 |  |  | has to be defeated | hstBorg |  | 7 in 4 missions |
| -754467970 |  |  | labelled hostile | hstBorg |  | 7 in 3 missions |
| -183762452 |  |  | has to be defeated | hstFinalVoth, hstPatrolVothPathNW, hstScanSiteFinalVoth |  | 7 in 3 missions |
| -16379274 |  |  | has to be defeated | hstFleetBreen, hstBreenTransports, hstWave3Breen | Shiassi Allied Ferasan Heavy Cruiser | 6 in 3 missions |
| -2063120266 |  |  | has to be defeated | hstBreenGuard, Station Defenses | Station Defenses | 5 in 3 missions |
| -1559437082 |  |  | has to be defeated | hstDrillSiteVoth |  | 5 in 3 missions |
| -1022849908 |  |  | has to be defeated | hstBreen, hstBreenEntrance, Genetic Creatures | Genetically Modified Epohh, Genetically Modified Sehlat, Genetically Modified Hatham, Genetically Modified Nanov and 1 more | 5 in 5 missions |
| -905469070 |  |  | has to be defeated | hstWave3Borg |  | 5 in 5 missions |
| -888523064 |  |  | labelled hostile | hstWave1IsoJemHadar, hstWave2IsoJemHadar | First Jikar'iklan | 4 in 2 missions |
| -1089882460 |  |  | has to be defeated | hstWave2Hirogen, Group 2 |  | 3 in 3 missions |
| -83144732 |  |  | has to be defeated | Shiassi Drones, Elachi Squadron | Shiassi Drone, Elachi | 3 in 2 missions |
| -1123256600 |  |  | labelled hostile | hstClashVoth |  | 2 in 2 missions |
| -502542110 |  |  | labelled hostile | hstDrillSiteVoth |  | 2 in 2 missions |
| -150479234 |  |  | labelled hostile | hstBorgAlcove24 |  | 2 in 2 missions |

## Hostile in Starfleet missions

Not known for Klingon missions. Some of these are probably Klingon squads. 185 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -720789590 |  |  | has to be defeated | extDevidianEns, hstDevidiansClub47, hstDevidianPatrol, extDevidians and 17 more | Visitor | 38 in 5 missions |
| -1073194332 |  |  | has to be defeated | Ambush 2, Alert Group, Wave 1, Ambush 1 and 8 more | Conclave Frigate, Conclave Destroyer, Unknown Destroyer, Corsair | 28 in 6 missions |
| -1324544476 |  |  | has to be defeated | hstECLIPSEperimeter, hstECLIPSEfinal, hstGoons, Sajan Ambush Squad and 10 more | ECLIPSE Goon, Miner, Natural, Admiral Quinn and 1 more | 23 in 4 missions |
| -150215972 |  |  | has to be defeated |  |  | 23 in 4 missions |
| -234321500 |  |  | has to be defeated | extDevidianRoom1, hstDevidianGenerators, hstDevidians, extDevidians and 10 more | Visitor, Umbral, Devidian "Lukag" | 19 in 6 missions |
| -1794379036 |  |  | has to be defeated | Rapacious Dreadnaught, Rapacious Escort, Rapacious Battleship, hstWave2Battleship and 5 more | Rapacious Dreadnaught | 16 in 5 missions |
| -1693855306 |  |  | has to be defeated | hstNausicaanPerimeter, Group 2, Android Ambush, Base Defense 0 and 1 more |  | 16 in 6 missions |
| -1324803690 |  |  | has to be defeated | hstRomulan, hstImperial, hstWave2ImpFighter, hstWave1UpperPort and 5 more |  | 15 in 3 missions |
| -385133310 |  |  | has to be defeated | Arun Wave 11, Arun Wave 2, Arun Wave 3 | Trident Cruiser, Unidentified Vessel, Arun Remnant Cruiser | 15 in 2 missions |
| -1492569162 |  |  | has to be defeated | hstGuardsAnteroomW, hstGuardsAnteroomE, hstGuardsAnteroomN, hstGuardsAnteroomS and 6 more |  | 13 in 5 missions |
| -636958814 |  |  | has to be defeated | hstDevidianGenerators, hstDevidiansRequisitions, hstDevidiansOutsideClub47, hstDevidiansClub47 and 9 more |  | 13 in 4 missions |
| -1425451850 |  |  | has to be defeated | Guards, Combat 2, Patrol |  | 12 in 5 missions |
| -1391948390 |  |  | has to be defeated | hstJemHadarTransports, hstWave2JemHadar, Sat Reinf 1, Final Battle R3 and 2 more |  | 12 in 3 missions |
| -1492131560 |  |  | has to be defeated | crtFeatherMonkeys, Museum Security, Alvania Tazik | Arachnid, Crazed Feather Monkey, Tracker | 11 in 7 missions |
| -1441830788 |  |  | labelled hostile | hstImperial, Ozakduun, frnCommand, frnTelegängersTower and 2 more | Ozakduun warrior, Centurion, Telegänger, Romulan Republic Officer and 8 more | 11 in 6 missions |
| -1324561928 |  |  | has to be defeated | Elachi Squad, Elachi Researchers, hstPowerplant, hstSkirmish1 and 4 more | Elachi, Elachi Grunt, Elachi Technician, Elachi Scanner and 1 more | 11 in 3 missions |
| -1123532892 |  |  | has to be defeated | Final Wave 2, Keklash, Optional - Hard, Ambush 2 and 1 more | Conclave Battlecruiser, Keklash, Unknown Destroyer, Conclave Destroyer and 5 more | 11 in 4 missions |
| -922140236 |  |  | has to be defeated | RF2, hstWave1Cardassian, hstWave3Cardassian, hstCardassiansFrigate | Rebel Skirmisher | 10 in 4 missions |
| -469218660 |  |  | has to be defeated | Final Battle R, hstWave4JemHadar, hstJemHadarReinforcements, Sat Ambush 1 and 3 more |  | 10 in 3 missions |
| -167291264 |  |  | has to be defeated | hstGornPerimeter |  | 10 in 4 missions |
| -1710560058 |  |  | has to be defeated |  | Tholian invader | 9 in 2 missions |
| -1207087836 |  |  | has to be defeated | hstNivayanIrregulars, Naturals3, Naturals2, hstIrregularsA and 3 more | Hooligan, Natural, Guerilla, Terrorist and 3 more | 9 in 5 missions |
| -603333196 |  |  | has to be defeated | Second wave, hstCardassianGuard, RF1, Wave 1 and 1 more | Rebel Skirmisher | 9 in 2 missions |
| -485837358 |  |  | has to be defeated | Targ Group 2, Targ Group 1, Timer 1, Timer 2 and 2 more |  | 9 in 5 missions |
| -1945424140 |  |  | has to be defeated | hstHeraldEns, hstDevice3Heralds, hstHeraldsI, hstHeraldsJ and 1 more |  | 8 in 2 missions |
| -66381838 |  |  | has to be defeated | hstIconianFrigate, hstWave2Herald, hstWave3Herald |  | 8 in 2 missions |
| -2146931318 |  |  | has to be defeated | hstBreenPatrol, hstBreen, extBreenRoom1, hstBreenRoom1 |  | 7 in 4 missions |
| -1979167324 |  |  | has to be defeated | hstDevidians, extDevidians, hstDevidiansHub, extDevidianRoom1 and 1 more |  | 7 in 5 missions |
| -1492531560 |  |  | has to be defeated | Wave 2.3 |  | 7 in 4 missions |
| -1408758636 |  |  | has to be defeated | Keplis Directorate, Keplis Armada, Rekella, Fremen Armada and 1 more | Keplis Frigate, Keplis Cruiser, Ferengi Marauder, Keplis Carrier and 4 more | 7 in 4 missions |
| -1257520402 |  |  | has to be defeated | hstHeraldLt, hstDevice8Heralds, hstHeraldsN, hstHeraldsO and 2 more |  | 7 in 2 missions |
| -1207322700 |  |  | has to be defeated | Wave 2, hstWave2Cardassian | Rebel Cruiser, Rebel Battleship | 7 in 2 missions |
| -1089973852 |  |  | has to be defeated | Ambush R3, Raiders - Fighters 2 | Salvage Drone, Lobaan Fighter, Pirate Fighter | 7 in 2 missions |
| -972290816 |  |  | has to be defeated | hstDevice7Heralds, hstHeraldLt, hstHeraldsT, hstHeraldsP and 3 more |  | 7 in 2 missions |
| -821571470 |  |  | has to be defeated |  |  | 7 in 3 missions |
| -636737302 |  |  | has to be defeated |  |  | 7 in 2 missions |
| -401746632 |  |  | has to be defeated | hstNivayanIrregulars, The Circle, Naturals5, hstECLIPSEfinalSigma | Hooligan, Circle Operative, Natural, Cell Leader and 6 more | 7 in 5 missions |
| -116696318 |  |  | has to be defeated | Arun Wave 12 | Trident Frigate, Arun Remnant Frigate | 7 in 2 missions |
| -1844664858 |  |  | has to be defeated | Wave 3, Wave 1 |  | 6 in 2 missions |
| -1610059374 |  |  | has to be defeated | 04 - Timer, hstKlingonLead, hstDrones, Qo'Nos Station Defenses | Qo'Nos Defenses | 6 in 5 missions |
| -1442193000 |  |  | has to be defeated |  |  | 6 in 3 missions |
| -569740582 |  |  | has to be defeated | Bluegill Squad | Bluegill-infected Borg | 6 in 2 missions |
| -519527256 |  |  | has to be defeated | hstJemHadar, hstJemHadarRoom4, extJemHadarOgalatan | Ogal'atan | 6 in 4 missions |
| -502464768 |  |  | has to be defeated |  |  | 6 in 3 missions |
| -401824504 |  |  | has to be defeated | Admiral Aaron, Infected Crew Memeber, Shadow Beings, Infected Crew and 2 more | Shadow Being, Infected Crew Memeber, Infected crew member | 6 in 2 missions |
| -368265464 |  |  | has to be defeated | Shadow Creepers, Shadow Creeper | Shadow Being, Shadow Creeper | 6 in 3 missions |
| -133523524 |  |  | has to be defeated | Rmidt's Squad, hstRomulanTertiary89473, hstRomulanSecondaryC, TalShiarBoss and 1 more | Romulan, Royal Guard, Centurion, Chairwoman Taloa | 6 in 3 missions |
| -2012466138 |  |  | has to be defeated |  |  | 5 in Entropy [SSF-3] |
| -1861499154 |  |  | labelled hostile | hstElachiF, hstElachiD, hstElachiC, hstElachiE and 1 more |  | 5 in Trouble In Paradise [Ico] |
| -1492174980 |  |  | labelled hostile | hstImperial, extImperial, frnTelegängersTower | Centurion, Field Operative, Telegänger, Commander | 5 in 3 missions |
| -1341555274 |  |  | has to be defeated | Base Defense 1, Patrol |  | 5 in 3 missions |
| -905165056 |  |  | has to be defeated | hstDevice6Heralds, hstPitHeralds, hstHeraldsR, hstHeraldsS and 1 more |  | 5 in 2 missions |
| -771126604 |  |  | has to be defeated | RF3, hstWave3CardassianBattleship, hstTrueWayDaclor | Rebel Battleship, Daclor | 5 in 4 missions |
| -737349846 |  |  | has to be defeated | Rogue Klingon Squadron | Morsq'vaH, Heq'paH, Aq'tlheH, Jej'pu' and 4 more | 5 in 2 missions |
| -687143954 |  |  | has to be defeated | enemy, Shadow Beings | Shadow Being, Starfleet Ensign Jan, Starfleet Lieutenant Hyatt, Starfleet Lieutenant Firkins | 5 in 5 missions |
| -636805394 |  |  | has to be defeated | Shadow Beings, crtBoliskaar | Shadow Being, Shawdow Being, Boliska | 5 in 2 missions |
| -603164118 |  |  | has to be defeated |  |  | 5 in 2 missions |
| -569687314 |  |  | has to be defeated | crtMastiffs, crtSnowSpidersS, crtSnowSpidersE, crtSandSpidersBuilding and 1 more | Celtrian snow spider, Holographic mastiff, Sand spider | 5 in 4 missions |
| -435328958 |  |  | has to be defeated | East Group, West Group, hstImperialWave3 |  | 5 in 3 missions |
| -334650042 |  |  | has to be defeated |  |  | 5 in 2 missions |
| -267896430 |  |  | has to be defeated | hstFleetTrueWay, 05 - True Way Cruisers, hstTrueWay |  | 5 in 4 missions |
| -100075364 |  |  | has to be defeated | hstWave4JemHadarBattleship, Warp-out Group 3, Final Battle 1, Final Battle 2 | Neural Harvester Ship | 5 in 3 missions |
| -33266394 |  |  | has to be defeated |  | Borg Drone, Even More Desperate Trill of Borg, Assimilated Captain Tamasov | 5 in 3 missions |
| -2146916224 |  |  | has to be defeated |  |  | 4 in 2 missions |
| -2113458826 |  |  | has to be defeated | hstFleetBreen, hstBreen, hstWave2BreenBattleship |  | 4 in 2 missions |
| -2063063900 |  |  | has to be defeated | hstDevidiansClub47Wave2, hstDevidiansClub47, hstDevidianRoom2, extDevidianRoom1 |  | 4 in 2 missions |
| -1844475298 |  |  | labelled hostile | hstImperial, walkers, frnRomulanRepublic | Uhlan, Centurion, Subcommander, Romulan walker and 5 more | 4 in 3 missions |
| -1794332166 |  |  | has to be defeated | hstIconianCruiser, hstWave2Herald, hstWave3Herald |  | 4 in 2 missions |
| -1743987974 |  |  | has to be defeated | hstWave2Herald, hstIconianCruiser, hstWave3Herald |  | 4 in 2 missions |
| -1710445044 |  |  | has to be defeated | hstTerran, hstTerranWave1b, hstTerranWave1Beta, hstTerranWave2Alpha |  | 4 in 2 missions |
| -1576465738 |  |  | has to be defeated |  |  | 4 in 4 missions |
| -1559503140 |  |  | has to be defeated |  | Tholian invader | 4 in 2 missions |
| -1542519172 |  |  | labelled hostile | hstImperial, extVacationersRomulan, Ambassador's Squad Rom | Uhlan, Commander, Centurion | 4 in 3 missions |
| -1458972520 |  |  | has to be defeated | Wave 2.1, Wave 2.2 |  | 4 in 2 missions |
| -1425516908 |  |  | has to be defeated | Freetraders3a, Freetraders3, Freetraders2a, Freetraders6 | Freetrader | 4 in Photonomy 2: Dawn's Angry Light |
| -1425413480 |  |  | has to be defeated | Undine, Wave 1, Ji'Goro Wave | Undine Infiltrator | 4 in 2 missions |
| -1207186440 |  |  | has to be defeated | crtSpiderDrop1, crtSpiderDrop2, crtSpiders, Wild Animals - Objective | Celtrian snow spider, Hatham, Alpha Hatham | 4 in 2 missions |
| -1156954672 |  |  | has to be defeated |  |  | 4 in 2 missions |
| -1106644810 |  |  | has to be defeated |  |  | 4 in 3 missions |
| -1056374604 |  |  | has to be defeated | hstCardassian, hstCardassianTransports, hstWave4Cardassian, hstCardassiansCruiser |  | 4 in 3 missions |
| -1006129038 |  |  | has to be defeated |  |  | 4 in 2 missions |
| -955790478 |  |  | has to be defeated |  |  | 4 in 2 missions |
| -905451918 |  |  | has to be defeated | Timer1 | Ionization | 4 in 2 missions |
| -787996504 |  |  | labelled hostile | hstJemHadarRoom4, hstJemHadar, extJemHadarRoom1 |  | 4 in 2 missions |
| -586323880 |  |  | has to be defeated |  | Cadet Team A, Cadet Team B | 4 in 2 missions |
| -384967112 |  |  | has to be defeated | hstNivayanIrregulars, Compound Security2 | Guerilla, Compound Security, Cell Leader | 4 in 3 missions |
| -250635118 |  |  | has to be defeated | Kazon 3 | Rogue Borcallan Photonic Crew Member, Kazon | 4 in 3 missions |
| -133645660 |  |  | has to be defeated | hstDevidianCommand, hstDevidians, hstDevidiansOutsideClub47, hstDevice7Devidians | Visitor, Eidolon, Umbral | 4 in 4 missions |
| -2079899786 |  |  | labelled hostile | hstFleetBreen, hstBreenReinforcements |  | 3 in 2 missions |
| -2079798912 |  |  | has to be defeated | Gorn Redshirts | Gorn Agent | 3 in 2 missions |
| -2012423430 |  |  | has to be defeated | hstIconianFighter, hstWave3Herald |  | 3 in 2 missions |
| -1794185636 |  |  | has to be defeated | Mirror Universe Battleship |  | 3 in 2 missions |
| -1727224564 |  |  | has to be defeated | Keplis Fighters, hstTerranWave1a, I.S.S. Romero | Keplis Fighter, I.S.S. Romero, I.S.S. Ajax | 3 in 3 missions |
| -1643559772 |  |  | has to be defeated | Wave 1.1, Wave 1.2, Alien Squad | Fek'Ihri | 3 in 2 missions |
| -1643536478 |  |  | has to be defeated | hstKlingonBuilding |  | 3 in 2 missions |
| -1593144874 |  |  | has to be defeated |  |  | 3 in 2 missions |
| -1475752040 |  |  | has to be defeated | G1, G2 |  | 3 in 2 missions |
| -1375140456 |  |  | has to be defeated | Un-Six | Undine | 3 in 2 missions |
| -1358214924 |  |  | has to be defeated | hstWave3Herald, hstIconianBattleship |  | 3 in 2 missions |
| -1156813832 |  |  | has to be defeated | hstImperialB, hstElachi, Elachi Squad | Elachi | 3 in 3 missions |
| -1090035580 |  |  | has to be defeated | Orion Syndicate |  | 3 in 3 missions |
| -888635492 |  |  | has to be defeated | hstWave1JemHadar, hstWave4JemHadar |  | 3 in 2 missions |
| -686984128 |  |  | labelled hostile | hstImperialWave2 |  | 3 in 2 missions |
| -670364434 |  |  | has to be defeated | Shadow Beings, Infected Crew Memebers, Infected Crew | Infected Crew Memeber, Unknown Being, Infected Crew Member | 3 in AA: Adrift [S1-E1] |
| -636726998 |  |  | has to be defeated | Rogue Klingon Squadron | Vosq'vaH, WornaQ'veH, Etlh'letlh, MavaQ and 4 more | 3 in 2 missions |
| -603390572 |  |  | has to be defeated |  |  | 3 in 2 missions |
| -535751440 |  |  | labelled hostile | Alert, hstGoonsLShana |  | 3 in 2 missions |
| -368436270 |  |  | has to be defeated |  |  | 3 in AA: EXTINCTION [S2-E2] |
| -368187592 |  |  | labelled hostile | hstNivayanIrregulars | Guerilla, Cell Leader, Terrorist, EMH | 3 in 2 missions |
| -234104844 |  |  | has to be defeated | hstPowerplant, hstSkirmish1, hstElachi |  | 3 in 2 missions |
| -116487026 |  |  | has to be defeated | Kazon 1, Kazon 2 | Kazon | 3 in 2 missions |
| -49868928 |  |  | has to be defeated |  |  | 3 in AA: Adrift [S1-E1] |
| -2096679306 |  |  | labelled hostile | hstFleetBreen |  | 2 in Ghosts of War, Part IV |
| -2079605284 |  |  | has to be defeated |  | Tracker | 2 in 2 missions |
| -2046283130 |  |  | has to be defeated | Undine Groundskeeper Unit | Yautli, Tlatoc, Ixtlil, Axolotl and 2 more | 2 in 2 missions |
| -2029476214 |  |  | labelled hostile | hstBreen, hstBreenN |  | 2 in 2 missions |
| -1995902336 |  |  | has to be defeated |  |  | 2 in 2 missions |
| -1945218212 |  |  | has to be defeated |  | Cadet Team C, Ferengi Cruiser, Armoured Ferengi Cruiser, Weak Ferengi Cruiser | 2 in 2 missions |
| -1928800374 |  |  | has to be defeated | hstBreenS |  | 2 in 2 missions |
| -1928667966 |  |  | has to be defeated | extStarfleetRoom3 | Enslaved Monticello crew member | 2 in 2 missions |
| -1811411054 |  |  | has to be defeated | hstDrones |  | 2 in 2 missions |
| -1811410804 |  |  | labelled hostile | hstBreenE, extBreenRoom1 |  | 2 in Ghosts of War, Part VI |
| -1727514228 |  |  | has to be defeated | hstBreen, hstBreenN |  | 2 in 2 missions |
| -1710741870 |  |  | has to be defeated |  | Relic Drone | 2 in 2 missions |
| -1660226620 |  |  | has to be defeated | Wave 3, extDevidianRoom1 | Phased Replicate, Prometheus Form | 2 in 2 missions |
| -1626733114 |  |  | has to be defeated | hstDevidiansClub47Wave3, Umbra Prime & Support |  | 2 in 2 missions |
| -1442296428 |  |  | has to be defeated | Ozakduun enemies, Freetraders2 | Freetrader, Ozakduun warrior | 2 in 2 missions |
| -1257658698 |  |  | has to be defeated | Combat 1, Android Ambush |  | 2 in 2 missions |
| -1173734192 |  |  | has to be defeated | Thugs2 | Thug | 2 in 2 missions |
| -1157091932 |  |  | has to be defeated | hstNausicaan |  | 2 in 2 missions |
| -1123317264 |  |  | has to be defeated | hstSkirmish4, hstElachiA |  | 2 in 2 missions |
| -1073256060 |  |  | has to be defeated |  |  | 2 in 2 missions |
| -1039411224 |  |  | has to be defeated | hstSkirmish2, hstImperial1 |  | 2 in Valley of the Shadow 3 [Rom][F] |
| -1039250572 |  |  | has to be defeated |  | Rogue Borcallan Photonic Crew Member | 2 in Photonomy 5: Hidden in Shadows |
| -1022573058 |  |  | has to be defeated | hstDevice2Heralds, hstHeraldLt |  | 2 in Ghost's Gambit [Ico] |
| -939010958 |  |  | has to be defeated |  |  | 2 in Gemini [SSF-1] |
| -854820864 |  |  | labelled hostile | hstHeraldsQ, hstHeraldsH |  | 2 in Trouble In Paradise [Ico] |
| -838225244 |  |  | has to be defeated | hstImperialBlastSurvivors, hstRomulanTertiary39471 | Centurion | 2 in 2 missions |
| -737658456 |  |  | has to be defeated | Dominion Squad - Secure Mess Hall, hstJemHadar |  | 2 in 2 missions |
| -686740264 |  |  | has to be defeated | Drones 1, Drones 2 |  | 2 in Refraction [SSF2-4] |
| -636639936 |  |  | has to be defeated |  |  | 2 in Inversion [SSF2-2] |
| -502737004 |  |  | has to be defeated | Boss | Sparc Turret, Commander Raza | 2 in 2 missions |
| -485957484 |  |  | has to be defeated |  |  | 2 in 2 missions |
| -385044984 |  |  | has to be defeated | Shadow Creepers | Voth Raptor | 2 in 2 missions |
| -116235756 |  |  | labelled hostile | hstGoonsOffScreen |  | 2 in Mirrorball |
| -2062874386 |  |  | has to be defeated | Elachi Squad | Elachi | 1 in The Anger in the Sky |
| -2045765174 |  |  | has to be defeated | hstMonticello | U.S.S. Monticello (Alpha), U.S.S. Monticello (Beta), U.S.S. Monticello (captain's yacht) | 1 in Ghosts of War, Part II |
| -1861733248 |  |  | has to be defeated |  |  | 1 in Gemini [SSF-1] |
| -1827748516 |  |  | has to be defeated |  | Weak Ferengi Cruiser, Armoured Ferengi Cruiser | 1 in Photonomy 5: Hidden in Shadows |
| -1777836672 |  |  | has to be defeated |  |  | 1 in Gemini [SSF-1] |
| -1677051946 |  |  | has to be defeated |  |  | 1 in AA: EXTINCTION [S2-E2] |
| -1676737170 |  |  | has to be defeated |  | Captain Kohmar | 1 in Entropy [SSF-3] |
| -1660339292 |  |  | has to be defeated |  |  | 1 in Apex [AEI] |
| -1593145130 |  |  | has to be defeated |  |  | 1 in AA: EXTINCTION [S2-E2] |
| -1408117276 |  |  | has to be defeated |  |  | 1 in Refraction [SSF2-4] |
| -1375156594 |  |  | has to be defeated |  |  | 1 in Eons [AEI] |
| -1357838618 |  |  | has to be defeated | hstGoonsLobby |  | 1 in Mirrorball |
| -1308039026 |  |  | has to be defeated |  | Relic Drone | 1 in Eons [AEI] |
| -1257576744 |  |  | has to be defeated |  |  | 1 in Entropy [SSF-3] |
| -1123399208 |  |  | has to be defeated |  |  | 1 in AA: EXTINCTION [S2-E2] |
| -1022869860 |  |  | labelled hostile | hstWave3Jem'Hadar |  | 1 in Ghosts of War, Part V |
| -922231438 |  |  | has to be defeated | Keplis Directorate Fighters | Keplis Fighter | 1 in Class Dismissed - Part I |
| -888521760 |  |  | has to be defeated | Sphere Builders |  | 1 in Mission 7183 |
| -787953008 |  |  | has to be defeated | Fek'Ihri Battle Unit | Fek'Ihri Dreadnought | 1 in The Anger in the Sky |
| -754132480 |  |  | has to be defeated | hstHeraldCmd |  | 1 in Ghost's Gambit [Ico] |
| -737328320 |  |  | has to be defeated |  |  | 1 in Inversion [SSF2-2] |
| -687071190 |  |  | has to be defeated |  |  | 1 in Entropy [SSF-3] |
| -670548232 |  |  | has to be defeated | Bulk Squad | Jeremy Jammer | 1 in The Improbable Bulk |
| -670438232 |  |  | has to be defeated |  |  | 1 in Refraction [SSF2-4] |
| -653477110 |  |  | has to be defeated | Preeminent Rapacious & Support |  | 1 in Mission 7181 |
| -637064582 |  |  | has to be defeated | hstWave3UpperPort |  | 1 in Valley of the Shadow 3 [Rom][F] |
| -620232292 |  |  | has to be defeated | hstJemHadar |  | 1 in Ghosts of War, Part III |
| -619886760 |  |  | has to be defeated |  |  | 1 in Photonomy 5: Hidden in Shadows |
| -569946502 |  |  | labelled hostile | hstWave2LowerStarboard |  | 1 in Valley of the Shadow 3 [Rom][F] |
| -552858088 |  |  | has to be defeated | hstHeraldsY |  | 1 in Trouble In Paradise [Ico] |
| -502564360 |  |  | has to be defeated | hstIconianFighter |  | 1 in Ghost's Gambit [Ico] |
| -435498798 |  |  | has to be defeated | crtSpiders2 | Giant Spider | 1 in Ghosts of War, Part II |
| -402058548 |  |  | has to be defeated |  |  | 1 in Entropy [SSF-3] |
| -384997562 |  |  | has to be defeated |  |  | 1 in Entropy [SSF-3] |
| -334984292 |  |  | labelled hostile | hstJemHadarGuard |  | 1 in Ghosts of War, Part V |
| -334375184 |  |  | has to be defeated |  |  | 1 in Refraction [SSF2-4] |
| -250896398 |  |  | has to be defeated |  |  | 1 in Entropy [SSF-3] |
| -183998830 |  |  | has to be defeated |  |  | 1 in The Improbable Bulk |
| -167080252 |  |  | has to be defeated | crtSpiders1 | Giant Spider | 1 in Ghosts of War, Part II |
| -16049916 |  |  | has to be defeated | Redacted | [Redacted] | 1 in Mission 7181 |

## Hostile in Klingon missions

Not known for Starfleet missions. Some of these are probably Starfleet squads. 4 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -636946788 |  |  | has to be defeated | Final Ferasans 3, Final Ferasans 10 - Shiassi Captain, Final Ferasans 12 - Shiassi Captains 2 | Shiassi Commander | 4 in Honor of the Empire |
| -1610000732 |  |  | has to be defeated | Modified Epohhs, Fek'Ihri Squad | Modified Epohh, Fek'ihri | 2 in 2 missions |
| -368378438 |  |  | has to be defeated | First Mutant Epohh | Epohh?, Shiassi Assault Epohh, Shiassi Hyper-Enhanced Nanov | 2 in 2 missions |
| -334884934 |  |  | has to be defeated | Rowai-sek, Fek'Ihri Squad | Fek'ihri, Shiassi Epohh | 2 in 2 missions |

## Unknown

No evidence either way. The game treats them as hostile. 132 stock squads.

| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |
|---|---|---|---|---|---|---|
| -1391586196 |  |  |  | extPlayersSlots, City, extPlayersPoker, extPlayersDabo and 10 more | Ferengi Trader, Uhlan, Starfleet Officer, Fesarian Dignitary and 37 more | 38 in 8 missions |
| -133250704 |  |  |  | extHoloDealersPoker, extImperialRepair, extHoloDealersBlackjack, extHoloDealersBaccarat and 11 more | Ferengi Trader, Tracker, Technician, Ferengi Executive and 26 more | 30 in 7 missions |
| -2146675700 |  |  |  | Klingon Squad, Starbase personnel, Klingon patrol | Klingon, Alien, Y'zach Civilian, Alien Traveler | 22 in 6 missions |
| -301376334 |  |  |  | Cardassian Frigates, Patrol, Ferengi Marauder, Portal 1 - R and 2 more | I.O.D. Destroyer, Beta Drone, Ferengi Marauder | 12 in 8 missions |
| -15791716 |  |  |  | Easy Buff | Salvage Drone | 11 in 3 missions |
| -1659837026 |  |  |  | Portal 1 - R, Final Reinf 1, Voth Friendly |  | 10 in 8 missions |
| -2112865636 |  |  |  | Final Reinf 1, Hab - R, Klingon squadron |  | 8 in 7 missions |
| -955507698 |  |  |  |  |  | 8 in 2 missions |
| -1727009920 |  |  |  | extGeoTap, extImperialSeniorStaff, 00 - Squad Waiting for attack, 01 - Squad After Attack and 1 more | Technician, Centurion, Ensign Engineering Officer, Klingon Warrior and 2 more | 7 in 3 missions |
| -1945118322 |  |  |  | extECLIPSE, extKenessansOps, Tower | "Lambda", "Eta", "Upsilon", "Tau" and 2 more | 5 in 4 missions |
| -1609793282 |  |  |  | Demons, Demons7, Demons8, Demons4 | Demon | 5 in Trill Death Do Us Part - Part I |
| -1022741308 |  |  |  |  | Tholian intruder, Tholian invader | 5 in Shore Leave Under Siege |
| -770940892 |  |  |  | 23rd Century Romulans |  | 5 in Time Out of Mind |
| -603192282 |  |  |  |  |  | 5 in Time Out of Mind |
| -1760897082 |  |  |  | Mixed Group | Tholian intruder, Child, Lt. Cmdr. Darius Mangold | 4 in 2 missions |
| -1592897430 |  |  |  | extImperialCargo, extLabTechs, extStarfleetOps | Cargo inspector, R&D Engineer, R&D Scientist, Assayer and 1 more | 4 in 4 missions |
| -1442793000 |  |  |  | crtHoloMonkeysHilltop | Crazed Holo-Monkey | 4 in Trouble In Paradise [Ico] |
| -1190513712 |  |  |  | Thugs | Thug, Jorbek, Denia, Hisan | 4 in 3 missions |
| -1005844694 |  |  |  |  | Klingon Cruiser, Romulan Cruiser | 4 in Time Out of Mind |
| -787766044 |  |  |  | Demons6, Demons5, Demons2, Demons3 | Demon | 4 in Trill Death Do Us Part - Part I |
| -720596700 |  |  |  | Romulan Warbird |  | 4 in Time Out of Mind |
| -1828014650 |  |  |  |  | Tholian invader | 3 in 2 missions |
| -1526194028 |  |  |  | Ferasans 1, Ferasans 2 |  | 3 in 2 missions |
| -1492634988 |  |  |  | Thugs3, Petty thugs | Thug, Lethean thug, Ferasan, Orion pirate and 2 more | 3 in 3 missions |
| -1475855468 |  |  |  | VILLAINS, Freetraders1, Freetraders5 | Freetrader, Villain | 3 in 2 missions |
| -1341281450 |  |  |  | extTerran, Voth Bulwark Dreadnought - Warp In, Voth Dreadnought - Warp In | I.S.S. Blofeld, I.S.S. Liparus, I.S.S. Panem | 3 in 2 missions |
| -1240745480 |  |  |  | crtNagras | Nagra, Megaran Drackal, Adult Nagra, Adult Megaran Drackal | 3 in 2 missions |
| -989069298 |  |  |  |  |  | 3 in AA: EXTINCTION [S2-E2] |
| -922065212 |  |  |  |  | Tholian intruder | 3 in Shore Leave Under Siege |
| -720802390 |  |  |  | Melani's Squad, Melani D'ian's Rescue Squad | Melani D'ian's Bodyguard, Melani D'ian | 3 in 2 missions |
| -620025874 |  |  |  | crtSnowSpidersS, crtSnowSpidersE, Shadow Beings | Celtrian snow spider, Shadow Being | 3 in 2 missions |
| -603246354 |  |  |  | crtSnowSpidersS, crtSnowSpidersE | Celtrian snow spider | 3 in 2 missions |
| -368380718 |  |  |  | crtArthropods | Baby Sand Scorpion, Sand Scorpion, Adult Sand Scorpion | 3 in Valley of the Shadow 2 [Rom][F] |
| -351688010 |  |  |  | Klingons in Line | Artok, Horta, Captain Tor'ket | 3 in 2 missions |
| -334722516 |  |  |  |  | Romulan Cruiser, Romulan Battleship | 3 in Time Out of Mind |
| -83394688 |  |  |  | S'taass's crew |  | 3 in 3 missions |
| -2129902874 |  |  |  | Wave 2 |  | 2 in Apex [AEI] |
| -2046051620 |  |  |  | Cave spiders | Cave Spider | 2 in [AEI] Lightning in a Bottle |
| -1912071296 |  |  |  | Ferasan Wanderers | Ferasan | 2 in 2 missions |
| -1894839664 |  |  |  |  |  | 2 in 2 missions |
| -1844486548 |  |  |  | space dust | unknown reading, Kirri | 2 in Shore Leave Under Siege |
| -1760682396 |  |  |  | extTerran, Voth Bastion Flight Deck Cruiser - Warp In | I.S.S. Sauron, I.S.S. Dent, I.S.S. Scaramanga, I.S.S. Mordor and 4 more | 2 in 2 missions |
| -1693496972 |  |  |  |  |  | 2 in [ROM] Nova Roma |
| -1576051572 |  |  |  | Squirrels | Green Squirrel, Squirrel, Shuttle pilot, Forest Ranger | 2 in Shore Leave Under Siege |
| -1559272052 |  |  |  | Squirrels | Squirrel, Forest lady, Forest Ranger | 2 in Shore Leave Under Siege |
| -1542532536 |  |  |  |  |  | 2 in Photonomy 2: Dawn's Angry Light |
| -1375043882 |  |  |  | Ferasan Fighters | Shiassi Fighter, Shiassi Ship | 2 in Honor of the Empire |
| -1190468670 |  |  |  |  | Tholian invader | 2 in Shore Leave Under Siege |
| -1190314410 |  |  |  | extFleming, Voth Palisade Science Vessel - Warp In | S.S. Fleming | 2 in 2 missions |
| -1173627400 |  |  |  | crtWarriguls | Holographic warrigul, Megaran Drackal, Adult Megaran Drackal, Mature Megaran Drackal | 2 in 2 missions |
| -1140123420 |  |  |  | Wave 2 |  | 2 in Apex [AEI] |
| -1056476540 |  |  |  | Orion Syndicate |  | 2 in 2 missions |
| -989349518 |  |  |  |  |  | 2 in Honor of the Empire |
| -988906380 |  |  |  |  | Rogue Borcallan Photonic Crew Member | 2 in Photonomy 5: Hidden in Shadows |
| -871563740 |  |  |  |  |  | 2 in Time Out of Mind |
| -821285084 |  |  |  |  |  | 2 in Time Out of Mind |
| -670505828 |  |  |  | Final Ferasans 7 | Shiassi Hisow, Shiassi Commander | 2 in Honor of the Empire |
| -586466834 |  |  |  | crtSnowSpidersS, crtSnowSpidersE | Celtrian snow spider | 2 in Ghosts of War, Part VI |
| -569897068 |  |  |  | S'taass' group, S'taass | Rawiq S'laan, Ranger S'le, Mortar Siaasss | 2 in Honor of the Empire |
| -569590218 |  |  |  | Ibi Squad, extKDFcargo |  | 2 in 2 missions |
| -552785604 |  |  |  |  |  | 2 in AA: EXTINCTION [S2-E2] |
| -519222724 |  |  |  |  |  | 2 in AA: EXTINCTION [S2-E2] |
| -385247050 |  |  |  | High Councilors |  | 2 in Honor of the Empire |
| -334817278 |  |  |  |  | Mysterious Warrior | 2 in Faded Horizon [SSF3-1] |
| -284444926 |  |  |  |  | Trident Frigate | 2 in Trident, Part 1 [AEI] |
| -183754502 |  |  |  |  |  | 2 in AA: EXTINCTION [S2-E2] |
| -183692450 |  |  |  | Romulan Captain Squad |  | 2 in 2 missions |
| -167051302 |  |  |  |  | Shiassi Fighter | 2 in Honor of the Empire |
| -150300732 |  |  |  | Cave spiders | Cave Spider | 2 in 2 missions |
| -66070372 |  |  |  | Klingon squadron |  | 2 in 2 missions |
| -2079610660 |  |  |  | Reptiles | Lizard, Alpha Lizard | 1 in [AEI] Lightning in a Bottle |
| -2062831140 |  |  |  | Reptiles | Lizard, Beta Lizard | 1 in [AEI] Lightning in a Bottle |
| -1995707684 |  |  |  |  |  | 1 in Honor of Ferasa |
| -1962365038 |  |  |  |  | Relic Drone | 1 in Eons [AEI] |
| -1962148644 |  |  |  | crtSehlats | Holographic sehlat | 1 in Ghosts of War, Part II |
| -1932179040 |  |  |  | crtHoloMonkeys | Crazed Holo-Monkey | 1 in Trouble In Paradise [Ico] |
| -1827807452 |  |  |  | Starbase personnel |  | 1 in [AEI] Lightning in a Bottle |
| -1810927508 |  |  |  | Museum employees | Museum visitor, Pakled visitor | 1 in Shore Leave Under Siege |
| -1794119822 |  |  |  | Reman Ambush Squad Lt03 |  | 1 in Duritanium Man |
| -1727119516 |  |  |  | extTerran | I.S.S. Goldfinger, I.S.S. Stromberg, I.S.S. Stalin, I.S.S. Lestrange and 4 more | 1 in Mirrorball |
| -1677118812 |  |  |  | Fek'Ihri Squad | Fek'ihri | 1 in The Anger in the Sky |
| -1643322572 |  |  |  |  |  | 1 in Inversion [SSF2-2] |
| -1626780252 |  |  |  |  |  | 1 in The Anger in the Sky |
| -1576441692 |  |  |  | More Epohh | Shiassi Assault Epohh, Shiassi Brainwashed Horta, Shiassi Assault Warrigul, Shiassi Assault Sehlat and 2 more | 1 in Honor of the Empire |
| -1576017552 |  |  |  |  | R.R.W. Jarok, R.R.W. Crateris, R.R.W. Rihan, R.R.W. Spock and 2 more | 1 in Honor of Orions |
| -1542553238 |  |  |  | Scene Squad | Undine Infiltrator | 1 in Refraction [SSF2-4] |
| -1509414508 |  |  |  | Liberation Ambush |  | 1 in Faded Horizon [SSF3-1] |
| -1492128366 |  |  |  | Patriarch's Squad |  | 1 in Honor of the Empire |
| -1459972520 |  |  |  | crtHoloMonkeys | Crazed Holo-Monkey | 1 in Trouble In Paradise [Ico] |
| -1459075948 |  |  |  | Freetraders4 | Freetrader | 1 in Photonomy 2: Dawn's Angry Light |
| -1441864854 |  |  |  | Reception 1 |  | 1 in Refraction [SSF2-4] |
| -1408653960 |  |  |  | crtHoloMonkeys | Crazed Holo-Monkey | 1 in Trouble In Paradise [Ico] |
| -1397944440 |  |  |  |  |  | 1 in Honor of Ferasa |
| -1391505518 |  |  |  |  |  | 1 in [ROM] Nova Roma |
| -1373973456 |  |  |  | crtHoloMonkeys | Crazed Holo-Monkey | 1 in Trouble In Paradise [Ico] |
| -1274304520 |  |  |  | crtNagras | Nagra, Adult Nagra | 1 in Valley of the Shadow 2 [Rom][F] |
| -1274194376 |  |  |  | "Klingons" | Klingon | 1 in Return to Oblivion |
| -1257525000 |  |  |  | crtNagras | Nagra, Adult Nagra | 1 in Valley of the Shadow 2 [Rom][F] |
| -1206806042 |  |  |  | Klingon Squad | Klingon | 1 in The Anger in the Sky |
| -1039206058 |  |  |  | Bearcat family | Bearcat | 1 in Shore Leave Under Siege |
| -972281814 |  |  |  |  | Romulan Warbird | 1 in Time Out of Mind |
| -972269548 |  |  |  | Wild Hornbacks | Wild Hornback | 1 in Shore Leave Under Siege |
| -921751918 |  |  |  |  |  | 1 in Refraction [SSF2-4] |
| -888217996 |  |  |  |  | Rogue Borcallan Photonic Crew Member | 1 in Photonomy 5: Hidden in Shadows |
| -871844464 |  |  |  |  |  | 1 in Trill Death Do Us Part - Part II |
| -804732528 |  |  |  | Unknown Hostile Squadron | Hostile | 1 in The Anger in the Sky |
| -804383882 |  |  |  | Animals | Local, Adult female Bearcat, Adult male Bearcat, Bearcat cub | 1 in Shore Leave Under Siege |
| -787604362 |  |  |  | Bearcats | Adult male bearcat, Adult female bearcat, Healed bearcat cub, Bearcat cub | 1 in Shore Leave Under Siege |
| -771135328 |  |  |  | extBreenGren | Thot Gren | 1 in Ghosts of War, Part VI |
| -754361430 |  |  |  |  | Orion Dancer | 1 in Honor of Orions |
| -703540304 |  |  |  | Klingon Squad | Klingon | 1 in The Anger in the Sky |
| -653168712 |  |  |  |  |  | 1 in Continuity [SSF-4] |
| -636879192 |  |  |  | Undine Command Unit | Undine | 1 in The Anger in the Sky |
| -636819192 |  |  |  | Bulk - Squad | Jeremy Jammer | 1 in The Improbable Bulk |
| -586726022 |  |  |  |  |  | 1 in Eons [AEI] |
| -586676588 |  |  |  |  | S'saa, Shar, Sliss, Jevon | 1 in Honor of Orions |
| -502765420 |  |  |  | Plasma Storm | Plasma Charge | 1 in Remains of the DaiMon |
| -485784318 |  |  |  | Klingon Squad | Klingon | 1 in The Anger in the Sky |
| -469057838 |  |  |  |  |  | 1 in Trill Death Do Us Part - Part II |
| -435161992 |  |  |  |  |  | 1 in [ROM] Nova Roma |
| -385124384 |  |  |  | extCardassianGavet | Gul Gavet | 1 in Ghosts of War, Part VI |
| -368344864 |  |  |  |  | Legate Patrel, Glin Molla, Gul Ronar, Gul Gatond | 1 in Trill Death Do Us Part - Part II |
| -334539144 |  |  |  |  |  | 1 in [ROM] Nova Roma |
| -284473086 |  |  |  | Klingon Squad | Klingon | 1 in The Anger in the Sky |
| -200639292 |  |  |  | Cave spiders | Cave Spider | 1 in [AEI] Lightning in a Bottle |
| -200541452 |  |  |  | Rapacious |  | 1 in Mission 7181 |
| -200380560 |  |  |  |  | Rogue Borcallan Photonic Crew Member | 1 in Photonomy 5: Hidden in Shadows |
| -183749832 |  |  |  | extKDFops |  | 1 in Defense Mechanisms [AEI] |
| -133406718 |  |  |  |  |  | 1 in AA: EXTINCTION [S2-E2] |
| -133250448 |  |  |  | extImperialHub | Uhlan, Centurion | 1 in Valley of the Shadow 3 [Rom][F] |
| -100416736 |  |  |  | Station Defense | Outpost Defenses | 1 in Time Out of Mind |
| -16073512 |  |  |  | Tholian Bullies | Tholian Soldier | 1 in Trill Death Do Us Part - Part II |
