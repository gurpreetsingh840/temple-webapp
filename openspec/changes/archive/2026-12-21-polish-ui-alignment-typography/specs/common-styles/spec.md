## ADDED Requirements

### Requirement: Consistent Container Alignment and Legible Typography

The system SHALL align the header navigation, page containers, Events page column, Gallery page, Home content sections, and footer to the shared `--content-max-width` container with matching responsive gutters, left-align the mobile navigation drawer content to the same gutter, and define body/display/Gurmukhi font stacks using widely available smooth sans-serif fonts with system fallbacks.

#### Scenario: Header and page content share a left alignment edge
- **WHEN** any primary page renders at desktop, tablet, or mobile viewport widths
- **THEN** `.site-nav`, `.page-container`, `.events-content`, `.gallery-page`, `.footer-main`, and `.footer-bottom` use `--content-max-width` and matching horizontal gutters so the header/menu and page content align on the same left and right edges without horizontal overflow

#### Scenario: Mobile drawer rows are left aligned
- **WHEN** the mobile navigation drawer opens below `1120px`
- **THEN** its menu rows and controls start at the shared content gutter on the left rather than being indented/centered by a fixed max-width calculation, and remain scrollable with existing focus-trap/keyboard behavior

#### Scenario: Typography uses smooth widely used fonts
- **WHEN** the application loads or fonts are unavailable
- **THEN** `src/index.html` requests Inter and Noto Sans Gurmukhi with `display=swap`, `--font-body` and `--font-display` resolve to Inter followed by system UI fallbacks, headings remain legible in both light and dark themes, and Gurmukhi glyphs use Noto Sans Gurmukhi with fallbacks
