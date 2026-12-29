# Design Document: TypeSeekho

**Document status:** Draft
**Product:** TypeSeekho
**Reference website:** https://engado.com/
**Purpose:** Translate the reference site's design language into a coherent, implementation-ready visual system for TypeSeekho without copying its branding, copy, or assets.

---

## 1. Design Direction

### 1.1 Design intent

TypeSeekho should feel like a friendly, modern, thoughtfully crafted web product—not a generic school dashboard or a noisy arcade. Use the reference site's confident editorial layout, expressive headline hierarchy, compact uppercase labels, clear calls to action, structured feature sections, and small bits of personality. Adapt those traits to a typing-learning product.

The reference page uses a clear product-marketing flow: prominent navigation, a bold hero message, a central product illustration, explanatory sections, numbered process steps, pricing information, FAQs, and a substantial footer. TypeSeekho should borrow this sense of narrative and visual rhythm while prioritizing learning usability.

### 1.2 Brand personality

- **Encouraging:** Celebrate progress without shaming mistakes.
- **Clever:** Use small moments of personality in copy, empty states, and game feedback.
- **Clear:** Every screen should make the next action obvious.
- **Playful but focused:** Use game-like accents in the right places, not everywhere.
- **Trustworthy:** Make progress, privacy, and scoring understandable.

### 1.3 Design principles

1. **One clear action per screen:** Highlight the primary next step.
2. **Strong typography before decoration:** Let headings and concise copy establish hierarchy.
3. **Structured, editorial layouts:** Alternate spacious sections with compact information groups.
4. **Useful visual feedback:** Colors and animation should explain typing states, not merely decorate.
5. **Consistency across learning modes:** Lessons, practice, games, tests, and progress should share the same visual rules.
6. **Progress is motivating:** Make milestones visible without making the interface feel competitive or stressful.

---

## 2. Visual Language from the Reference

The public Engado website presents itself with a conversational headline, a prominent primary CTA, small uppercase/eyebrow labels, concise explanatory copy, card-like product examples, numbered process sections, feature lists, pricing information, FAQs, and a clear footer. The tone is personable and slightly playful while retaining a deliberate hierarchy.

### Adapt these patterns to TypeSeekho

| Reference pattern                    | TypeSeekho adaptation                                  |
| ------------------------------------ | ------------------------------------------------------ |
| Large, confident hero headline       | “Learn to type without looking down.”                  |
| Small eyebrow labels                 | “YOUR LEARNING SPACE”, “LESSON 03”, “TODAY’S PRACTICE” |
| Prominent primary CTA                | “Start learning” or “Continue lesson”                  |
| Product cards illustrating a concept | Lesson cards, typing-test preview, weak-key summary    |
| Numbered process steps               | Guided learning path and lesson progression            |
| Compact feature lists and chips      | Keys covered, lesson level, estimated practice time    |
| Repeated CTA at key decision points  | Start lesson, practise weak keys, take a test          |
| Conversational microcopy             | Friendly, specific messages after success or mistakes  |
| Structured footer                    | Learn, Practice, Play, Test, Help, Privacy             |

Do not copy Engado's exact logo, copy, illustrations, visual assets, or business-specific styling. Use the reference as inspiration for hierarchy and composition rather than a pixel-for-pixel replica.

---

## 3. Color System

The following palette is a proposed TypeSeekho system inspired by the reference's clean, high-contrast product presentation. These are **TypeSeekho design recommendations**, not claims about Engado's exact extracted CSS values.

### 3.1 Core tokens

| Token                   | Hex       | Usage                                        |
| ----------------------- | --------- | -------------------------------------------- |
| `--color-ink`           | `#20231F` | Main text, strong headings                   |
| `--color-ink-soft`      | `#53584F` | Secondary text                               |
| `--color-paper`         | `#FAF9F6` | Main page background                         |
| `--color-surface`       | `#FFFFFF` | Cards, menus, inputs                         |
| `--color-surface-tint`  | `#F0F1E9` | Subtle alternate sections                    |
| `--color-border`        | `#DCDDD4` | Card outlines, separators                    |
| `--color-primary`       | `#365B45` | Primary buttons, active navigation           |
| `--color-primary-hover` | `#294735` | Hover/pressed primary actions                |
| `--color-accent`        | `#D9F36A` | Small energetic highlights, progress accents |
| `--color-success`       | `#26734D` | Correct answer, completed lesson             |
| `--color-warning`       | `#A65B12` | Caution and non-blocking warnings            |
| `--color-error`         | `#B33A32` | Incorrect input and errors                   |
| `--color-info`          | `#3567A8` | Informational feedback                       |

### 3.2 Color usage rules

- Use paper/off-white as the default page canvas and white for interactive surfaces.
- Use dark ink for nearly all body text.
- Reserve primary green for key actions, selected states, and important progress indicators.
- Use lime accent sparingly: a small progress marker, a highlighted word, a badge, or a visual flourish—not long text blocks or large areas behind body copy.
- Use semantic colors consistently. Do not use green, red, or yellow as the only way to communicate state.
- Use finger colors in the keyboard guide as a separate, consistent mapping. Add labels, outlines, or symbols so finger identity is not conveyed by color alone.
- Verify contrast for text, buttons, focus indicators, and keyboard states before release.

### 3.3 Finger color mapping

Use a stable mapping across lessons, practice, and games. Suggested initial mapping:

| Finger       | Suggested color | Example role                    |
| ------------ | --------------- | ------------------------------- |
| Left pinky   | `#D96C6C`       | Q/A/Z and assigned keys         |
| Left ring    | `#E9A15A`       | W/S/X                           |
| Left middle  | `#E4CF58`       | E/D/C                           |
| Left index   | `#79B985`       | R/F/V/T/G/B                     |
| Right index  | `#65B9B4`       | Y/H/N/U/J/M                     |
| Right middle | `#6E9FE5`       | I/K and assigned keys           |
| Right ring   | `#A58AD9`       | O/L and assigned keys           |
| Right pinky  | `#D58AB5`       | P, semicolon, and assigned keys |

The exact keyboard mapping must be checked against the selected keyboard layout. Do not rely on color alone: show a finger label or accessible description when a key is focused or highlighted.

---

## 4. Typography

### 4.1 Recommended font pairing

- **Display and headings:** `DM Sans` or `Manrope`, with strong weights and tight letter spacing.
- **Body and interface:** `Inter`, for reliable readability in lesson instructions, labels, controls, and analytics.
- **Typing prompt:** Use a highly legible monospaced font such as `JetBrains Mono` or `IBM Plex Mono`.

Keep the font system small. If the chosen fonts are not available, use robust system sans-serif and monospace fallbacks.

### 4.2 Type scale

| Style              | Desktop size |  Weight | Usage                                 |
| ------------------ | -----------: | ------: | ------------------------------------- |
| Display / H1       |     56–72 px | 700–800 | Landing hero, major page headline     |
| H2                 |     36–44 px |     700 | Main section heading                  |
| H3                 |     24–28 px | 650–700 | Feature and card headings             |
| H4                 |     18–20 px | 600–700 | Small panel headings                  |
| Body large         |        18 px | 400–500 | Hero supporting text                  |
| Body               |        16 px | 400–500 | Standard copy                         |
| Small              |        14 px | 400–500 | Secondary explanations                |
| Eyebrow / metadata |     11–12 px | 650–750 | Uppercase labels and section metadata |
| Typing text        |     20–28 px | 400–500 | Active lesson/test prompt             |

### 4.3 Typography rules

- Use short, expressive headings rather than long marketing paragraphs.
- Use sentence case for most headings and buttons.
- Use uppercase sparingly for small section labels and metadata.
- Keep body line length around 55–75 characters where practical.
- Use tabular numerals for WPM, accuracy, timers, and score values.
- Make typing prompts large enough to track comfortably, with generous line height and clear current-character highlighting.

---

## 5. Layout and Spacing

### 5.1 Grid

- Use a centered content container with a maximum width around `1200–1280px`.
- Use a 12-column grid for desktop marketing and dashboard layouts where useful.
- Keep long-form text columns narrower than dashboard grids.
- Use consistent horizontal gutters: approximately `24px` desktop, `20px` tablet, and `16px` mobile.
- Avoid placing every section inside a bordered card. Use spacing, background changes, and typography to create hierarchy.

### 5.2 Spacing scale

Use a 4px base spacing scale:

`4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 120px`

Typical usage:

- Control internal padding: 12–20px.
- Card padding: 20–28px.
- Between related elements: 8–16px.
- Between content groups: 24–40px.
- Between major sections: 72–112px desktop, 48–72px mobile.

### 5.3 Corner radii and borders

- Small controls: 8–10px radius.
- Cards and panels: 14–18px radius.
- Large feature/hero panels: 20–28px radius.
- Prefer thin neutral borders over heavy shadows.
- Use shadows only for layered elements such as menus, popovers, and floating controls.
- Keep card styles consistent; avoid mixing many unrelated radii and shadow treatments.

---

## 6. Navigation

### 6.1 Primary navigation

Desktop navigation:

- TypeSeekho wordmark on the left.
- Primary links: Learn, Practice, Play, Test, Progress.
- A compact profile/settings area on the right if accounts exist.
- A high-emphasis CTA such as “Continue learning” on the landing page.

Inside the learning application, prioritize navigation over marketing actions. Clearly indicate the active section.

### 6.2 Mobile navigation

- Use a compact top bar with the TypeSeekho wordmark.
- Use a bottom navigation bar or accessible menu for Home, Learn, Practice, Play, and Progress.
- Keep Test accessible without burying it in a secondary menu.
- Avoid a mobile menu that hides the current learning context.

### 6.3 Navigation states

Each navigation item should support:

- Default.
- Hover.
- Keyboard focus.
- Active/current.
- Disabled, only where necessary.

Use text and a visual indicator for the active state rather than color alone.

---

## 7. Page-Level Design Specifications

### 7.1 Landing / Home page

**Purpose:** Explain the value quickly and direct new or returning users to the next useful action.

Suggested structure:

1. Navigation bar.
2. Eyebrow label such as “A BETTER WAY TO TYPE”.
3. Bold hero headline: “Learn to type without looking down.”
4. Short supporting paragraph.
5. Primary CTA: “Start learning”; secondary CTA: “Try a typing test”.
6. Product preview showing an on-screen keyboard, target text, and typing progress.
7. Benefits section: Learn proper finger placement, practise weak keys, track improvement.
8. Three- or four-step explanation of how TypeSeekho works.
9. Preview of lessons, games, and tests.
10. Progress-focused CTA.
11. FAQ and footer.

The hero should be visually distinctive but not so tall that users cannot understand the product's main action at a glance.

### 7.2 Learning dashboard

**Purpose:** Help returning users continue immediately.

Layout:

- Greeting and a concise progress summary.
- A prominent “Continue lesson” panel.
- Compact stats for lessons completed, latest test, best WPM, and practice sessions.
- Weak-key panel with recommended drill.
- Learning path showing completed, current, and locked lessons.
- Quick links to Practice, Play, and Test.

Use a single prominent panel for the next action; keep other information visually secondary.

### 7.3 Lesson page

**Purpose:** Keep attention on learning and typing.

Layout:

- Lesson title, lesson number, and progress.
- Brief instruction.
- Large typing exercise area.
- On-screen keyboard beneath or beside the exercise.
- Current key/finger guidance.
- Accuracy and completion status.
- A clear next action after completion.

Rules:

- Minimize distracting decoration and animation while the user is typing.
- Use a clear visual distinction between current, correct, incorrect, and upcoming characters.
- Do not use color as the only error signal.
- Show corrections and mistakes in a calm, non-punitive way.
- Keep instructions close to the exercise, but visually separate from the target text.

### 7.4 Practice page

Use a clear category grid:

- By row: Home, Top, Bottom, Numbers.
- By hand: Left, Right.
- Real typing: Common words, Sentences.
- Personalized: Weak keys.

Each practice card should contain:

- Name.
- One-line purpose.
- Keys covered or example text.
- Optional estimated duration.
- “Practise” action.

The personalized weak-key module should be visually prominent when meaningful data exists. If there is insufficient data, explain how to generate recommendations.

### 7.5 Play page

Use two large game cards:

- **Catch the Letter:** reaction time and key accuracy.
- **Rocket Typing:** continuous typing, words, and sustained accuracy.

Each card should show a short description, skill focus, last-played or best-score information when available, and a clear play action. Game screens may be more expressive than lesson screens, but they must preserve readable text, accessible controls, and clear pause/restart actions.

### 7.6 Typing test page

- Make the test prompt the main focus.
- Place timer, WPM, and accuracy in a compact stats row.
- Provide clear controls for duration and difficulty before the test begins.
- Avoid moving layout elements during active typing.
- After completion, show a result summary, history comparison, and next-step recommendation.
- Include “Try again” and “Practise weak keys” actions.

### 7.7 Progress page

Use a readable analytics layout:

- Summary cards for WPM, accuracy, tests, and lessons.
- A line chart for speed and accuracy trends.
- Lesson completion overview.
- Game performance summary.
- Weak-key list with per-key accuracy.
- Recommended next practice.
- Data controls.

Charts must include labels and accessible summaries. Avoid visualizations that imply improvement when there is insufficient data.

---

## 8. Component Library

Build reusable components with consistent spacing and states.

### 8.1 Buttons

Variants:

- **Primary:** filled primary green, used for the main action.
- **Secondary:** neutral surface with border.
- **Tertiary/Ghost:** text-first action for low-priority controls.
- **Danger:** reserved for destructive actions such as clearing data.

Requirements:

- Minimum target height around 44px.
- Visible keyboard focus ring.
- Hover, pressed, disabled, and loading states.
- Clear action labels; avoid vague labels such as “Submit” when a specific action name is possible.

### 8.2 Cards

Variants:

- Standard information card.
- Interactive navigation card.
- Lesson card with completion state.
- Game card with preview.
- Stat card.
- Recommendation card.

Interactive cards must show hover and keyboard-focus states. Do not make a whole card clickable if it contains conflicting nested actions.

### 8.3 Badges and status labels

Examples:

- BEGINNER
- CURRENT LESSON
- COMPLETED
- LOCKED
- NEW BEST

Use compact badges with adequate contrast. Do not communicate completion or errors through color alone.

### 8.4 Inputs and selectors

- Clear labels and instructions.
- Visible focus states.
- Helpful validation messages.
- Consistent border and radius tokens.
- Never rely on placeholder text as the only label.

### 8.5 Typing exercise component

States:

- Not started.
- Active.
- Correct character.
- Incorrect character.
- Corrected error.
- Completed.
- Paused.

Keep this component isolated from unrelated page state so its input handling remains responsive.

### 8.6 Keyboard key component

Each key should support:

- Default.
- Target key.
- Correctly pressed.
- Incorrectly pressed.
- Finger-highlighted.
- Disabled/not part of the current drill.

Provide accessible names and ensure visual state remains understandable in high-contrast or reduced-color conditions.

### 8.7 Progress indicators

Use simple bars, steps, and completion markers. Include a textual value such as “4 of 10 lessons” in addition to any visual progress bar.

---

## 9. Motion and Interaction

Use motion to clarify state changes, not to decorate every interaction.

- Short transitions around 120–220ms for buttons, tabs, and small state changes.
- Use a subtle completion animation when a lesson or test ends.
- Use more energetic animation in games, while ensuring it does not obscure the target text.
- Avoid animated backgrounds during typing exercises.
- Respect `prefers-reduced-motion`.
- Never delay keyboard input while waiting for an animation.
- Make all critical actions available without hover.

---

## 10. Responsive Behavior

### Desktop: 1024px and wider

- Use split layouts for hero sections and dashboards.
- Display the on-screen keyboard beside or below the typing area depending on available width.
- Use multi-column cards where it improves scanning.

### Tablet: 768–1023px

- Reduce grid columns.
- Stack panels when needed.
- Keep the typing prompt and keyboard large enough to read.
- Avoid cramped sidebars.

### Mobile: under 768px

- Use a single-column layout for most content.
- Keep navigation compact and accessible.
- Stack stat cards and recommendation panels.
- Ensure buttons and touch targets are comfortable to use.
- Explain that a physical keyboard provides the intended touch-typing experience, while keeping navigation and progress views fully usable on mobile.
- Prevent the virtual/on-screen keyboard illustration from consuming the whole viewport.

---

## 11. Accessibility Requirements

- Target WCAG 2.2 AA where applicable.
- Maintain sufficient text and UI contrast.
- Support keyboard-only navigation across the application.
- Show visible focus indicators.
- Provide semantic headings and landmarks.
- Give charts text summaries or data-table alternatives.
- Pair colors with labels, icons, shapes, or text.
- Respect reduced-motion preferences.
- Announce important test results and errors accessibly without interrupting every keystroke with excessive screen-reader announcements.
- Make instructions and status messages concise and understandable.

---

## 12. Writing and Microcopy

Tone: encouraging, plain-spoken, specific, lightly playful.

Preferred examples:

- “Start with the home row.”
- “Good work. Accuracy comes first.”
- “These three keys could use a little more practice.”
- “Ready for the next lesson?”
- “Your progress is saved on this device.”

Avoid:

- Shaming language such as “You are bad at typing.”
- Unsupported claims such as “Become an expert in one day.”
- Excessive exclamation marks.
- Long explanations in the middle of a typing exercise.
- Treating speed as more important than accuracy.

---

## 13. Design Tokens for Implementation

Suggested CSS custom properties:

```css
:root {
  --color-ink: #20231f;
  --color-ink-soft: #53584f;
  --color-paper: #faf9f6;
  --color-surface: #ffffff;
  --color-surface-tint: #f0f1e9;
  --color-border: #dcddd4;

  --color-primary: #365b45;
  --color-primary-hover: #294735;
  --color-accent: #d9f36a;

  --color-success: #26734d;
  --color-warning: #a65b12;
  --color-error: #b33a32;
  --color-info: #3567a8;

  --font-display: 'DM Sans', 'Inter', sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-typing: 'JetBrains Mono', 'IBM Plex Mono', monospace;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;

  --radius-control: 10px;
  --radius-card: 16px;
  --radius-feature: 24px;

  --container-max: 1240px;
  --focus-ring: 0 0 0 3px rgba(54, 91, 69, 0.28);
}
```

Treat these values as initial tokens. Validate contrast and refine the palette after implementation in real components.

---

## 14. Design QA Checklist

Before release, verify:

- [ ] All pages use the same color, type, spacing, border, and radius tokens.
- [ ] The primary action is visually obvious on every major page.
- [ ] Lesson and test screens keep attention on the typing prompt.
- [ ] Correct, incorrect, and target key states are distinguishable without color alone.
- [ ] All buttons and interactive cards have visible focus states.
- [ ] Responsive layouts work at mobile, tablet, and desktop widths.
- [ ] Charts have labels and accessible summaries.
- [ ] Reduced-motion preferences are respected.
- [ ] Empty, loading, error, locked, and completed states are designed.
- [ ] Long text, large scores, and missing user data do not break layouts.
- [ ] The design does not copy Engado's proprietary assets, logo, or exact copy.
- [ ] Color contrast and keyboard navigation are checked before shipping.

---

## 15. Implementation Handoff

Use this document as the visual source of truth for TypeSeekho.

Recommended implementation order:

1. Establish global color, typography, spacing, radius, and container tokens.
2. Build shared navigation, buttons, cards, badges, and progress components.
3. Implement the Home and Learning Dashboard layouts.
4. Implement the lesson and typing-test experience, prioritizing clarity and input responsiveness.
5. Apply the shared system to Practice, Play, and Progress.
6. Add responsive states, accessibility checks, and visual regression testing.

Do not build each page as a separate visual style. Reuse the same design tokens and components throughout the application.

## 16. Reference

- Engado: https://engado.com/

The design observations in this document are based on the publicly visible page structure and content. The palette and component tokens are proposed for TypeSeekho and should be validated against browser screenshots and accessibility testing before being treated as final.
