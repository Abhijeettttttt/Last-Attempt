# Requirements Document

## Introduction

"Last Attempt" is a centralized web platform that aggregates information about all competitive and professional exams available in India. The platform provides exam seekers with a single destination to discover exams (national and state-level), view syllabi, check eligibility criteria, and understand their chances of passing. The website features a professional, eye-pleasing design with a polymorphic theme and a distinctive brand identity.

## Glossary

- **Portal**: The "Last Attempt" web application serving as the centralized exam information platform
- **Exam_Card**: A visual component displaying summary information about a single exam
- **Search_Engine**: The component responsible for finding and filtering exams based on user queries
- **Exam_Detail_Page**: A dedicated page showing complete information about a specific exam
- **National_Exam**: An exam conducted at the all-India level (e.g., UPSC, JEE, NEET, CAT)
- **State_Exam**: An exam conducted by a specific Indian state (e.g., MPSC, TNPSC, WBCS)
- **Syllabus_Section**: The portion of an Exam_Detail_Page displaying topics and subjects covered
- **Eligibility_Section**: The portion of an Exam_Detail_Page displaying qualification and age criteria
- **Pass_Chance_Indicator**: A visual component showing statistical likelihood of passing an exam
- **Resources_Section**: A placeholder section for future study materials and preparation resources
- **Landing_Page**: The home page of the Portal featuring search, branding, and exam discovery
- **Logo**: The distinctive brand mark for "Last Attempt" displayed across the Portal
- **Polymorphic_Theme**: A design system that adapts visual elements (colors, shapes, gradients) contextually while maintaining brand consistency

## Requirements

### Requirement 1: Landing Page and Search

**User Story:** As an exam seeker, I want a landing page with a prominent search option, so that I can quickly find the exam I am looking for.

#### Acceptance Criteria

1. THE Landing_Page SHALL display a search bar as the primary interactive element in the hero section above the fold, occupying at least 50% of the hero section's width
2. WHEN a user types at least 2 characters into the search bar, THE Search_Engine SHALL display up to 10 matching exam results within 300ms of the last keystroke
3. WHEN a user submits a search query, THE Search_Engine SHALL perform case-insensitive partial matching against exam names, categories, and conducting bodies
4. IF the search query returns no matching results, THEN THE Search_Engine SHALL display a "No exams found" message along with up to 5 suggestions for related exams
5. THE Landing_Page SHALL display between 6 and 12 featured or popular exams below the search section for discovery without searching
6. WHEN the Landing_Page loads, THE Portal SHALL render all above-the-fold content within 2 seconds on a 4G connection with 20 Mbps throughput and 30ms latency
7. IF the search query contains only whitespace or fewer than 2 characters when submitted, THEN THE Search_Engine SHALL not execute a search and SHALL retain the current view

### Requirement 2: Brand Identity and Logo

**User Story:** As a visitor, I want to see a creative and memorable logo for "Last Attempt," so that I can recognize and trust the brand.

#### Acceptance Criteria

1. THE Portal SHALL display the "Last Attempt" Logo in the header navigation on every page, rendered at a height between 32px and 48px
2. THE Logo SHALL include the brand name "Last Attempt" as readable text and an accompanying graphic mark, forming a distinctive brand identity
3. THE Logo SHALL be rendered as an inline SVG element to ensure crisp display at all screen resolutions without additional network requests
4. THE Landing_Page SHALL display a larger version of the Logo in the hero section with a minimum width of 120px
5. THE Logo SHALL maintain legibility at sizes ranging from 32px to 200px in width, where the brand name text remains readable without magnification at every size within that range
6. WHEN a user clicks or taps the Logo in the header navigation, THE Portal SHALL navigate the user to the Landing_Page

### Requirement 3: Exam Detail Information

**User Story:** As an exam seeker, I want to view the syllabus, eligibility, and chances of passing for each exam, so that I can make informed decisions about which exams to prepare for.

#### Acceptance Criteria

1. WHEN a user selects an exam, THE Exam_Detail_Page SHALL display the Syllabus_Section with a structured list of subjects and topics within 3 seconds of selection
2. WHEN a user selects an exam, THE Exam_Detail_Page SHALL display the Eligibility_Section with age limits, educational qualifications, and attempt limits
3. WHEN a user selects an exam, THE Exam_Detail_Page SHALL display the Pass_Chance_Indicator showing pass percentages from the most recent 5 years and the competition ratio defined as the number of applicants per available seat
4. THE Syllabus_Section SHALL organize topics in a hierarchy of up to 3 levels: subject, topic, and sub-topic
5. THE Eligibility_Section SHALL state minimum age, maximum age, required educational degree, and number of allowed attempts, displaying "Not applicable" for any criterion that does not apply to the selected exam
6. THE Pass_Chance_Indicator SHALL display pass percentages and competition ratios using visual elements including at least one chart or progress indicator per metric
7. IF exam data is unavailable for a section, THEN THE Exam_Detail_Page SHALL display a "Coming soon" placeholder for that section

### Requirement 4: Resources Section (Placeholder)

**User Story:** As an exam seeker, I want a resources section on each exam page, so that I can access study materials in the future.

#### Acceptance Criteria

1. THE Exam_Detail_Page SHALL include a Resources_Section with a visible section heading, positioned below the syllabus and eligibility information
2. THE Resources_Section SHALL display a placeholder message indicating that study resources are coming soon
3. THE Resources_Section SHALL use the same heading style, font, spacing, and container layout as other sections on the Exam_Detail_Page
4. THE Resources_Section SHALL be visible by default without requiring user interaction to reveal it

### Requirement 5: National and State-Level Exam Organization

**User Story:** As an exam seeker, I want exams organized by national and state levels, so that I can browse exams relevant to my scope.

#### Acceptance Criteria

1. THE Portal SHALL categorize each exam into exactly one classification: National_Exam or State_Exam, where State_Exam is associated with one or more specific Indian states or union territories
2. THE Landing_Page SHALL provide navigation or filter options to browse exams by national level or by a specific state or union territory
3. WHEN a user selects a state filter, THE Portal SHALL display only exams conducted by that specific Indian state or union territory
4. THE Portal SHALL support all 28 Indian states and 8 union territories in the state filter
5. WHEN a user browses by state, THE Portal SHALL display the state or union territory name and the count of published exams associated with that state
6. WHEN a user switches between national and state views, THE Portal SHALL preserve the user's current search text and any applied filters other than the level filter
7. IF a user selects a state or union territory that has zero published exams, THEN THE Portal SHALL display that state or union territory with a count of 0 and show an informational message indicating no exams are currently available for that selection
8. THE Landing_Page SHALL default to displaying both national and state-level exams until the user applies a level filter

### Requirement 6: Professional and Polymorphic Design

**User Story:** As a visitor, I want a professional, eye-pleasing website with a modern polymorphic theme, so that I have a pleasant and trustworthy browsing experience.

#### Acceptance Criteria

1. THE Portal SHALL implement the Polymorphic_Theme with gradients, layered shapes, and depth effects (such as shadows and overlapping elements) across all pages
2. THE Portal SHALL use a consistent color palette of no more than 6 distinct colors (primary, secondary, accent, background, surface, and text) derived from the brand identity across all components
3. THE Portal SHALL be fully responsive, rendering without horizontal overflow, overlapping elements, or truncated content on devices from 320px to 2560px viewport width with layout breakpoints at 768px and 1024px
4. THE Portal SHALL use readable typography with a minimum body text size of 16px, a minimum heading size of 24px, and contrast ratios meeting WCAG 2.1 AA standards (minimum 4.5:1 for normal text and 3:1 for large text)
5. THE Portal SHALL apply animations and transitions on interactive elements (hover, focus, and active states) with a duration between 150ms and 300ms
6. THE Portal SHALL maintain a consistent visual hierarchy across all pages using a defined spacing scale, at least 3 levels of heading sizes, and color weight to distinguish primary actions from secondary content
7. WHILE the Portal is loading content, THE Portal SHALL display skeleton loaders or shimmer effects matching the Polymorphic_Theme within 200ms of initiating the content request
8. IF the user has enabled a reduced-motion preference in their operating system, THEN THE Portal SHALL disable all non-essential animations and transitions while preserving functionality
9. THE Portal SHALL provide visible focus indicators on all interactive elements with a minimum outline offset of 2px for keyboard navigation accessibility

### Requirement 7: Navigation and Information Architecture

**User Story:** As a visitor, I want clear navigation across the platform, so that I can easily move between different sections and exams.

#### Acceptance Criteria

1. THE Portal SHALL display a fixed-position header navigation that remains visible during page scrolling, with links to Home, National Exams, State Exams, and About sections, and SHALL visually indicate the currently active section
2. THE Portal SHALL display a footer with links to Home, National Exams, State Exams, and About sections, contact information including at minimum an email address, and links to social media profiles
3. WHEN a user is on the Exam_Detail_Page, THE Portal SHALL display breadcrumb navigation showing the hierarchical path from Home to the current exam, with each intermediate level rendered as a clickable link
4. WHEN a user activates an anchor link or in-page navigation element, THE Portal SHALL scroll to the target section using animated scrolling with a duration no longer than 500 milliseconds
5. WHEN viewed on devices with viewport width below 768px, THE Portal SHALL collapse the header navigation into a hamburger menu icon that, when tapped, reveals the full navigation link list as an overlay or slide-in panel
6. WHEN the hamburger menu is open and a user selects a navigation link, THE Portal SHALL navigate to the selected section and close the menu
