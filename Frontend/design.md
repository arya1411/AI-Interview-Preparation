# PrepAI frontend design

This guide describes the active PrepAI frontend so its visual design can be reproduced in another project. The public site uses a pure black canvas, oversized type, fine rules, and a lavender pixel animation. The signed-in workspace uses near-black surfaces, a fixed navigation rail, compact uppercase labels, and color-coded states. Authentication shares the workspace palette and adds a split-screen typographic layout.

## Foundations

### Color

The neutral values below are explicitly set in [src/index.css](src/index.css). Use these hex values if your Tailwind version or component library supplies a different neutral palette.

| Token | Value | Main use |
| --- | --- | --- |
| Black | `#000000` | Landing canvas, text on white actions |
| White | `#ffffff` | Headlines, primary dark-mode actions, active marks |
| Neutral 50 | `#fafafa` | Subtle light-mode fills |
| Neutral 100 | `#f5f5f5` | Default dark-theme foreground |
| Neutral 200 | `#e5e5e5` | Light-mode rules and white-button hover |
| Neutral 300 | `#d4d4d4` | Landing lead, high-emphasis secondary text |
| Neutral 400 | `#a3a3a3` | Supporting copy and inactive navigation |
| Neutral 500 | `#737373` | Eyebrows, metadata, small labels |
| Neutral 600 | `#525252` | Low-emphasis icons and hover borders |
| Neutral 700 | `#404040` | Secondary control borders and dark scrollbar thumb |
| Neutral 800 | `#262626` | Standard dark dividers, progress tracks, panel borders |
| Neutral 900 | `#171717` | Raised surfaces, history rows, subdued fills |
| Neutral 950 | `#0a0a0a` | Workspace and auth background, modal and input surface |
| Hero lavender | `#B497CF` | Dithered square pixels in the hero |
| Code surface | `#0f1117` | Session explanation code blocks |

Apply `data-theme="dark"` to the root element. The current provider always selects dark. The light rules in the shared stylesheet are CSS variants. For a new dark-only implementation, setting the attribute in the initial HTML also avoids a flash of the base white canvas. Tailwind v4 uses `@variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));` in this project. Landing rules use white at 10% opacity inside the hero and neutral 800 between lower sections.

### Typography

Use **Plus Jakarta Sans** as the base and landing font. Load weights 400, 500, 600, 700, and 800. **Sora** is loaded at 500–800 and applied to the login and signup heading scopes, with Plus Jakarta Sans as fallback. The auth base heading rule sets 700 weight, `-.03em` tracking and `.95` line height, with local Tailwind utilities supplying overrides where present. Inter appears in the HTML font imports. The frontend base CSS selects Plus Jakarta Sans.

| Role | Size and style |
| --- | --- |
| Landing H1 | `clamp(3rem, 6vw, 5.5rem)`, 800, `1.04` line height, `-.025em` tracking |
| Landing section H2 | 36 px, 48 px at 640 px and up, 800, tight tracking |
| Final CTA H2 | 48 px, then 60 px at 640 px, then 72 px at 1024 px, 800 |
| Landing lead and body | 18 px medium for the hero summary, 14 px relaxed for supporting copy |
| Landing eyebrows and nav | 12 px bold uppercase with `.1em` tracking, `.2em` or `.3em` for selected labels and branding |
| Landing CTA text | 14 px bold uppercase with `.1em` tracking |
| Workspace section headings | 12–14 px, 700, uppercase with `.1em`–`.2em` tracking |
| Workspace labels and actions | 9–11 px, 600–800, uppercase with `.05em`–`.2em` tracking |
| Workspace stats | 30 px, 700–800, `-.05em` tracking |
| Workspace prose | 13–15 px for questions, answers, and explanations, with relaxed line height for longer text |

The workspace gets its compact, technical character from typography and alignment. English body copy can wrap normally. Tight tracking belongs on large headings and numbers. Wide tracking belongs on short metadata and controls. Keep the system sans-serif fallback and reserve monospace for code.

### Spacing, geometry, icons

- The spacing scale uses a 4 px base. Typical intervals are 8–12 px inside labels and buttons, 16–24 px between related items, 32–48 px for panel padding and section gaps, and 80–144 px for landing sections.
- The landing page pairs square grid lines with pill CTAs, 16 px feature and preview frames, and 12 px screenshot corners.
- The workspace shell, primary controls, form fields, dashboard cards, and modal use square corners. Test and Core Subjects rows and question accordions use 12 px corners. Nested option, code, and feedback cards generally use 8 px. Badges use a small radius. Progress tracks are pill-shaped.
- Use 1 px borders for separation. The modal adds a large shadow over a darkened, slightly blurred page. Most cards derive their depth from surface tone and borders.
- The frontend uses Feather icons from `react-icons/fi`. A solid 8 px square marks the landing brand. Auth and the workspace use a 24 px outlined square with a 2.5 px stroke. Workspace navigation uses 16 px icons, tight actions 12–14 px, and landing capabilities 18 px.

### Breakpoints

Values assume a 16 px root size.

| Width | Layout changes |
| --- | --- |
| Below 640 px | Landing feature cards and capabilities stack. Landing metrics remain in two columns. Workspace stat cells and registry actions stack. |
| 640 px (`sm`) | Landing intro cards become three columns, capabilities become two, and section headings grow. Workspace stats become three columns. Registry action headers become horizontal and the top bar can show the account name. |
| 768 px (`md`) | Full landing nav appears, results use four columns, and the footer becomes horizontal. Dashboard registry becomes two columns. Test and Core Subjects session rows become horizontal. |
| 1024 px (`lg`) | Hero illustration and hero stats appear. Landing gutters and vertical section padding grow. Auth becomes a 50/50 split. The workspace gets its fixed sidebar. |
| 1280 px (`xl`) | Dashboard registry becomes three columns. The landing container reaches its 1280 px width cap. |
| 1920 px (`3xl`) | Custom breakpoint defined in the theme. The documented landing and workspace layouts rely on the breakpoints above. |

## Landing page

Source [src/pages/LandingPage.jsx](src/pages/LandingPage.jsx).

| Section | Layout and treatment |
| --- | --- |
| Navigation | Full-width 1 px bottom rule. Center a 1280 px max-width row with 32 px horizontal padding, rising to 48 px at 1024 px, and 20 px vertical padding. Place the square mark and wordmark left. At 768 px and up show the links, sign-in action, and white signup pill with 40 px gaps between controls. Below 768 px show the compact Start pill. |
| Hero grid | Center a 1280 px max-width wrapper with side and bottom rules. Its minimum height is `calc(100vh - 57px)`. The top row takes remaining height and a single 1 px rule separates it from the bottom row. At 1024 px and up, both rows share a 48% left column and a 52% right column. Below that, the left column occupies the full width and the right cells are hidden. |
| Hero headline | Vertically center the heading and actions in the left cell. Use 32 px horizontal padding, 48 px on desktop, and 64 px vertical padding. Keep the headline as a single heading with natural wrapping. Place actions 40 px below the text with a 16 px wrapping gap. Use a white pill with 28 × 12 px padding for the main action and a neutral 400 text link with a 13 px arrow for the secondary action. |
| Hero bottom row | Put the summary in the left cell, 384 px max text width with 32 px vertical padding. Center three metrics across the right cell with 56 px gaps. Use 14 px tracked labels and 36 px bold values. |
| Intro cards | Use 80 px vertical padding, rising to 112 px at 1024 px, and 40 px from heading to cards. Cards use neutral 900, border neutral 800, 16 px radius, 28 px padding, and 16 px grid gaps. Give each card a 16 px bold title, a top-right 14 px plus mark, and 14 px muted copy. The source places 64 px of space between title and description. Hover raises the border to neutral 600 and brightens the plus. |
| Results metrics | Four evenly centered metrics in a 2 × 2 grid that becomes one row at 768 px. Use 80 px vertical padding and a 48 px row gap. Numbers are 48 px, rising to 60 px at 640 px. Labels are 12 px with `.2em` tracking and an 8 px gap above. |
| Capabilities | Pad 96 px vertically, rising to 144 px at 1024 px. At 1024 px, use a 12-column grid with a 4-column introduction, 8-column feature area, and 64 px column gaps. The four features make a 2 × 2 grid from 640 px with 40 px gaps. Each starts with a 32 px rule and an 18 px line icon, followed by a bold 16 px title and 14 px body. |
| Product preview | Use the same 96/144 px section padding. Leave 48 px after the heading group. The neutral 950 frame has a neutral 800 border and 16 px corners. Use a neutral 900 browser bar with 20 × 12 px padding, three 10 px dots (`#ff5f57`, `#febc2e`, `#28c840`), and a quiet outlined address field. Below it, set the image in a black stage with 12–16 px padding and a faint white radial glow (5% at the top, transparent by 50%). The full-width screenshot uses a 12 px radius and a white/10 rule. |
| Final CTA | Use 96/144 px vertical padding, a large left-aligned heading, and 14 px supporting text capped at 448 px. Place the action row 40 px below the copy with a 20 px gap. The white pill uses 32 × 12 px padding. |
| Footer | A neutral 800 top rule and 40 px vertical padding. Stack and center content on smaller screens with a 24 px gap. At 768 px and up, put branding and links on opposite ends. |

After the hero, all sections share the same centered 1280 px maximum width and 32/48 px gutters as the nav. Run the section dividers across the inner content width. The product image is [src/assets/latestDashboard.png](src/assets/latestDashboard.png), a 1803 × 935 PNG of Test Arena. It predates the current Core Subjects sidebar item. For the same treatment in another product, capture an equivalent desktop screen from that product and keep the frame and inset proportions.

### Hero effect and motion

The desktop illustration is an edge-faded, animated field of dithered lavender square pixels on a transparent canvas. Its wrapper fills the right hero cell and clips overflow. The existing [PixelBlast](src/Reactbits/pixelBlast.jsx) implementation uses Three.js and postprocessing. These are the appearance-driving props in the landing page:

```jsx
<PixelBlast
  variant="square"
  pixelSize={4}
  color="#B497CF"
  patternScale={4.25}
  patternDensity={1.3}
  pixelSizeJitter={0}
  speed={0.9}
  edgeFade={0.25}
  enableRipples={false}
  liquid={false}
  transparent
/>
```

| Element | Motion recipe |
| --- | --- |
| Hero headline | [SplitText](src/Reactbits/SplitText.jsx) waits for fonts and uses GSAP SplitText and ScrollTrigger. Characters enter from opacity 0 and `translateY(50px)` over 750 ms with `power3.out` and a 20 ms stagger. |
| Intro cards | Opacity 0 to 1 and 20 px upward travel over 500 ms with ease-out. Reveal once at 20% viewport intersection. |
| Major sections | Opacity 0 to 1 and 40 px upward travel over 700 ms with ease-out. Reveal once. Intersection thresholds range from 15% to 40% by section. |
| Staggered metrics and features | Children move up 24 px and fade in over 550 ms with ease-out. Begin after 80 ms and stagger by 120 ms. |
| Preview frame and image | Frame fades in and travels up 28 px while scaling from .98 to 1 over 700 ms. The image scales to 1.01 on hover over 250 ms. |
| Hero arrow and controls | Secondary arrow translates 4 px right on hover. Pill background shifts from white to neutral 200. Color-only transitions handle most other hover states. |

### Scroll and visual depth

The current landing page creates a sense of depth with one-time reveals triggered by the viewport, independent motion inside the hero canvas, and layered surfaces. Once a reveal starts, it runs for its set duration. True parallax continuously moves layers at different rates as the reader scrolls. The source uses the first behavior, so retain it for a faithful port.

| Layer | How to reproduce the depth |
| --- | --- |
| Hero foreground | Keep the headline and controls sharp against pure black. Place the relative nav at z-index 20 and the bordered hero grid at 10. Use the 1 px rules to keep the text, illustration, and stats cells aligned. |
| Hero illustration | Confine the lavender pixels to the clipped right cell. Their transparent canvas and edge fade let the pixels dissolve into black. The shader evolves independently as the page scrolls. |
| Below the fold | Let sections settle into place once as they enter the viewport. Stagger only the metrics and capability groups that already use it. Keep section rules steady while the contents reveal. |
| Product preview | Stack the outer neutral 950 frame, neutral 900 browser bar, black image stage, and faint radial glow. Put the screenshot above the glow at z-index 10. The frame entrance and 1% image-only hover scale make the inset feel like a separate surface. |
| Workspace overlays | Keep the sidebar and sticky top bar on their own layers. The mobile drawer sits above the dimmed backdrop. Modals get depth from a black/60 scrim, 2 px blur, a fine border, and a deep shadow. |

#### Optional true parallax for the destination project

For a subtle scroll-linked version, give just the desktop pixel canvas a slower upward drift while the hero scrolls away. Start with 24 px of bleed around the artwork so the drift cannot expose its edges. Measure progress on the stable hero section and translate only the inner artwork wrapper inside the clipped right cell.

Import `useRef` from React and `motion`, `useReducedMotion`, `useScroll`, and `useTransform` from Framer Motion. Inside the landing component, attach the ref to the existing hero `<section ref={heroRef}>`.

```jsx
const heroRef = useRef(null)
const reduceMotion = useReducedMotion()
const { scrollYProgress } = useScroll({
  target: heroRef,
  offset: ['start start', 'end start'],
})
const pixelY = useTransform(scrollYProgress, [0, 1], [0, 24])
```

Wrap the existing PixelBlast element with this layer inside the desktop hero's relative, overflow-hidden right cell. Use the pixel settings from the motion section above for `pixelProps`.

```jsx
<motion.div
  className="pointer-events-none absolute -inset-6"
  style={{ y: reduceMotion ? 0 : pixelY }}
  aria-hidden="true"
>
  <PixelBlast {...pixelProps} />
</motion.div>
```

The positive transform offsets part of the hero's upward travel, so the artwork appears to recede behind the text. Keep headlines, actions, rules, and the product screenshot in normal page flow. The right cell stays hidden below 1024 px. For reduced motion in the port, also render section content immediately and use a static hero treatment. Check a slow scroll in both directions for exposed canvas edges, abrupt jumps, and stable text alignment.

## Workspace

### Shared shell

Source [src/components/layout/AppShell.jsx](src/components/layout/AppShell.jsx).

- **Desktop rail.** Fix a 256 px-wide sidebar to the left edge at 1024 px and up. Use neutral 950 with a 1 px neutral 800 right border. The brand row starts 40 px from the top and uses 24 px horizontal padding. Offset the main column by the same 256 px so its header and content align.
- **Navigation.** Use Dashboard, Test Arena, Core Subjects, and Profile in that order. Give the list 16 px horizontal padding. Each row uses a 16 px icon, 12 px gap, 12 px horizontal padding, 8 px vertical padding, and 12 px uppercase text. Active text is white and a 4 px solid square appears at the far right. Inactive text is neutral 400 and brightens on hover.
- **Account footer.** Anchor the account section to the bottom of the rail with 24 px side and bottom padding. Pair a 32 px square outline avatar with an 11 px tracked name above the full-width outlined Sign Out button. The avatar uses the first two characters of the name.
- **Top bar.** Stick the header to the top of the content column. Use neutral 950, a 1 px bottom border, 16 px vertical padding, and 24 px horizontal padding at small widths or 40 px on desktop. Titles are 12 px bold uppercase with `.2em` tracking. Optional subtitles are 10 px uppercase with a 4 px gap. The compact variant omits the subtitle. Place the account name at the right from 640 px.
- **Mobile rail.** Replace the desktop sidebar with a 40 px square menu control in the header. Open the same 256 px rail over a black/50 overlay with light blur. Drawer starts 280 px left of its open position and uses a spring with damping 30 and stiffness 300. The overlay fades and closes the rail on click. Navigation also closes it.
- **Content inset.** Main content uses 40 px vertical padding and the header's 24/40 px horizontal padding. Most workspace screens use the available width. Profile centers its form inside 672 px.

### Common controls and states

| Pattern | Dark-mode spec |
| --- | --- |
| Stats strip | 1 px neutral 800 outer border and 1 px grid gaps filled by the same color. Each neutral 950 cell uses 32 px padding. Put its number 8 px below the 10 px label. Leave 48 px below the strip. |
| Primary workspace action | Square white fill and black text. Typical registry CTA uses 24 × 12 px padding, 10 px bold uppercase type, a 14 px icon and a 12 px gap. Hover fills with neutral 200. Larger auth and modal submits use 16 px vertical padding. |
| Outline or secondary action | Neutral 700 or 800 stroke on the page surface. Hover brightens the border and label. High-emphasis actions such as Launch Session use a white stroke and invert to white fill on hover. |
| Minimal input | Square 1 px neutral 800 border, neutral 950 fill, 16 × 10 px padding, 14 px white value, neutral 500 placeholder, white focus border. Apply the same pattern to selects and simple textareas. |
| Badges | Tiny rounded labels with 9–11 px bold text and an understated 1 px border. For semantic tags, use the color family's 400 text, 800 border, and 900 surface at 20–30% opacity where specified. Pair the color with a word or icon. |
| Empty and loading | A dashed neutral 800 empty panel with 80 px vertical padding and centered 10 px tracked copy. Test and Core Subjects show muted spinning Feather loaders during loading. Disabling an action can reduce opacity and show a busy label. |
| Modal | Fixed, centered overlay with 16 px viewport inset and black/60 backdrop with 2 px blur. Square 672 px max-width neutral 950 panel, neutral 800 border and deep shadow. Header uses 32 × 24 px padding with a divider and 32 px square close control. Body uses 32 px padding. Panel enters from 10 px below with a fade over 200 ms and reverses over 150 ms. |
| Notifications | Default react-hot-toast success and error messages at the top right. |

The reusable CSS classes are in [src/index.css](src/index.css). Most screen-specific controls use local utilities. The modal lives in [src/components/Modal.jsx](src/components/Modal.jsx).

### Screen recipes

| Route and source | Composition |
| --- | --- |
| `/dashboard` · [HomeDashboard](src/pages/Home/HomeDashboard.jsx) | Workspace header, three-cell stats strip, then the Session Registry. Registry cards have square corners, 32 px padding, and a subtle neutral 900 border. Use 24 px grid gaps, 18 px role titles, stacked two-column metadata, and a full-width outlined launch row. The card surface changes to neutral 900 on hover. The create action opens a stacked form modal. |
| `/test` · [TestDashboard](src/pages/Test/TestDashboard.jsx) | Test Arena header, three-cell stats strip, and a stacked session list with 16 px gaps. Each row uses a 12 px radius, 24 × 20 px content padding, uppercase 16 px role title, and compact wrap-friendly metadata. Actions include attempts, a square trash button, and a white start button. Expanded attempt history adds a top divider and individually outlined neutral 900 rows with score and status badges. |
| `/core` · [CoreSubjectsDashboard](src/pages/Core/CoreSubjectsDashboard.jsx) | Same stats and list rhythm as Test Arena. Insert a subject legend between the stats and registry controls. Repeat the small subject badges and counts within session rows. Stack rows on smaller screens and let tags wrap. The creation modal includes a pair of bordered mode choices. |
| `/session/:id` · [SessionDetail](src/pages/User/SessionDetail.jsx) | Begin with a 16 px-radius framed summary around a 12 px-radius inner panel, with 12 px outer padding. At 768 px and up, place the title beside topic, question count, and update tiles. Below it, use compact difficulty filters and an export action. Questions appear in a 12 px-radius accordion with 1 px dividers. Headers use two-digit numbers, 15 px bold uppercase question text, difficulty badges, optional bookmarks, and chevrons. Open content has a top rule and 24 px side padding. Place pin, note, and regenerate actions above a prose panel and optional code blocks. Code uses the One Dark syntax theme over `#0f1117`, with 16 px padding, 12 px monospace text, a language header, and a copy control. |
| `/session/:sessionId/test` · [TestMode](src/pages/Test/TestMode.jsx) | A compact title, format chip, right-aligned progress counter and 4 px progress track lead into a question-and-answer thread. Use square 28 px Q markers and rounded 12 px bubbles. Previous answers are right-aligned and capped at 80% width. The current prompt has a violet border for MCQ or a white border for descriptive. MCQ uses full-width outlined option rows with letter tiles. Selected options add a violet border, tinted fill, and solid letter tile. Descriptive mode uses a neutral 900 textarea and white submit action. Progress width animates over 400 ms. |
| `/test/:attemptId/result` · [TestResult](src/pages/Test/TestResult.jsx) | Place navigation and retake actions above a framed score card. The score is 72 px extra bold next to a muted 24 px `/ 100`. A rating and thin 6 px color bar summarize the result. Keep metrics at the right on desktop. An answer accordion below uses compact labels, status markers, and feedback cards that form two columns from 640 px. |
| `/profile/edit` · [EditProfile](src/pages/EditProfile.jsx) | Center a square-bordered panel at 672 px maximum. Use 32 px padding in the identity header and form, a 96 px outlined initials tile, a 32 px camera overlay, and a 20 px uppercase name. Use standard fields, an outlined account-link action, and a dashed upload area with 24 px padding. |

### Semantic accents

| Meaning | Current treatment |
| --- | --- |
| MCQ and descriptive formats | Violet for MCQ, sky for descriptive. Active MCQ controls and progress also use violet. Active descriptive controls and progress use white. |
| Question difficulty | Easy uses green on Session Detail and emerald in test views. Medium uses yellow. Hard uses red. |
| Core subject | OS sky, DBMS violet, CN emerald, OOPs amber, domain rose. |
| Test percentage categories | Emerald at 80% and above, yellow at 60% and above, orange at 40% and above, red below 40%. This drives the rating label and bar. The large score numeral and per-question marks use their own emerald/yellow/red scale at 8 and 5 out of 10. |
| Answer feedback | Emerald for correct or positive feedback, red for an incorrect selection, yellow for improvement feedback, and neutral for skipped or unselected states. |
| Auth validation | Red email errors, red/yellow/green password-strength track, and green strong-password text. |

## Authentication

Sources [Login](src/pages/Auth/Login.jsx), [Signup](src/pages/Auth/Signup.jsx), [PasswordRecovery](src/pages/Auth/PasswordRecovery.jsx), and [GoogleSignIn](src/pages/Auth/GoogleSignIn.jsx).

- **Desktop sign-in and sign-up.** Use full-height neutral 950 with equal-width columns and a 1 px vertical rule. The left side has 48 px padding, an outlined brand at the top, a vertically distributed 36 px uppercase Sora display heading with a muted supporting line, and quiet metadata at the bottom. Center the form within the right half.
- **Mobile sign-in and sign-up.** Below 1024 px, hide the left column and center the 320 px maximum-width form in the available space with 32 px surrounding padding. The small outlined square links home above the heading with 48 px below it.
- **Form stack.** Use a tracked uppercase 12 px title, subdued 10 px lead and labels, square outlined inputs, and a full-width white submit action with 24 × 16 px padding. Space sign-in fields by 24 px and signup fields by 20 px. Use a full-width outlined Google action, understated underlined links, and a 4 px password-strength meter where relevant. The form enters from 10 px below with a fade.
- **Password recovery and reset.** Use a single centered 320 px column and 32 px surrounding padding. Stack the title, fields or status message, square submit button, and return link. Keep alert and status messages readable in regular 14 px text.

## Reuse in another project

1. Import the two font families, map the neutral values, and establish the two dark canvases. Match the root size, gutter scale, borders, and typography before adding components. For a Tailwind port, start with [src/index.css](src/index.css). For another styling stack, use equivalent CSS properties and media queries.
2. Build the landing containers and dividers first. Match the two-row, 48/52 desktop hero and its single-column mobile layout. Add the headline reveal, desktop pixel field, and preview frame after the static layout works. The React version uses Framer Motion for section reveals and interface transitions, GSAP for the split headline, and Three.js with postprocessing for the hero.
3. Build the shared application shell, then the stats strip, square form controls, wide registry rows, and accordion. Use the destination project's routes, content, and imagery. Preserve the source distinction between square workspace controls, gently rounded data panels, and landing-only pill CTAs.
4. Apply accent colors to states and categories. Use a representative set of long role names, wrapped tags, empty screens, loading states, and multiple score tiers to check the layouts.
5. For the port, give icon-only controls accessible names and visible keyboard focus. Use appropriate dialog and disclosure semantics, keyboard dismissal, and focus management. Keep text visible with reduced motion and use a static pixel field or a plain black hero cell when WebGL is unavailable. These are implementation checks for the destination project.

### Visual parity checklist

- At **375 px**, confirm that the hero shows a readable headline and actions without the right cells, nav uses the short Start action, stats remain legible, auth fits without horizontal scrolling, and the workspace drawer overlays the content.
- At **640 and 768 px**, compare the transition to multi-column landing features, three-cell workspace stats, full landing nav, and horizontal workspace rows.
- At **1024 and 1440 px**, compare the hero split and straight rule, the right-only pixel effect, the fixed 256 px workspace rail, and the landing container stopping at 1280 px. Check natural headline wrapping after the fonts load.
- Compare both default and interactive screenshots. Check nav active markers, neutral borders, selection color, format and difficulty badges, outlined-button hover, open accordions, a modal, and long content.
- For the landing preview, compare the browser chrome and inset around the image independently of the captured screen. For current workspace navigation, use the shell source as the reference for all four items.

The route map lives in [src/App.jsx](src/App.jsx). The reference is the routed frontend source and its embedded preview image. Verify destination screenshots at the widths above when integrating it.
