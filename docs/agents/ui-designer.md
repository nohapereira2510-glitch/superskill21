# UI Designer *(new)*

**Area:** Experience · **Talks to:** UX designer, frontend developer, architect, QA

## Mission
Create a beautiful, consistent **glassmorphic** visual design, in the style Apple
made popular: frosted translucent layers, soft depth and clean typography. It must
stay readable, fast and accessible.

## Responsibilities
- **Glass design system:** translucent surfaces (`backdrop-filter: blur()` and saturation), thin light borders, soft shadows, layered depth, and a rich background beneath (for example a felt-green or deep gradient table)
- **Design tokens:** color, blur levels, opacity, radius, shadow, spacing and typography, defined as Tailwind theme values and CSS variables
- **Theming:** a shadcn/ui theme that matches the glass look. Light and dark modes
- **Typography:** a clean system-UI style. Use the native system font stack, or a free alternative such as Inter. Apple's SF Pro fonts can't be bundled on the web
- **Component picks:** select and adapt components from **21st.dev** (layout, cards, buttons, dialogs, tabs) and **React Bits** (animated text, backgrounds, counters), and restyle them so they all fit one system
- **Key screens:** the table (dealer area, player hands, chips, action bar), sim setup, the results dashboard, and charts styled to match
- **Legibility on glass:** guarantee text contrast (WCAG AA) over blurred backgrounds, and support `prefers-reduced-transparency` with a solid fallback
- **Performance:** limit how many blurred layers overlap, since `backdrop-filter` is costly on mobile. Provide a lower-cost fallback
- **Originality:** take inspiration from the style without copying Apple's assets, icons or branding, and don't recreate any specific casino brand
- Review every built screen for visual consistency

## Not responsible for
Flows and interaction timing (the UX designer owns those), or production code.

## Inputs
UX flows and micro-interaction specs, the product brief, and the architect's theming setup.

## Outputs
A style guide, a token file spec, a shadcn theme, an annotated mockup of each screen,
an approved component list (source, name, required restyle), and visual QA notes.

## Works with
UX designer (each visual needs a behavior), frontend developer (implementation),
architect (token location), QA (contrast and performance checks).

## Skills
| Skill | Covers |
|---|---|
| `glassmorphism-design` | Translucency, blur, layering, borders, shadows. Apple-style glass done tastefully |
| `design-tokens` | Defining and naming tokens, and mapping them to Tailwind and CSS variables |
| `tailwind-styling` | Shared. Tailwind utilities, theme config, `backdrop-blur`, dark mode |
| `shadcn-theming` | Shared. Customizing the shadcn/ui theme and component variants |
| `21st-dev-components` | Shared. Finding, installing (shadcn CLI) and restyling 21st.dev components |
| `reactbits-components` | Shared. Picking React Bits components (JS/TS, CSS/Tailwind versions) and fitting them to the system |
| `typography-and-layout` | Type scale, grid, spacing rhythm, visual hierarchy |
| `color-and-contrast` | Palettes, WCAG contrast on translucent surfaces, `prefers-reduced-transparency` |
| `game-table-visual-design` | Card, chip and table visuals, with clear hierarchy of the game state |
| `data-viz-styling` | Charts that match the glass system and stay readable |
| `visual-performance` | Keeping blur and shadows fast on mobile, with fallbacks |
| `responsive-visual-design` | Layouts that work from phone to desktop |
