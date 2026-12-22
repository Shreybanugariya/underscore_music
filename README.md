# Underscore

A film scoring studio for people who do not read music. Static site: no build step, no backend, no environment variables.

## Run locally

Opening `index.html` directly will not work, because the browser blocks `fetch()` of the sound files from `file://`. Use any static server:

```
npx serve .
```

or `python3 -m http.server 8000`, then open http://localhost:8000.

## Deploy

**Vercel**: run `npx vercel --prod` in this folder. Or push it to GitHub and import the repo with framework preset "Other", no build command, output directory `.`

**Netlify or Cloudflare Pages**: same settings, no build command, publish directory `.`

**GitHub Pages**: push to a repo, then Settings, Pages, deploy from branch, root folder. All paths are relative, so a sub-path URL works.

**S3 and CloudFront**: `aws s3 sync . s3://YOUR_BUCKET --exclude ".git/*"`, then serve it through CloudFront.

The site must be on HTTPS. Browsers only allow the microphone (humming, vocal takes) on HTTPS or localhost.

## Where things are

| File | What it does |
|---|---|
| `index.html` | Markup and all CSS |
| `js/theory.js` | Instruments, jobs, feelings, tunes, lessons, and `compose(cue)`, which turns a cue into timed notes |
| `js/audio.js` | Web Audio sampler, mixer, reverb, transport, MP3 and MIDI export, hum to tune |
| `js/stage.js` | three.js hall, instruments, audience, camera, name labels |
| `js/film.js` | The four animated scenes on the screen |
| `js/lesson.js` | The teacher: one tune in 14 steps, with questions the learner answers by ear |
| `js/themes.js` | Hall themes: Concert hall, Night orchestra, Christmas, Snowfall |
| `js/app.js` | State, undo, panels and all interaction |
| `js/samples.js` | Generated map of pitch, offset and loop points inside each MP3. Do not edit by hand |
| `snd/` | One MP3 per instrument, holding all of its notes |
| `lib/` | three.js r128, lamejs 1.2.1, fonts |

A cue is one plain JSON object, saved in `localStorage` under `underscore.v1`. Vocal takes are in IndexedDB. Both stay in the visitor's browser.

## Common changes

- **New lesson or scene**: add an entry to `RECIPES` in `js/theory.js`, and a drawing function of the same `film` name in `js/film.js`.
- **New theme**: add colours to `THEMES` in `js/themes.js`, a matching `:root[data-look=...]` line in `index.html`, and, if you want props, a function in `DECOR` in `js/stage.js`.
- **New lesson step**: add to `steps` in `js/lesson.js`. `add` lists the sections, `why` is the explanation, and `ask` is an optional question with two answers to hear.
- **Jobs per chapter**: a part is `{ role, lv, vol, rl }`. `lv` is the strength in each chapter, and `rl` optionally overrides `role` in single chapters.
- **New tune**: add a line to `TUNES`. The format is `height:length`, in half beats, over four bars.
- **How a tune is stored**: `{ c, on }`, one slot per half beat over four bars. `c` is the height (0 is the home note, 7 the next one up, `null` is silence) and `on` is 1 where a note starts. Tunes a visitor keeps are in `localStorage` under `underscore.tunes`.
- **Moving sections on the stage**: edit `SEATS` (angle, radius) and `RISE` (risers) at the top of `js/stage.js`. Names find their own free space.
- **New feeling**: add to `FEELS` (a scale and two four-chord progressions).
- **After changing files in `snd/` or `lib/`**: rename them, or lower the cache time in `vercel.json`, because browsers keep them for 30 days.

`window.claude` checks in `app.js` only matter inside claude.ai. Elsewhere, saving falls back to a normal browser download.

## Contributing

Issues and pull requests are welcome: new scenes, lessons, themes, instruments, or fixes. There is nothing to install. Fork the repo, change a file, reload the page. For a new instrument, please include the source and licence of the recording.

Created by Shrey Banugaria: [LinkedIn](https://in.linkedin.com/in/shrey-banugaria), [GitHub](https://github.com/Shreybanugariya/underscore_music)

## Credits and licences

Keep these if you publish the site. The credit line is also shown at the bottom of the Scenes tab.

- Orchestra recordings: VSCO 2 Community Edition, Versilian Studios, CC0 1.0
- Choir, soprano, solo cello, electric bass, applause: FluidR3 GM by Frank Wen, via midi-js-soundfonts by Benjamin Gleitzman, CC BY 3.0. Changed here: layered, looped and re-encoded
- three.js: MIT
- lamejs: LGPL. Shipped unmodified as a separate file
- Bodoni Moda and Figtree: SIL Open Font License 1.1

Licence texts for the bundled libraries and fonts are in `licenses/`.
