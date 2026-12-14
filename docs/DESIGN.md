# CRISP design system

CRISP uses Japanese editorial minimalism: a warm paper-like canvas, precise typography, restrained vermilion accents, structural rules, and purposeful negative space. The visual language refers to modern editorial and engineering journals; it does not use decorative cultural motifs.

## Color tokens

| CSS token | Value | Use |
|---|---|---|
| `--color-background` | `#F5F2E9` | Washi-paper page background |
| `--color-text` | `#252521` | Sumi-ink text |
| `--color-accent` | `#BC392E` | Vermilion labels, links, primary actions |
| `--color-resolved` | `#8E9D91` | Muted matcha resolved status and tags |
| `--color-border` | `#D7D1C5` | Warm-stone dividers and control outlines |
| `--color-investigating` | `#D5B16D` | Ochre investigating status |
| `--color-muted` | `#66655E` | Supporting text and metadata |
| `--color-surface` | `#FAF8F2` | Inputs and technical blocks |
| `--color-white` | `#FFFFFF` | High-contrast button text |

Status and severity always include text labels; color is supplementary. High and critical use vermilion, resolved uses matcha, and investigating uses ochre.

## Typography and shape

- Headings and body text use Inter where installed, then system sans-serif fallbacks. No external font download is required.
- IDs, timestamps, tags, and error output use IBM Plex Mono when installed, then system monospace fallbacks.
- Desktop page headings are editorial and large; mobile headings reduce to fit narrow screens.
- Controls are rectangular with sharp corners. Structural sections use thin borders rather than floating cards or shadows.

## Layout and navigation

- The centered content width is capped near 1,200 px.
- The archive uses a ruled editorial list and a horizontal statistics strip.
- Incident details use a main content column with a compact case-information column; columns collapse on mobile.
- The top navigation has Journal and Insights. The wordmark returns to Journal; About CRISP is linked from the footer.
- Insights use simple CSS horizontal bars, not chart packages.
- The About page lists the five CRISP principles as rows with letters, words, descriptions, and dividers; they are not separate cards or a required workflow.

## Responsive behavior and accessibility

The stylesheet adapts at approximately 850 px and 600 px, with a 320 px minimum viewport width. Rows and metadata reorganize on small screens to avoid horizontal scrolling. Forms use associated labels, visible focus indicators, semantic headings, and live regions for asynchronous feedback. Reduced-motion preferences are respected; motion is minimal.

## Source

The implementation is in `client/src/styles/global.css`; route-level UI is in `client/src/pages`, with shared status, severity, page-intro, and header components in `client/src/components`.
