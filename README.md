# The Observer · First Light

[Open The Observer](https://honey-badger-labs.github.io/the-observer/) · [Arcade](https://honey-badger-labs.github.io/tg-arcade/) · [Tomorrow Gazette](https://honey-badger-labs.github.io/)

How much of the universe fits inside an eye? Zoom from a photographic sky survey into Hubble Deep Field North, move to two observations of a single nebula, then trace the age of the light and record what changed for you.

## Run

Serve dist with any static HTTP server. For example, run `python3 -m http.server 8000 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:8000/. Run `node check.cjs` for structural checks. No packages, build or API key.

## Design

HTML holds the narrative and native controls. Canvas draws the imagined galaxy, experiment, journey and iris. NASA supplies the Deep Field photo and the paired Pillars comparison. The DSS2 red plate from CDS is bundled locally. NASA receives image requests with no referrer. The artistic fallback stays visible until both images decode. No external scripts, microphone, analytics, account database or AI calls. A journal entry stays in browser local storage until cleared. It is visible to anyone with that browser profile.

## Review

Test a narrow phone, reduced motion, keyboard, offline image fallback, blocked storage and headphones. Follow every chapter twice. Verify that sound requires a gesture, sliders work by keyboard and returning never silently deletes a note. Never attach real journal entries to issues. A GitHub merge does not deploy the separate private preview. Record the deployed revision on each release.

## Cosmic scale

Choose Explore cosmic scale on the title screen or follow the light chapter. Travel out takes about 67 seconds and Return home takes about 53 seconds at normal rendering speed. The direction changes captions and musical cues. Any slider input stops playback. Chapter changes and backgrounding pause the journey. A worker prepares six background layers once in dist/voyage.js. Browsers without worker canvas support use idle preparation. Drag horizontally on the canvas for fine adjustments. The iris reuses existing artwork. Test both directions, manual stepping and the Home and End keys. Run node check.cjs to check scale anchors, navigation and reflection maths.

Each mount in dist/voyage.js places one scene in the next. project(z) computes the nested transforms in local coordinates. Use the same function for replay, reverse and manual changes. Physical distances are compressed for storytelling. Automated checks cover placement and continuity at the scene boundaries. Compare the iris, southern Africa and the solar orbit in both directions before changing the camera.
