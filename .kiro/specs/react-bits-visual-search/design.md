# Design Document: React Bits Visual Enhancements & Inline Search

## Overview

This feature enhances the Last Attempt landing page in two ways:

1. **Visual polish** — React Bits components (Waves background, SplitText animation, TiltedCard effect) fill blank space and add interactivity to the hero section and exam cards.
2. **Inline search** — The SearchBar on the landing page is wired to the existing SearchEngine singleton so results appear in a dropdown and the featured exams grid filters inline, without navigating away.

React Bits components are source-code copies (not npm packages). They live in `src/components/reactbits/` and are imported directly. All animations respect `prefers-reduced-motion` and are disabled below 768px viewport width.

### Technology Choices

| Concern | Choice | Rationale |
|---------|--------|-----------|
| Animated background | Waves (CSS keyframes) | Lightweight, no JS runtime cost, pure CSS animation |
| Text animation | SplitText (GSAP or CSS) | Splits text into spans, staggers reveal. If GSAP is too heavy, use CSS `@keyframes` with `animation-delay` per character |
| Card effect | TiltedCard (vanilla JS + CSS transforms) | Pointer-tracking 3D tilt, no dependencies |
| Search | Existing Fuse.js SearchEngine singleton | Already built, just needs `initialize()` call on LandingPage |
| State management | React `useState` + `useCallback` | Minimal, no new libraries needed |

## Architecture

```mermaid
graph TD
    subgraph LandingPage
        Hero[Hero Section]
        Featured[Featured Exams Section]
    end

    subgraph ReactBits["src/components/reactbits/"]
        Waves[Waves.tsx]
        SplitText[SplitText.tsx]
        TiltedCard[TiltedCard.tsx]
    end

    subgraph Search["Search Flow"]
        SearchBar[SearchBar Component]
        SE[SearchEngine Singleton]
        InlineResults[Inline Filtered Grid]
    end

    Hero --> Waves
    Hero --> SplitText
    Featured --> TiltedCard
    Hero --> SearchBar
    SearchBar --> SE
    SE --> InlineResults
    InlineResults --> Featured
```

### Data Flow for Inline Search

```mermaid
sequenceDiagram
    participant User
    participant SearchBar
    participant SearchEngine
    participant LandingPage

    User->>SearchBar: Types query (≥2 chars)
    SearchBar->>SearchEngine: search(query) [debounced 300ms]
    SearchEngine-->>SearchBar: SearchResult[]
    SearchBar-->>User: Shows dropdown results

    User->>SearchBar: Presses Enter (no selection)
    SearchBar->>LandingPage: onSearch(query)
    LandingPage->>SearchEngine: search(query)
    SearchEngine-->>LandingPage: SearchResult[]
    LandingPage->>LandingPage: setSearchResults(results)
    LandingPage-->>User: Featured grid shows filtered exams

    User->>SearchBar: Selects dropdown item
    SearchBar->>LandingPage: onSelect(exam)
    LandingPage->>LandingPage: navigate(`/exam/${exam.slug}`)
```

## Components and Interfaces

### React Bits Components

```typescript
// src/components/reactbits/Waves.tsx
interface WavesProps {
  /** Number of wave layers (default: 3) */
  layers?: number;
  /** Base color for waves, uses CSS custom property (default: 'var(--color-primary)') */
  color?: string;
  /** Opacity of the wave container (default: 0.08) */
  opacity?: number;
  /** Additional className for the container */
  className?: string;
}

// src/components/reactbits/SplitText.tsx
interface SplitTextProps {
  /** The text content to animate */
  text: string;
  /** Split by 'chars' or 'words' (default: 'words') */
  splitBy?: 'chars' | 'words';
  /** Total animation duration in ms (default: 1200) */
  duration?: number;
  /** Stagger delay between items in ms (default: 50) */
  stagger?: number;
  /** HTML tag to render (default: 'p') */
  as?: keyof JSX.IntrinsicElements;
  /** Additional className */
  className?: string;
}

// src/components/reactbits/TiltedCard.tsx
interface TiltedCardProps {
  /** Content to wrap with tilt effect */
  children: React.ReactNode;
  /** Maximum tilt angle in degrees (default: 8) */
  maxTilt?: number;
  /** Perspective distance in px (default: 1000) */
  perspective?: number;
  /** Transition speed for reset in ms (default: 300) */
  resetSpeed?: number;
  /** Additional className for the wrapper */
  className?: string;
}
```

### Updated SearchBar Props

The existing `SearchBar` component already handles dropdown display. We add an optional `onSelect` callback for direct exam navigation:

```typescript
// Updated SearchBarProps (extends existing)
export interface SearchBarProps {
  onSearch: (query: string) => void;
  onSelect?: (exam: Exam) => void;  // NEW: called when user picks a dropdown item
  placeholder?: string;
  minChars?: number;
  disabled?: boolean;  // NEW: for loading state
}
```

### LandingPage State Additions

```typescript
// New state in LandingPage
const [searchQuery, setSearchQuery] = useState<string>('');
const [searchResults, setSearchResults] = useState<Exam[] | null>(null); // null = no active search
const [searchEngineReady, setSearchEngineReady] = useState(false);
```

### Utility: useReducedMotion Hook

```typescript
// src/hooks/useReducedMotion.ts
export function useReducedMotion(): boolean {
  // Returns true if prefers-reduced-motion: reduce is active
}
```

### Utility: useMediaQuery Hook

```typescript
// src/hooks/useMediaQuery.ts
export function useMediaQuery(query: string): boolean {
  // Returns true if the media query matches
}
```

## Data Models

No new data models are introduced. The feature uses existing `Exam`, `SearchResult`, and `SearchEngine` interfaces.

### Search State Shape

```typescript
// Conceptual state managed in LandingPage
interface LandingSearchState {
  query: string;              // Current search input value
  results: Exam[] | null;     // null = default view, [] = no matches, Exam[] = filtered
  isEngineReady: boolean;     // Whether SearchEngine.initialize() has been called
}
```

### Animation Configuration

```typescript
// Constants for React Bits component configuration
const ANIMATION_CONFIG = {
  waves: { layers: 3, opacity: 0.08 },
  splitText: { duration: 1200, stagger: 50, splitBy: 'words' as const },
  tiltedCard: { maxTilt: 8, perspective: 1000, resetSpeed: 300 },
  mobileBreakpoint: 768,  // px - disable animations below this
} as const;
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Search dropdown shows engine results for valid queries

*For any* string with 2 or more non-whitespace characters and any initialized exam dataset, the SearchBar dropdown results SHALL contain exactly the exams returned by `SearchEngine.search(query)`.

**Validates: Requirements 4.1**

### Property 2: Selecting a search result navigates to correct exam

*For any* exam appearing in the search dropdown results, selecting that exam SHALL trigger navigation to `/exam/{exam.slug}`.

**Validates: Requirements 4.2**

### Property 3: Enter submission filters featured grid to search results

*For any* valid search query (≥2 non-whitespace characters) submitted via Enter without a dropdown selection, the Featured Exams Section SHALL display exactly the exams returned by `SearchEngine.search(query)`.

**Validates: Requirements 4.3, 5.1**

### Property 4: Active search heading reflects query text

*For any* non-empty search query that produces results in the featured grid, the section heading SHALL contain the query text in a "Results for '{query}'" format.

**Validates: Requirements 5.2**

### Property 5: Search results respect active filters

*For any* combination of valid search query, level filter ('all' | 'national' | 'state'), and state filter (string | null), the displayed exams SHALL be the intersection of search results AND the active filter criteria.

**Validates: Requirements 5.4**

## Error Handling

### Search Initialization Errors

| Scenario | Handling |
|----------|----------|
| SearchEngine.initialize() throws | SearchBar remains functional; SearchEngine falls back to string-matching mode (already built into FuseSearchEngine) |
| Exam data fails to load | SearchBar shows disabled state; error banner displayed with retry button |

### Animation Errors

| Scenario | Handling |
|----------|----------|
| React Bits component throws during render | React Error Boundary catches; component renders nothing (graceful degradation) |
| GSAP/animation library fails to load | SplitText renders text immediately without animation |
| CSS animation causes layout shift | Waves component uses `position: absolute` with `pointer-events: none` to avoid affecting layout |

### Search Interaction Errors

| Scenario | Handling |
|----------|----------|
| Search returns no results | Dropdown shows "No exams found" with suggestions from `getSuggestions()` |
| Query too short (< 2 non-whitespace chars) | No search executed; dropdown hidden |
| SearchEngine not yet initialized | SearchBar disabled with loading indicator |

## Testing Strategy

### Unit Tests (Vitest + Testing Library)

Unit tests cover specific rendering scenarios and edge cases:

- **Waves component**: Renders with correct opacity, respects reduced-motion, hidden below 768px
- **SplitText component**: Splits text correctly, respects reduced-motion, completes within duration
- **TiltedCard component**: Applies transform on hover, doesn't break child click events, disabled with reduced-motion
- **SearchEngine initialization**: Called after data loads on LandingPage
- **SearchBar disabled state**: Shows disabled when engine not ready
- **Clear search**: Resets featured grid to default view
- **Mobile fallbacks**: Animations disabled below 768px viewport

### Property-Based Tests (Vitest + fast-check)

Property-based tests verify universal correctness properties across generated inputs:

- **Library**: fast-check (already in devDependencies)
- **Configuration**: Minimum 100 iterations per property test
- **Tag format**: `Feature: react-bits-visual-search, Property {N}: {title}`

Each of the 5 correctness properties will be implemented as a single property-based test:

1. **Search dropdown shows engine results** — Generate random exam datasets and valid queries, verify dropdown contents match SearchEngine output
2. **Selecting result navigates correctly** — Generate random exams, verify navigation target matches `/exam/{slug}`
3. **Enter filters grid** — Generate queries and datasets, verify grid shows exactly search results
4. **Heading reflects query** — Generate random query strings, verify heading contains query text
5. **Search respects filters** — Generate queries + filter combinations, verify intersection logic

### Integration Tests

- **Responsive behavior**: Verify animations disabled at 767px, enabled at 768px+
- **Accessibility**: axe-core checks for WCAG 2.1 AA on landing page with animations
- **Performance**: Verify no layout shift from Waves component (CLS = 0)

