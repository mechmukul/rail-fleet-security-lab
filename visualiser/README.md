# Lab Replay

Replays what happened in the lab as an animated scene. Scene 1: a train goes offline past its certificate expiry.

> **The bundled recordings are hand-made samples.** They will be replaced by recordings from the lab, which the header then marks as "Recorded in the lab".

```bash
npm install
npm run dev      # http://localhost:5188
npm test
npm run build    # static site in dist/, works without a network
```

Keys: left and right change step, Space plays or pauses, R replays.

## Made for teaching

A 2026 review of 114 railway cyber security articles found only 7% were about awareness and training [1]. This tool is built to pass knowledge on, so each step can be used in a workshop:

- **Opening journey.** Eleven animated stops follow a passenger from buying a ticket at Birmingham New Street to the security operations centre (SOC). Most stops have a normal day and a "What if", with the SOC log beside the picture and a decision to make. All incidents are invented except the September 2024 station Wi-Fi one, whose SOC lines are illustrative.
- **Start screen.** Two pages that swipe away to the course.
- **Comics.** Two short stories, read panel by panel, with the words as text, notes on what the pictures simplify and a decision at the end of each.
- **Behind the train.** Five more lessons: why this matters now, old and new equipment, the products on the train, the wall between safety and security, and the August 2019 Thameslink and Great Northern lockout, which was not a cyber attack. Company facts and the lockout link to their public sources on screen. The equipment types, the wall example and the product risks are general illustrations, not descriptions of any real product.
- **Course sidebar.** Twenty-seven lessons in ten folders. A lesson is ticked when its scene has played through or you select Next (the last one, when you open it). Progress, light or dark mode and whether the sidebar is open are saved in the browser.
- **Steps.** Each journey stop is cut into short steps that say what happens and why it matters, with something to try beside the picture.
- **Practice, Blueprints and Cheatsheets.** Exercises with a reason for every answer, three reference designs that grow in four stages, and ten short pages to keep. Press / to search all of it.
- **Select any object** for a card: what it is, an everyday comparison, what it is doing now and what happens if it fails. Playback waits while you read.
- **Every animated scene repeats** until you select Next, resting on the final picture each time.
- **Pause at any time.** Everything freezes, and you can still select parts of the picture.
- **Stop to explain.** Playback stops at key moments and says what happened and why. On later repeats the notes appear as captions without stopping.
- **Explain:** select a train, the signal, the certificate authority or the back office to see what it is doing now, why it is trusted and what happens if it fails.
- **Ideas:** the security concept behind the step, in plain words, tied to what is on screen.
- **My role:** what the step means for an engineer, operations or a manager.
- **Decide:** one question per step, with a reason for every answer. The last step lists what to revisit.
- **Log:** the events behind the picture. Select one to see why it happened.

Answers are lost on reload. Progress is kept in this browser only. Nothing is sent anywhere.

[1] M. Abukeshek, M. Al-Mhiqani, S. Parkinson, S. Khan and G. Bearfield, "Cybersecurity in intelligent railway systems", *Computers and Electrical Engineering* 132 (2026) 110994. https://doi.org/10.1016/j.compeleceng.2026.110994

## How it works

| File | Job |
|---|---|
| `src/events.ts` | Loads a recording and rejects bad lines |
| `src/state.ts` | Rebuilds the fleet state at any moment from the events |
| `src/timeline.ts` | Playback clock |
| `src/scene/` | Draws the railway and moves packets |
| `src/model.ts` | Certificate lifetime rule behind the sliders |
| `src/lessons/offline.ts` | Story text and time ranges |
| `src/lessons/teach.ts` | Key moments, security ideas, role text and questions |
| `src/journey/stops-*.ts` | The eleven stops and five lessons behind the train: words, log, decisions and pictures |
| `src/journey/products.ts` | The only file that names a company or its products. Check it before publishing |
| `src/journey/view.ts` | The journey screen and its controls |
| `src/journey/steps.ts`, `src/try/` | The steps of each stop, and the activity beside it |
| `src/content/` | Words and pictures of the exercises, blueprints and cheatsheets |
| `src/site/` | The pages, menu, search and drawing for those sections |
| `src/shift/` | The SOC shift |
| `src/start/` | The start screen and its two drawn scenes |
| `src/comic/` | The comic reader, and the words, panels and notes for each page |
| `src/nav/course.ts` | Folder and lesson names in the sidebar |
| `src/nav/sidebar.ts` | The sidebar, progress and credit |
| `src/nav/theme.ts` | Light and dark modes. The colours are at the top of `src/style.css` |
| `src/panels/card.ts` | The card that opens beside an object |
| `src/panels/learn.ts` | The tabbed learning panel |
| `tools/make-samples.mjs` | Writes the sample recordings |

To use a real run, put its `.jsonl` file in `src/recordings/` with `"evidence":"recorded"`, then adjust the time ranges in `src/lessons/offline.ts`.

The step-by-step isometric format was inspired by Dilum Sanjaya's learning sites (Well-Kept Secrets, Designed to Scale, Byte-Sized Algorithms, Protocol Explorer). The drawings are original, except the comics: see [ART.md](ART.md).

Designed and created by [Mukul Mech](https://www.linkedin.com/in/mukulmech/).
