## MODIFIED Requirements

### Requirement: Desktop and Mobile Site Navigation

The system SHALL render `HeaderComponent` (`src/app/shared/components/header/header.component.ts`) with primary links (`Home`, `Services` dropdown, `Programs`, `Events`, `Gallery`, `About`, `Contact`), desktop text-size/theme toggles, and a responsive mobile drawer below `1120px`, with the navigation container and mobile drawer content horizontally aligned to the shared page content gutter.

#### Scenario: Desktop Services dropdown interaction
- **WHEN** the user hovers, focuses into, or clicks `.nav-service-toggle`
- **THEN** `HeaderComponent` opens the 6-item Services submenu (`Services overview`, `Akhand Path`, `Sehaj Path`, `Sukhmani Sahib`, `Anand Karaj`, `Antim Ardas`) and closes it when pointer or focus leaves the wrapper or a link is clicked

#### Scenario: Mobile navigation drawer interaction
- **WHEN** the user activates `.mobile-menu-toggle` below `1120px`
- **THEN** `HeaderComponent` opens `#mobile-navigation` (`role="dialog" aria-modal="true"` with `cdkTrapFocus`), aligns its content to the shared left content gutter, allows toggling the Services accordion, switching text size (`small`, `normal`, `large`), toggling dark mode, or pressing `Escape` to close

#### Scenario: Header container aligns with page content
- **WHEN** the header renders on any primary route
- **THEN** `.site-nav` shares the `--content-max-width` width and responsive side gutters used by page containers so the brand/menu left edge lines up with the page content left edge
