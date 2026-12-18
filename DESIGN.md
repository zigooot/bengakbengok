# DESIGN.md — LOKACITA Vol.3 | Adu Sorak
Version 1.0 · Portrait interactive sound-meter game · Original Lokacita visual system

## 1. Product direction
Create a joyful, microphone-driven festival cheering game in which visitors see an animated meter respond to sound during a short round. Hanoman, the smiling mascot in the supplied Lokacita logo, reacts to the result with playful expressions and celebration. Prioritize an intuitive one-screen interaction, readable results, and family participation. Encourage a normal comfortable cheer, clap or spoken phrase; do not reward unsafe loudness, sustained screaming, or proximity to another person's ears.

Working title: **ADU SORAK**. Primary UI language: Bahasa Indonesia. The meter is a playful sound-response game, not calibrated hearing or safety instrumentation. Default scoring is a relative level index, not actual sound pressure in dB SPL. A genuine SPL reading must use separately calibrated measurement hardware and a validated method; don't imply browser microphone data measures absolute room sound.

## 2. Brand identity
The logo supplied by the user is the brand source: joyful white Hanoman, gold crown, yellow rounded custom lettering, dark brown-black outlines, red “3”, electric blue stylized clouds and pink accent marks. Use the original logo image as supplied, in full, preserving aspect ratio and original lettering/tagline “Satu Tempat Banyak Cerita”. Keep 8% clear space around the visible logo. No recoloring or distorted redraw.

### Color tokens
Approximate logo-inspired palette; hex values are design suggestions, not measured brand standards.

| Token | Hex | Usage |
|---|---|---|
| brand-gold | #FFDA00 | Primary action, peak marker, trophy |
| gold-light | #FFF38A | Glossy button light |
| gold-shadow | #E6A500 | Raised button edge |
| brand-blue | #0877F5 | Main background, meter fill |
| blue-dark | #073B92 | Background depth, meter track |
| brand-red | #FF2445 | Error and stop; not a higher-is-better warning zone |
| brand-pink | #FF21B8 | Celebration accents |
| ink | #21120F | Outline and text on light buttons |
| cream | #FFF7E7 | Main panels, readable text |
| white | #FFFFFF | High contrast meter labels, highlights |
| teal | #16BFA6 | Ready/positive state, optional |

Background direction: rich royal blue with lighter blue radial rays and minimal white cartoon cloud curls at the edges, inspired by the logo's lower cloud panel. Gold is the dominant action color. Use pink sparkles and tiny red accents as secondary decoration; keep meter labels and score clear. No generic dark glassmorphism or corporate analytics style.

### Typography
- Headings: Fredoka Bold or a similarly rounded display face. Use bold, compact wording; dark outline when needed.
- Body: Nunito/Nunito Sans, 700–900 with system sans fallback.
- Numeric score: heavy, tabular digits, large and immediately legible.
- At base 1080×1920: game heading 64–90 px, score 150–200 px, button 52–64 px, labels 30–42 px, instructions 32–40 px. Scale responsively; keep at least 16 CSS px for body on mobile.
- Logo typography remains only in the supplied logo asset.

### Component style
Rounded, thick-outlined cartoon sticker shapes with gold bevel and cream/white highlights, 4–6 px outline at design size. Buttons have a dark solid lower edge, obvious pressed/focus/disabled states, large touch area. Meter consists of large clearly delineated segments with an optional glint overlay; do not use tiny instrument markings or filler numbers. Use cloud/ribbon details outside main content.

## 3. Portrait canvas
- Base artboard 1080×1920 (9:16), mobile portrait and portrait event kiosk. Design fluidly for small phones, long phones and 9:16 screens. Use available safe-area insets and ~5% side margin at reference resolution. Touch targets minimum 48×48 CSS px.
- Keep the current score, countdown and main button visible without scrolling in active game. On small devices, compress optional decorations first; do not scale down critical content until unreadable.
- Header logo compact during play, centered, max ~45% screen width; on intro moderately larger. Use a single column. No sidebars.
- Active meter occupies central screen, ideally a vertical capsule of segmented blocks, with the actual large numeric level separate above or beside. Hanoman appears in the lower half beside meter or in a compact lower reaction zone, without covering the meter scale. Footer contains one primary action and small helper copy.

### Active layout wireframe (9:16)
```
┌────────────────────────────┐
│       [LOKACITA LOGO]      │
│         ADU SORAK          │
│            00:05           │
│                            │
│            72              │
│       LEVEL SORAK          │
│  ┌────┐                    │
│  │░░░░│  100               │
│  │░░░░│                    │
│  │████│  75    Hanoman     │
│  │████│        reacts      │
│  │████│  50    to sound    │
│  │████│                    │
│  │████│  25                │
│  └────┘  0                 │
│     Puncak ronde: 78       │
│                            │
│        [ BERHENTI ]        │
│     Bersorak sewajarnya.   │
└────────────────────────────┘
```
Numbers in wireframe are illustrative only. Do not show invented values before actual input. The meter labels represent relative 0–100 level, not absolute dB. Active score area and time are visually dominant. Meter/mascot occupy around 40% of screen height; keep control within comfortable reach.

## 4. Screens and game states
### Welcome
Large original Lokacita logo, smiling Hanoman hero illustrated in same brand style. Title **ADU SORAK**. Short copy: “Ayo bersorak sewajarnya dan lihat levelmu!” Button **MULAI**. A concise microphone explanation appears before permission: “Mikrofon membaca level suara selama permainan. Tidak merekam atau menyimpan suara.” Only use this privacy statement if implementation meets it exactly. Secondary **CARA MAIN** is optional.
### Microphone setup
Initiate microphone permission from a deliberate user action. Display state text “Mengaktifkan mikrofon…” while genuinely waiting. Before scoring, establish a brief local ambient baseline (e.g. 2 seconds), ask “Diam sebentar untuk cek suara sekitar.” Meter status: “Mikrofon siap” when successful. If permission blocked: helpful message plus **COBA LAGI**/**KEMBALI**. If no microphone, allow an explicitly labelled **MODE DEMO** only if implemented; never conflate demo scores with actual scores.
### Countdown
Display 3, 2, 1, **MULAI!** centrally, no scoring until round starts. No sudden loud cue. Optional muted-by-default audio cue; visual cues always visible.
### Live round
Default proposed round: 5 seconds, configurable by organizer. Large seconds countdown, smooth meter fill, live relative level, personal peak. Reaction changes as level increases from calm to cheerful. Gold peak marker remains at highest recorded value. Cap score with comfortable sound goal; after target, “TARGET TERCAPAI!” with no incentive to get louder. User can stop immediately. No dangerous red "maximum shout" zone; use blue-to-gold success range instead.
### Results
Centered large **SKOR SORAK** and actual game score. Hanoman celebrating with confetti; playfully supportive message regardless of outcome: “Seru banget! Terima kasih sudah ikut bermain.” Show local best only if validly stored. Main **MAIN LAGI**; secondary **MENU UTAMA**. If measurement failed or ended early, label interrupted round, not zero/fake score. No invented prizes/leaderboards.
### Error / unavailable / interrupted
Message and action specific to denied permission, missing device, unsupported feature, device disconnect or tab background. Stop/release audio capture when leaving the session; prevent orphan timers and subscriptions. For interruption, allow retry rather than misreporting a result.

## 5. Meter and scoring behavior
### Measurement contract
- Use microphone input only after affirmative interaction and consent; show microphone-active indicator during setup and play. Stop capture on exit, permission revoke, error, background/visibility interruption or when finished. Do not record or transmit raw sound. If future product requirements change this, update privacy notice and seek appropriate permission.
- A browser microphone is affected by device gain, signal processing, distance and environment. Treat the reading as a relative game input. Label the public display **LEVEL SORAK (0–100)**, not dB SPL. If technical debug includes dBFS, label it separately as digital signal level, never safety/room loudness.
- Estimate short-window RMS amplitude from audio samples, derive a smoothed relative index above the measured noise floor; configure noise floor/gain and clamp score into 0–100. Validate against actual mic hardware before event. Display clean integer values.
- Design proposal: sample/refresh at reasonable intervals, fast rise and gentler fall (e.g. 80–150 ms attack, 250–400 ms release) to avoid flicker. No need to reproduce raw waveforms.
- Set a normalized comfortable target, initially 75 as an illustrative configurable index. Cap scoring once target is reached; do not equate the number to actual physical loudness or imply louder is better. Venue organizers must choose appropriate settings after testing, not treat this default as a sound safety threshold.
- Choose one scoring metric for a round: highest sustained smoothed score during the window, capped at target, normalized to 0–100 game score. Example implementation: score = round(100 × clamp(bestSmoothedLevel / targetIndex, 0, 1)). Hold peak for display. Handle silence, clipping, unavailable input, permission denial, and invalid values; never show NaN or infinite numbers.
- If multiple visitors compete, use the same device, fixed microphone position and consistent environment/settings for comparable gameplay; no claims of cross-device measurement accuracy. Optional local best score; no online leaderboard unless separately specified.

### Visual states
| State | Meter appearance | Mascot reaction | UI copy |
|---|---|---|---|
| Ready | Empty track / blue edge | Friendly grin | Siap? |
| Listening | Blue segments rise | Curious expression | Ayo, bersorak! |
| Near target | Blue with gold highlights | Excited smile | Sedikit lagi! |
| Target achieved | Gold star marker, capped score | Celebration | Target tercapai! |
| Finished | Freeze actual computed value | Cheerful pose | Ronde selesai |
| Mic error | Track inactive, icon + text | Gentle neutral | Mikrofon belum siap |

Do not convey states by color alone: include icon, meter fill and short text. Avoid flashing red and overly fast animations.

## 6. Art assets and motion
- Use supplied logo image intact. Request or use original Hanoman reaction cutouts: ready smile, curious/hand-cupped ear, excited grin, proud celebration, gentle neutral. Match white fur, golden crown with red jewel, dark outlines and expressive compact face. Use transparent PNG/WebP, verify alpha and avoid a black matte. Separate character pieces only if necessary for motion, never distort the supplied logo.
- Golden star/crown medal, cloud swirls, flower petals and tiny hot pink accents echo Lokacita visual language. Avoid decorative artwork behind score digits.
- Motion: smooth meter fill, gentle mascot bounce, little peak badge glint, short confetti after round. Respect reduced motion; disable shake/particles while keeping all state feedback.
- Optional short positive custom sound effects, mute control, avoid speaker playback during microphone measurement because it can contaminate readings. Default cues visual; no copyrighted music required.
- Touch and keyboard: Start/Stop/Retry controls are real buttons with accessible names and focus states. Show a static meter summary for assistive tech; don't announce every rapidly changing sample. Announce countdown start and final result.

## 7. Quality assurance
Test at 1080×1920, 360×640, 390×844 and a real portrait event screen. Verify:
- Logo clear and intact, score readable and no overlapping panels or controls.
- Permission granted/denied, unavailable device, silent room, ambient noise, clapping/speaking, target achieved, signal clipping, disconnected mic, orientation change, stop, replay and tab visibility.
- Countdown starts only when ready; correct round duration, scores derive from actual input, cap behaves correctly, peak freeze is accurate, no placeholder data misrepresented as live.
- All microphone tracks stop when appropriate; no audio recording, upload or retained raw sound. New round resets score/timers.
- Accessible contrast, keyboard focus, touch targets, reduced-motion option; no encouragement to escalate volume beyond target.
- Test onsite with the chosen device and room before use. The score is a relative entertainment metric; absolute dB SPL is outside this default implementation.

## 8. Implementation instructions for an AI coding agent
Read this design spec before implementing. Build responsive semantic UI with reusable brand tokens, a deterministic game-state machine, separate audio-input/ scoring and rendering logic, and cleanup on every state transition. Microphone access requires a deployment context and permissions that support it; gracefully handle unsupported environments. Prefer local assets and local signal processing. No fake readings, no implied prizes, no account or backend requirement unless requested. The title, five-second duration, 75 relative target, and scoring function are proposed defaults for review; adapt them to confirmed event requirements.
