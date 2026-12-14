# Wukong Video Verification

Checked: 2026-10-19. Scope: the twelve Wukong-associated places represented in this website. A place appearing in a travel route is not sufficient evidence of a particular game scene.

## Selected Passages

These are excerpts of original hosted videos, not downloaded or re-edited video files. The inline player uses both `start` and `end`; publisher fallback links include the starting timestamp. English and Chinese descriptions explain the feature to compare. Poster images are explicitly credited location photos, not alleged game screenshots.

| Site | Selected passage | What was checked | Classification |
| --- | --- | --- | --- |
| Xiaoxitian | 10:28-10:56 | Layered suspended-sculpture hall and seated speaking character | Official 2021 development footage |
| Foguang Temple | 00:22-00:28 | Lotus-shaped base of the stone scripture pillar | Official 2021 development footage |
| Hanging Temple | 11:36-11:46 | Galleries and halls projecting from cliff faces | Official 2021 development footage |
| Jade Emperor Temple | 01:18-01:38 | Star-deity statues, including the figure with a dragon companion | Official 2021 development footage |
| Gaoping Tiefo Temple | 03:55-04:20 | Monkey opponent and guardian-face ornament | Official 2021 development footage; combat |
| Nanchan Temple | 00:23-00:32 | Nanchan named on screen; grey sculpture followed by real hall and figures | Site-named provincial promotional comparison |
| Zhenguo Temple | 01:03-01:09 | Named guardian-sculpture passage with promotional effects | Site-named provincial promotional comparison |
| Yingxian Wooden Pagoda | 01:17-01:22 | Named stylised tower with rings of light | Site-named provincial promotional comparison |

The first five passages are in [Game Science's official 2021 demo](https://www.youtube.com/watch?v=rPPwsqfoy0w). The final three are in [the provincial film published by New China TV](https://www.youtube.com/watch?v=Wha_Lz_cA2E). Selected frames were inspected in the actual hosted players; research screenshots are in `artifacts/wukong-research/`.

The 2021 date is explicit in the interface. These are not described as footage of the released 2024 levels. Promotional segments are not passed off as unedited gameplay. No chapter name or enemy identity is deduced solely from an architectural resemblance.

## Corroboration

- [CCTV's illustrated reference](https://news.cctv.cn/2024/09/01/ARTIj0F6KpNMCfKdhvXSheyy240901.shtml) corroborates the Xiaoxitian hall, Foguang pillar, Hanging Temple and Jade Emperor Temple relationships. Its Tiefo discussion further identifies the mask reference.
- [Gaoping's illustrated comparison](https://www.sxgp.gov.cn/xwzx_358/gptt_359/202409/t20240903_2029102.shtml) pairs the monkey figure with the Sanzhi guardian. The real deity is not labelled a monster.
- The [released-game Kang-Jin Loong encounter](https://www.youtube.com/watch?v=t05rY-_ES4Y) remains an additional link on the Jade Emperor Temple page. It is secondary to the more legible statue-reference excerpt.

## Individual Gaps

| Site | Finding | Website treatment |
| --- | --- | --- |
| Yungang | Provincial reporting names the reference site; an exact cave and matching video passage were not established | Specific finding and source, no substitute montage |
| Chongfu | CCTV illustrates a concept-art correspondence; this does not by itself establish a gameplay timestamp | Concept-art limitation stated explicitly |
| Shuanglin | Official themed-route inclusion established; exact statue/character video match not established | Specific finding and route source |
| Shanhua | Datong government explicitly lists it as a reference site but supplies no matching video timestamp | Site relationship retained; no invented level name |

Sources for these findings are recorded per site in `frontend/src/content/wukongGameVideos.ts` and shown next to the finding. The real-site films remain available on all pages.

## Rejected Shortcuts

- Removed the repeated full-length regional overview from individual pages.
- A mirrored Bear Gaming Asia comparison could not be confirmed as available from its original YouTube publisher; not embedded.
- Regional edits contain inconsistent captions in some passages, including similarly named temples. These are not used to resolve a sculpture's identity. The Gaoping page uses the separate municipal illustrated reference and official game footage.
- No assumption that the game region called Xiaoxitian, or the Pagoda Realm, is a complete reconstruction of the similarly named real place.

## Repeatable Checks

Run `npm test` and `npm run build --workspace frontend`.

`scripts/verify-wukong-videos.mjs` checks source metadata, three viewport widths, both languages, unique IDs, explicit consent, excerpt URL parameters, and the four no-video findings. Its inert iframe is only a UI test.

`scripts/check-wukong-playback.mjs` separately attempts real playback and records the media time, ready state, and actual video dimensions for every selected excerpt. Both scripts take the absolute bundled `node_modules` directory as their first argument. Results are stored in `artifacts/wukong-video-qa/`. Playback and regional availability can change after verification.
