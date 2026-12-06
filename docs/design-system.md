# Design system

## Direction
Calm and precise, like a quiet studio. Cool paper background, deep ink text, one teal accent. The waveform is the main visual. Red is reserved for recording and destructive actions.

## Tokens
| Token | Hex | Use |
|---|---|---|
| paper | #F1F4F3 | Page background |
| ink | #12202E | Text, primary buttons |
| tide | #0F766E | Accent, waveform, focus |
| mist | #DCE5E3 | Hover, meter track |
| line | #C5D2CF | Borders |
| rec | #C8362D | Record button, clipping, delete |
| amber | #B7791F | Warnings |

## Type
- Headings: Bricolage Grotesque, 500 to 700, tight tracking
- Body: Public Sans, 400 to 600, 16 px base, line-height 1.55
- Keep lines under 80 characters

## Components
`.btn` (default, `.primary`, `.danger`), `.panel`, `.field`, `.meter`, `.recbtn`, `.note` (`.err`), tabs.

## Rules
- Sentence case. Buttons say what they do: "Download WAV", not "Submit".
- Minimum touch target 44 px.
- Visible focus ring on every control.
- Respect `prefers-reduced-motion`.
- Motion only in response to actions (the record button, meters).
- Errors say what happened and how to fix it. No apologies.
- Dark theme is planned for v1.0 by redefining the CSS variables.
