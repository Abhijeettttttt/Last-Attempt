# Implementation Plan: React Bits Visual Enhancements & Inline Search

## Overview

This plan implements visual enhancements using React Bits components (Waves, SplitText, TiltedCard) and wires up inline search on the landing page. Tasks are ordered so each builds on the previous, with search logic implemented before visual components to ensure core functionality works first.

## Tasks

- [ ] 1. Create utility hooks and shared infrastructure
  - [x] 1.1 Create `src/hooks/useReducedMotion.ts` hook
    - Implement a hook that listens to `prefers-reduced-motion: reduce` media query
    - Return `true` when reduced motion is preferred
    - Use `window.matchMedia` with an event listener for changes
    - _Requirements: 1.4, 2.3, 3.3_
  - [x] 1.2 Create `src/hooks/useMediaQuery.ts` hook
    - Implement a generic media query hook that accepts any query string
    - Used by components to check `(max-width: 767px)` for mobile detection
    - _Requirements: 6.2_
  - [x] 1.3 Update `vite.config.ts` to add `@/hooks` path alias
    - Add `'@/hooks': path.resolve(__dirname, './src/hooks')` to resolve.alias
    - _Requirements: N/A (infrastructure)_

- [x] 2. Wire up inline search on LandingPage
  - [x] 2.1 Initialize SearchEngine with exam data after load
    - In `LandingPage.tsx`, call `searchEngine.initialize(exams)` inside the `useEffect` after `setExams(examData)` succeeds
    - Add `searchEngineReady` state, set to `true` after initialization
    - Pass `disabled={!searchEngineReady}` to SearchBar
    - _Requirements: 7.1, 7.2_
  - [x] 2.2 Add `onSelect` and `disabled` props to SearchBar component
    - Add optional `onSelect?: (exam: Exam) => void` prop to `SearchBarProps`
    - Add optional `disabled?: boolean` prop
    - When `onSelect` is provided, call it instead of `onSearch` when a dropdown item is clicked
    - When `disabled` is true, disable the input and show a subtle loading state
    - _Requirements: 4.2, 7.2_
  - [x] 2.3 Change LandingPage `handleSearch` to filter inline instead of navigating
    - Remove the `navigate('/national?q=...')` call
    - Add `searchQuery` and `searchResults` state variables
    - When `handleSearch` is called: set `searchQuery`, call `searchEngine.search(query)`, extract exams from results, store in `searchResults`
    - When `searchResults` is not null, display those instead of the default `displayExams`
    - _Requirements: 4.3, 5.1_
  - [x] 2.4 Add `onSelect` handler for dropdown item navigation
    - Create `handleSelect` callback: `(exam: Exam) => navigate('/exam/' + exam.slug)`
    - Pass `onSelect={handleSelect}` to SearchBar
    - _Requirements: 4.2_
  - [x] 2.5 Update Featured Exams heading to reflect active search
    - When `searchQuery` is set, change heading from "Featured Exams" to "Results for '{query}'"
    - Add a "Clear search" button (×) next to the heading when search is active
    - Clicking clear resets `searchQuery` to `''` and `searchResults` to `null`
    - _Requirements: 5.2, 5.3, 4.4_
  - [x] 2.6 Ensure search results respect active level and state filters
    - When computing displayed exams from `searchResults`, apply the same `selectedLevel` and `selectedState` filters
    - The filter logic already exists — apply it to `searchResults` the same way it's applied to `exams`
    - _Requirements: 5.4_
  - [ ]* 2.7 Write property tests for inline search logic
    - **Property 1: Search dropdown shows engine results for valid queries**
    - **Property 3: Enter submission filters featured grid to search results**
    - **Property 5: Search results respect active filters**
    - **Validates: Requirements 4.1, 4.3, 5.1, 5.4**

- [x] 3. Checkpoint - Verify search functionality
  - Ensure all tests pass, ask the user if questions arise.
  - Verify: typing in SearchBar shows dropdown, Enter filters grid, selecting navigates to detail, clear resets view.

- [x] 4. Add React Bits Waves background component
  - [x] 4.1 Create `src/components/reactbits/Waves.tsx`
    - Implement the Waves component using CSS keyframe animations
    - Accept props: `layers`, `color`, `opacity`, `className`
    - Render layered `<div>` elements with sinusoidal wave shapes using CSS clip-path or SVG paths
    - Use `useReducedMotion()` — if true, render static gradient instead of animating
    - Use `useMediaQuery('(max-width: 767px)')` — if true, render simplified static version
    - Container must be `position: absolute`, `inset: 0`, `pointer-events: none`, `z-index: 0`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 6.2_
  - [x] 4.2 Integrate Waves into LandingPage hero section
    - Replace the existing decorative `<div>` elements (the blurred circles) with `<Waves />`
    - Place inside the existing `aria-hidden="true"` container
    - Use `opacity={0.08}` and `color="var(--color-primary)"`
    - _Requirements: 1.1, 1.2_
  - [ ]* 4.3 Write unit tests for Waves component
    - Test: renders without crashing
    - Test: applies static fallback when reduced-motion is active
    - Test: applies static fallback below 768px viewport
    - Test: container has pointer-events-none and correct z-index
    - _Requirements: 1.1, 1.4, 6.2_

- [x] 5. Add React Bits SplitText animation component
  - [x] 5.1 Create `src/components/reactbits/SplitText.tsx`
    - Implement SplitText that splits text into `<span>` elements (by words or chars)
    - Apply staggered CSS animation (`opacity: 0 → 1`, `translateY: 10px → 0`) to each span
    - Accept props: `text`, `splitBy`, `duration`, `stagger`, `as`, `className`
    - Use `useReducedMotion()` — if true, render all text immediately without animation spans
    - Use `useMediaQuery('(max-width: 767px)')` — if true, render plain text
    - Total animation time = `duration` (distribute stagger across items)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 6.2_
  - [x] 5.2 Integrate SplitText into LandingPage tagline
    - Replace the static `<p>` tagline with `<SplitText text="..." className="..." as="p" />`
    - Keep the same Tailwind classes for styling
    - Set `duration={1200}` to stay under the 1500ms requirement
    - _Requirements: 2.1, 2.2_
  - [ ]* 5.3 Write unit tests for SplitText component
    - Test: splits text into correct number of spans (by words)
    - Test: renders plain text without spans when reduced-motion is active
    - Test: renders plain text below 768px
    - Test: all text content is present in the DOM regardless of animation state
    - _Requirements: 2.1, 2.3, 2.4_

- [x] 6. Add React Bits TiltedCard effect component
  - [x] 6.1 Create `src/components/reactbits/TiltedCard.tsx`
    - Implement a wrapper component that tracks pointer position and applies 3D CSS transform
    - Accept props: `children`, `maxTilt`, `perspective`, `resetSpeed`, `className`
    - On `pointermove`: calculate tilt angles based on pointer position relative to element center
    - On `pointerleave`: reset transform to `rotateX(0) rotateY(0)` with transition
    - Use `useReducedMotion()` — if true, render children without any transform logic
    - Use `useMediaQuery('(max-width: 767px)')` — if true, render children plain
    - Must not capture click/pointer events that would prevent child navigation (use `pointer-events: auto` on children)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 6.2_
  - [x] 6.2 Wrap ExamCard with TiltedCard in LandingPage
    - In the exam cards grid map, wrap each `<ExamCard>` with `<TiltedCard>`
    - Use default props: `maxTilt={8}`, `perspective={1000}`
    - Ensure the Link inside ExamCard still navigates correctly
    - _Requirements: 3.1, 3.2_
  - [ ]* 6.3 Write unit tests for TiltedCard component
    - Test: renders children correctly
    - Test: does not interfere with child click events
    - Test: renders without transform when reduced-motion is active
    - Test: renders without transform below 768px
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 7. Checkpoint - Full integration verification
  - Ensure all tests pass, ask the user if questions arise.
  - Verify: Waves animates in hero, SplitText animates tagline, TiltedCard tilts on hover, search works inline, all disabled with reduced-motion.

- [ ] 8. Write remaining property tests and final polish
  - [ ]* 8.1 Write property test for search result navigation
    - **Property 2: Selecting a search result navigates to correct exam**
    - **Validates: Requirements 4.2**
  - [ ]* 8.2 Write property test for search heading
    - **Property 4: Active search heading reflects query text**
    - **Validates: Requirements 5.2**
  - [ ]* 8.3 Write unit tests for SearchEngine initialization flow
    - Test: SearchBar is disabled while loading
    - Test: SearchEngine.initialize() called after data loads
    - Test: SearchBar enabled after initialization
    - Test: Fallback mode works if initialize throws
    - _Requirements: 7.1, 7.2, 7.3_

- [x] 9. Final checkpoint - All tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3", "2.4", "2.5", "2.6"] },
    { "id": 3, "tasks": ["2.7"] },
    { "id": 4, "tasks": ["4.1", "5.1", "6.1"] },
    { "id": 5, "tasks": ["4.2", "4.3", "5.2", "5.3", "6.2", "6.3"] },
    { "id": 6, "tasks": ["8.1", "8.2", "8.3"] }
  ]
}
```

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- React Bits components are source code copies, not npm packages — create them directly in `src/components/reactbits/`
- The SearchBar already has full dropdown logic built in; we only need to add `onSelect` and `disabled` props
- The SearchEngine singleton already supports fallback mode — no new error handling needed there
- All animations use CSS keyframes/transforms (no GSAP dependency needed) to stay within the 50KB budget
- Property tests use fast-check (already installed) with minimum 100 iterations
