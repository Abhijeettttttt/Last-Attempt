# Requirements Document

## Introduction

This feature enhances the "Last Attempt" exam portal landing page by addressing two issues: excessive blank space in the layout and a non-functional inline search experience. React Bits components (copied/installed individually, not as an npm package) will be added to provide animated backgrounds, text effects, and interactive card enhancements. The SearchBar component will be updated to show results inline on the landing page instead of navigating away to a different route.

## Glossary

- **Landing_Page**: The home page of the Last Attempt portal containing the hero section and featured exams grid
- **SearchBar**: The existing search input component that uses Fuse.js for fuzzy matching against exam data
- **Search_Dropdown**: The overlay/dropdown UI that appears below the SearchBar showing search results inline
- **React_Bits_Component**: A modular UI component sourced from reactbits.dev, installed by copying source code into the project
- **Hero_Section**: The top area of the Landing_Page containing the Logo, tagline, and SearchBar
- **Featured_Exams_Section**: The section below the hero displaying filtered exam cards in a grid layout
- **Search_Engine**: The FuseSearchEngine singleton that performs fuzzy search across exam data
- **Reduced_Motion**: The user's operating system preference (prefers-reduced-motion) indicating animations should be minimized

## Requirements

### Requirement 1: Animated Hero Background

**User Story:** As a visitor, I want the hero section to have an animated background effect, so that the landing page feels polished and visually engaging rather than empty.

#### Acceptance Criteria

1. WHEN the Landing_Page loads, THE Hero_Section SHALL render an animated background React_Bits_Component behind the existing content
2. WHILE the animated background is rendering, THE Hero_Section SHALL maintain full readability of the Logo, tagline, and SearchBar text
3. THE animated background SHALL use CSS opacity or color values that ensure a minimum contrast ratio of 4.5:1 between text and background
4. WHILE Reduced_Motion is enabled, THE animated background SHALL display as a static gradient or solid color instead of animating

### Requirement 2: Animated Hero Text

**User Story:** As a visitor, I want the hero heading or tagline to have a subtle text animation on page load, so that the page feels dynamic and draws attention to key information.

#### Acceptance Criteria

1. WHEN the Landing_Page loads, THE Hero_Section SHALL apply a text animation React_Bits_Component to the tagline text
2. THE text animation SHALL complete within 1500 milliseconds of the component mounting
3. WHILE Reduced_Motion is enabled, THE text animation SHALL be skipped and the text SHALL render immediately in its final state
4. THE text animation SHALL not block or delay the rendering of other Landing_Page content

### Requirement 3: Interactive Exam Card Effects

**User Story:** As a visitor, I want exam cards to have subtle interactive effects on hover, so that the interface feels responsive and modern.

#### Acceptance Criteria

1. WHEN a user hovers over an ExamCard, THE ExamCard SHALL display a tilt or depth effect using a React_Bits_Component
2. THE interactive effect SHALL not interfere with the ExamCard click/navigation behavior
3. WHILE Reduced_Motion is enabled, THE ExamCard SHALL fall back to the existing hover shadow/translate effect without the tilt animation
4. THE interactive card effect SHALL function on touch devices by responding to touch-start events or be gracefully disabled

### Requirement 4: Inline Search Results on Landing Page

**User Story:** As a visitor, I want to see search results directly on the landing page when I type in the SearchBar, so that I can find exams without being navigated away from the current page.

#### Acceptance Criteria

1. WHEN a user types a query with 2 or more non-whitespace characters into the Landing_Page SearchBar, THE Search_Dropdown SHALL appear showing matching results from the Search_Engine
2. WHEN a user selects a result from the Search_Dropdown, THE Landing_Page SHALL navigate to that exam's detail page
3. WHEN a user presses Enter without selecting a dropdown item, THE Landing_Page SHALL filter the Featured_Exams_Section to show only matching exams inline
4. WHEN a user clears the SearchBar input, THE Featured_Exams_Section SHALL reset to show the default featured exams
5. WHEN the Search_Engine returns zero results, THE Search_Dropdown SHALL display a "No exams found" message with suggestions if available
6. THE Search_Dropdown SHALL display results within 300 milliseconds of the user pausing typing (debounced input)

### Requirement 5: Search Results Display in Featured Section

**User Story:** As a visitor, I want the featured exams grid to update based on my search query when I press Enter, so that I can browse filtered results without leaving the page.

#### Acceptance Criteria

1. WHEN a search query is submitted via Enter key, THE Featured_Exams_Section SHALL replace its content with exams matching the search query
2. WHEN search results are displayed, THE Featured_Exams_Section heading SHALL update to indicate the active search (e.g., "Results for 'engineering'")
3. WHEN a user clears the search or clicks a "clear search" control, THE Featured_Exams_Section SHALL restore the original featured exams view
4. THE search-filtered results SHALL respect the currently active level filter and state filter selections

### Requirement 6: React Bits Component Performance Budget

**User Story:** As a developer, I want to limit the number of animated React Bits components per page, so that performance remains acceptable across devices.

#### Acceptance Criteria

1. THE Landing_Page SHALL render no more than 3 React_Bits_Components simultaneously
2. WHEN the viewport width is below 768 pixels, THE Landing_Page SHALL disable heavy CSS/JS animations from React_Bits_Components and display static fallbacks
3. THE combined JavaScript bundle size added by React_Bits_Components SHALL not exceed 50KB gzipped
4. WHILE any React_Bits_Component is animating, THE Landing_Page SHALL maintain a frame rate above 30 frames per second on mid-range devices

### Requirement 7: Search Engine Initialization for Landing Page

**User Story:** As a visitor, I want the search to work immediately on the landing page, so that I do not have to wait for data to load before searching.

#### Acceptance Criteria

1. WHEN exam data finishes loading on the Landing_Page, THE Search_Engine SHALL be initialized with the full exam dataset
2. WHILE exam data is still loading, THE SearchBar SHALL display a disabled state or loading indicator
3. IF the Search_Engine fails to initialize, THEN THE SearchBar SHALL remain functional using the fallback string-matching mode
