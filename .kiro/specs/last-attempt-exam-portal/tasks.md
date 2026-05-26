# Implementation Plan: Last Attempt Exam Portal

## Overview

This plan implements "Last Attempt," a centralized React 18 + TypeScript SPA for discovering competitive and professional exams in India. The implementation follows an incremental approach: project scaffolding → data layer → theme & shared components → search engine → exam detail components → pages & routing → error handling & accessibility. Each task builds on previous steps, ensuring no orphaned code.

## Tasks

- [x] 1. Set up project structure and core configuration
  - [x] 1.1 Initialize Vite + React + TypeScript project with Tailwind CSS
    - Run `npm create vite@latest` with React + TypeScript template
    - Install dependencies: `tailwindcss`, `postcss`, `autoprefixer`, `react-router-dom`, `fuse.js`, `recharts`, `fast-check` (dev)
    - Configure `tailwind.config.ts` with custom theme tokens (colors, spacing, typography)
    - Configure `vite.config.ts` with path aliases (`@/components`, `@/pages`, `@/models`, etc.)
    - Set up `vitest` in `vite.config.ts` for testing
    - _Requirements: 6.1, 6.2, 6.4_

  - [x] 1.2 Create data models and TypeScript interfaces
    - Create `src/models/Exam.ts` with `Exam`, `SyllabusNode`, `EligibilityCriteria`, `PassChanceData`, `YearlyStat` interfaces
    - Create `src/models/State.ts` with `StateInfo` interface
    - Create `src/models/BreadcrumbItem.ts` with `BreadcrumbItem` interface
    - Create `src/models/SearchResult.ts` with `SearchResult` interface
    - Create `src/models/index.ts` barrel export
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 5.1_

  - [x] 1.3 Create static JSON data files
    - Create `public/data/exam-data.json` with sample exam entries (at least 15 exams covering national and state levels, multiple categories)
    - Create `public/data/states.json` with all 28 Indian states and 8 union territories
    - Ensure data conforms to TypeScript interfaces
    - _Requirements: 5.1, 5.4, 5.7_

  - [x] 1.4 Implement data layer with loading and error handling
    - Create `src/data/dataLoader.ts` with functions to fetch and parse JSON data
    - Implement localStorage caching for last successful load
    - Implement validation that skips malformed entries and logs warnings
    - Implement fallback values for missing optional fields
    - _Requirements: 1.6, 3.7_

- [x] 2. Implement theme system and shared UI components
  - [x] 2.1 Create Polymorphic Theme Provider
    - Create `src/theme/ThemeProvider.tsx` with React Context exposing `ThemeTokens`
    - Define CSS custom properties for colors (primary, secondary, accent, background, surface, text), spacing, typography, animations, shadows
    - Implement reduced-motion detection via `prefers-reduced-motion` media query
    - Ensure color palette uses exactly 6 colors derived from brand identity
    - Apply gradients, layered shapes, and depth effects (shadows, overlapping elements)
    - _Requirements: 6.1, 6.2, 6.5, 6.6, 6.8_

  - [x] 2.2 Create Logo component
    - Create `src/components/Logo.tsx` as inline SVG with "Last Attempt" text and graphic mark
    - Support `size` prop: 'small' (32-48px for header) and 'large' (120px+ for hero)
    - Ensure legibility from 32px to 200px width
    - Implement text fallback if SVG fails to render
    - Link to Landing_Page when clicked in header
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [x] 2.3 Create Header component with navigation
    - Create `src/components/Header.tsx` with fixed-position header visible during scrolling
    - Include Logo (links to home), nav links: Home, National Exams, State Exams, About
    - Visually indicate currently active section based on `currentPath` prop
    - Implement hamburger menu for viewports below 768px
    - Implement menu close on navigation link selection
    - _Requirements: 7.1, 7.5, 7.6, 2.6_

  - [x] 2.4 Create Footer component
    - Create `src/components/Footer.tsx` with links to Home, National Exams, State Exams, About
    - Include contact information (email) and social media links
    - _Requirements: 7.2_

  - [x] 2.5 Create SkeletonLoader component
    - Create `src/components/SkeletonLoader.tsx` with variants: 'card', 'detail', 'list'
    - Apply polymorphic theme shimmer effects
    - Render within 200ms of content request initiation
    - _Requirements: 6.7_

  - [x] 2.6 Create BreadcrumbNav component
    - Create `src/components/BreadcrumbNav.tsx` accepting `BreadcrumbItem[]`
    - Render path: Home → Level Category (National Exams / State Exams) → Exam Name
    - Render all non-terminal items as clickable links
    - Display current page as non-clickable text
    - _Requirements: 7.3_

  - [ ]* 2.7 Write property test for breadcrumb path correctness
    - **Property 13: Breadcrumb path correctness**
    - Generate exam hierarchies and verify breadcrumb starts with "Home", includes level category ("National Exams" or "State Exams"), ends with exam name, and all non-terminal items are clickable links
    - **Validates: Requirements 7.3**

- [x] 3. Implement search engine
  - [x] 3.1 Create SearchEngine service with Fuse.js
    - Create `src/search/SearchEngine.ts` implementing the `SearchEngine` interface
    - Initialize Fuse.js with keys: name, category, conductingBody
    - Configure threshold for fuzzy matching
    - Limit results to maximum 10
    - Implement fallback to simple string `includes` matching if Fuse.js initialization fails
    - Truncate queries longer than 200 characters
    - _Requirements: 1.2, 1.3_

  - [x] 3.2 Implement search validation and suggestions
    - Reject queries with only whitespace or fewer than 2 non-whitespace characters (return no results)
    - Implement `getSuggestions` returning up to 5 related exams for no-result queries
    - Ensure case-insensitive partial matching against exam names, categories, and conducting bodies
    - _Requirements: 1.3, 1.4, 1.7_

  - [x] 3.3 Create SearchBar component
    - Create `src/components/SearchBar.tsx` with debounced input (triggers after 300ms of last keystroke)
    - Display dropdown with up to 10 results
    - Show "No exams found" message with up to 5 suggestions when no results
    - Minimum 2 characters before search executes
    - Occupy at least 50% of hero section width on Landing_Page
    - _Requirements: 1.1, 1.2, 1.4, 1.7_

  - [ ]* 3.4 Write property tests for search engine
    - **Property 1: Search result limit** — generate random queries and datasets, verify at most 10 results
    - **Property 2: Case-insensitive partial matching** — generate exams and substrings with case mutations, verify inclusion
    - **Property 3: No-results suggestions bounded** — generate non-matching queries, verify 0-5 suggestions
    - **Property 5: Invalid query rejection** — generate whitespace/short strings, verify no results returned
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.7**

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement exam detail page components
  - [x] 5.1 Create SyllabusSection component
    - Create `src/components/SyllabusSection.tsx` rendering hierarchical syllabus (max 3 levels: subject → topic → sub-topic)
    - Use collapsible/expandable tree structure
    - Display "Coming soon" placeholder if syllabus is empty
    - _Requirements: 3.1, 3.4, 3.7_

  - [x] 5.2 Create EligibilitySection component
    - Create `src/components/EligibilitySection.tsx` displaying all 4 fields: minimum age, maximum age, required degree, max attempts
    - Render "Not applicable" for null values
    - Display "Coming soon" placeholder if eligibility data is entirely missing
    - _Requirements: 3.2, 3.5, 3.7_

  - [x] 5.3 Create PassChanceIndicator component with Recharts
    - Create `src/components/PassChanceIndicator.tsx` using Recharts
    - Display pass percentages for most recent 5 years as a chart (at least one chart or progress indicator per metric)
    - Display competition ratio (applicants per seat)
    - Show "Data unavailable" if chart data is invalid
    - Display "Coming soon" placeholder if pass chance data is unavailable (`available: false`)
    - _Requirements: 3.3, 3.6, 3.7_

  - [x] 5.4 Create ResourcesSection component
    - Create `src/components/ResourcesSection.tsx` with visible section heading
    - Display placeholder message indicating resources are coming soon
    - Match heading style, font, spacing, and container layout of other sections
    - Position below syllabus and eligibility; visible by default without user interaction
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 5.5 Write property tests for exam detail components
    - **Property 6: Eligibility display completeness** — generate EligibilityCriteria with random null patterns, verify all 4 fields rendered with "Not applicable" for nulls
    - **Property 7: Pass chance recency** — generate PassChanceData with >5 years, verify exactly 5 most recent displayed
    - **Property 8: Syllabus depth constraint** — generate deep SyllabusNode trees, verify no rendering beyond 3 levels
    - **Property 9: Unavailable section placeholder** — generate exams with missing sections, verify "Coming soon" displayed
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5, 3.7**

- [x] 6. Implement page components and routing
  - [x] 6.1 Set up React Router with route configuration
    - Configure `src/App.tsx` with React Router v6 routes
    - Define routes: `/` (Landing), `/national` (National Exams), `/state` (State Exams), `/exam/:slug` (Exam Detail), `/about` (About), `*` (404)
    - Wrap app in ThemeProvider
    - Include Header and Footer in layout
    - Implement animated scroll for anchor links (max 500ms duration)
    - _Requirements: 7.1, 7.4_

  - [x] 6.2 Implement LandingPage
    - Create `src/pages/LandingPage.tsx` with hero section containing large Logo and SearchBar
    - SearchBar occupies at least 50% of hero section width
    - Display 6-12 featured exams below search section using ExamCard components
    - Include level filter (All / National / State) and state filter
    - Default to showing both national and state exams until user applies a level filter
    - _Requirements: 1.1, 1.5, 5.2, 5.8_

  - [x] 6.3 Create ExamCard component
    - Create `src/components/ExamCard.tsx` displaying exam summary (name, category, conducting body, level)
    - Implement hover/focus animations (150-300ms duration)
    - Include visible focus indicators (min 2px outline offset)
    - Navigate to exam detail on click
    - _Requirements: 6.5, 6.9_

  - [x] 6.4 Implement ExamDetailPage
    - Create `src/pages/ExamDetailPage.tsx` loading exam by slug from URL params
    - Render BreadcrumbNav (Home → Level Category → Exam Name)
    - Render SyllabusSection, EligibilitySection, PassChanceIndicator, ResourcesSection
    - Display 404 page with link to home if exam ID is invalid
    - Show skeleton loaders while data loads
    - Load content within 3 seconds of selection
    - _Requirements: 3.1, 3.2, 3.3, 3.7, 7.3_

  - [x] 6.5 Implement NationalExamsPage and StateExamsPage
    - Create `src/pages/NationalExamsPage.tsx` listing national-level exams
    - Create `src/pages/StateExamsPage.tsx` with StateFilter component
    - Create `src/components/StateFilter.tsx` supporting all 28 states and 8 UTs
    - Create `src/components/LevelFilter.tsx` for switching between all/national/state
    - Display state name and exam count; show "No exams available" message for states with 0 exams
    - Preserve search text and non-level filters when switching levels
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [x] 6.6 Implement AboutPage and 404 Page
    - Create `src/pages/AboutPage.tsx` with platform description
    - Create `src/pages/NotFoundPage.tsx` with navigation options and search
    - _Requirements: 7.1_

  - [ ]* 6.7 Write property tests for pages and filters
    - **Property 4: Featured exams bounded count** — generate datasets with varying featured counts, verify 6-12 displayed on landing page
    - **Property 10: Exam classification invariant** — generate random exam objects, verify exactly one level ('national' or 'state') and state codes present for state exams
    - **Property 11: State filter correctness** — generate datasets and state selections, verify only matching exams shown with correct count
    - **Property 12: Filter state preservation on level switch** — generate filter states and level switches, verify search text and non-level filters preserved
    - **Validates: Requirements 1.5, 5.1, 5.3, 5.5, 5.6**

- [x] 7. Implement error boundaries and accessibility
  - [x] 7.1 Add React Error Boundaries
    - Create `src/components/ErrorBoundary.tsx` wrapping page sections
    - Display fallback UI per section on render failure
    - Implement error banner with retry button for data loading failures
    - _Requirements: 6.7, 3.7_

  - [x] 7.2 Implement accessibility features
    - Add visible focus indicators (min 2px outline offset) on all interactive elements
    - Implement `prefers-reduced-motion` to disable non-essential animations while preserving functionality
    - Ensure all text meets WCAG 2.1 AA contrast ratios (4.5:1 normal text, 3:1 large text)
    - Add ARIA labels to navigation, search, and interactive components
    - Ensure minimum body text size of 16px and heading size of 24px
    - _Requirements: 6.4, 6.8, 6.9_

  - [x] 7.3 Implement responsive layout
    - Ensure no horizontal overflow from 320px to 2560px viewport width
    - Implement layout breakpoints at 768px and 1024px
    - Verify no overlapping elements or truncated content across breakpoints
    - Collapse header navigation into hamburger menu below 768px
    - _Requirements: 6.3, 7.5_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The static JSON data approach means no backend setup is needed
- All components use Tailwind CSS utility classes with CSS custom properties for theming
- Implementation language: TypeScript (React 18 + Vite)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["1.4", "2.1"] },
    { "id": 3, "tasks": ["2.2", "2.3", "2.4", "2.5", "2.6"] },
    { "id": 4, "tasks": ["2.7", "3.1"] },
    { "id": 5, "tasks": ["3.2", "3.3"] },
    { "id": 6, "tasks": ["3.4", "5.1", "5.2", "5.3", "5.4"] },
    { "id": 7, "tasks": ["5.5", "6.1"] },
    { "id": 8, "tasks": ["6.2", "6.3", "6.4", "6.5", "6.6"] },
    { "id": 9, "tasks": ["6.7", "7.1", "7.2", "7.3"] }
  ]
}
```
