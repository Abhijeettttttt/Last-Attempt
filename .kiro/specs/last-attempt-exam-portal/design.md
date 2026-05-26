# Design Document: Last Attempt Exam Portal

## Overview

"Last Attempt" is a centralized web platform for discovering competitive and professional exams in India. The system provides search, exam detail pages (syllabus, eligibility, pass chances), national/state organization, and a polymorphic visual theme with a distinctive brand identity.

The platform is a client-side rendered single-page application (SPA) built with React and TypeScript, using a static JSON data layer for exam information. This approach is chosen because:
- The exam data changes infrequently (updated manually or via build-time scripts)
- No user accounts or authentication are required in the initial version
- Static hosting (e.g., Vercel, Netlify, GitHub Pages) keeps infrastructure costs at zero
- Client-side search over a bounded dataset (~500-1000 exams) is performant without a backend

### Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | React 18 + TypeScript | Type safety, component model, ecosystem |
| Build Tool | Vite | Fast HMR, optimized production builds |
| Styling | Tailwind CSS + CSS custom properties | Utility-first with theme tokens for polymorphic design |
| Search | Fuse.js | Client-side fuzzy search, lightweight (~5KB gzipped) |
| Routing | React Router v6 | Standard SPA routing with nested routes |
| Charts | Recharts | Lightweight charting for pass chance indicators |
| Data | Static JSON files | No backend needed for read-only exam data |
| Testing | Vitest + fast-check | Unit/property testing with fast iteration |
| Deployment | Static hosting (Vercel/Netlify) | Zero-config, CDN-backed |

## Architecture

```mermaid
graph TD
    subgraph Client["Browser (SPA)"]
        Router[React Router]
        Pages[Page Components]
        Components[Shared Components]
        Theme[Polymorphic Theme Provider]
        SearchEngine[Search Engine - Fuse.js]
        DataLayer[Data Layer]
    end

    subgraph Static["Static Assets"]
        ExamData[exam-data.json]
        StateData[states.json]
        Assets[SVG Logo + Images]
    end

    Router --> Pages
    Pages --> Components
    Pages --> SearchEngine
    Pages --> DataLayer
    Components --> Theme
    DataLayer --> ExamData
    DataLayer --> StateData
    SearchEngine --> ExamData
```

### Key Architectural Decisions

1. **Static data over API**: Exam data is bundled as JSON at build time. This eliminates backend complexity, enables offline-capable behavior, and ensures sub-300ms search responses.

2. **Client-side search**: Fuse.js provides fuzzy matching against exam names, categories, and conducting bodies. The full dataset is loaded on app initialization and indexed in memory.

3. **Theme as context**: The polymorphic theme is implemented via a React Context provider that exposes CSS custom properties, enabling runtime theme adaptation without CSS-in-JS overhead.

4. **Component-driven architecture**: Shared components (ExamCard, SearchBar, BreadcrumbNav) are reusable across pages, ensuring visual consistency.

## Components and Interfaces

### Page Components

```typescript
// pages/LandingPage.tsx
interface LandingPageProps {
  featuredExams: Exam[];
}

// pages/ExamDetailPage.tsx
interface ExamDetailPageProps {
  examId: string;
}

// pages/NationalExamsPage.tsx
// pages/StateExamsPage.tsx
// pages/AboutPage.tsx
```

### Core Components

```typescript
// components/SearchBar.tsx
interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  minChars?: number; // default: 2
}

// components/ExamCard.tsx
interface ExamCardProps {
  exam: Exam;
  onClick: (examId: string) => void;
}

// components/SyllabusSection.tsx
interface SyllabusSectionProps {
  syllabus: SyllabusNode[];
}

// components/EligibilitySection.tsx
interface EligibilitySectionProps {
  eligibility: EligibilityCriteria;
}

// components/PassChanceIndicator.tsx
interface PassChanceIndicatorProps {
  passData: PassChanceData;
}

// components/ResourcesSection.tsx
// No props - displays placeholder content

// components/StateFilter.tsx
interface StateFilterProps {
  states: StateInfo[];
  selectedState: string | null;
  onStateSelect: (stateCode: string | null) => void;
}

// components/LevelFilter.tsx
interface LevelFilterProps {
  selectedLevel: 'all' | 'national' | 'state';
  onLevelChange: (level: 'all' | 'national' | 'state') => void;
}

// components/BreadcrumbNav.tsx
interface BreadcrumbNavProps {
  items: BreadcrumbItem[];
}

// components/Header.tsx
interface HeaderProps {
  currentPath: string;
}

// components/Footer.tsx
// No dynamic props

// components/Logo.tsx
interface LogoProps {
  size: 'small' | 'large'; // small: header (32-48px), large: hero (120px+)
}

// components/SkeletonLoader.tsx
interface SkeletonLoaderProps {
  variant: 'card' | 'detail' | 'list';
}
```

### Search Engine Interface

```typescript
// search/SearchEngine.ts
interface SearchEngine {
  initialize(exams: Exam[]): void;
  search(query: string): SearchResult[];
  getSuggestions(query: string, limit?: number): Exam[];
}

interface SearchResult {
  exam: Exam;
  score: number; // 0-1, lower is better match
}
```

### Theme Interface

```typescript
// theme/ThemeProvider.tsx
interface ThemeTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
  };
  spacing: Record<string, string>;
  typography: {
    bodySize: string;    // min 16px
    headingSizes: [string, string, string]; // 3 levels
    fontFamily: string;
  };
  animation: {
    duration: string;    // 150-300ms
    easing: string;
  };
  shadows: Record<string, string>;
}
```

## Data Models

```typescript
// models/Exam.ts
interface Exam {
  id: string;
  name: string;
  slug: string;
  category: string;           // e.g., "Engineering", "Civil Services", "Medical"
  conductingBody: string;     // e.g., "UPSC", "NTA", "SSC"
  level: 'national' | 'state';
  states?: string[];          // state codes for state-level exams
  description: string;
  syllabus: SyllabusNode[];
  eligibility: EligibilityCriteria;
  passChance: PassChanceData;
  featured: boolean;
  lastUpdated: string;        // ISO date
}

// models/Syllabus.ts
interface SyllabusNode {
  id: string;
  title: string;              // subject, topic, or sub-topic name
  children?: SyllabusNode[];  // max 3 levels deep
}

// models/Eligibility.ts
interface EligibilityCriteria {
  minAge: number | null;          // null = "Not applicable"
  maxAge: number | null;
  requiredDegree: string | null;
  maxAttempts: number | null;
  additionalNotes?: string;
}

// models/PassChance.ts
interface PassChanceData {
  available: boolean;
  yearlyStats: YearlyStat[];     // most recent 5 years
  competitionRatio: number | null; // applicants per seat
}

interface YearlyStat {
  year: number;
  passPercentage: number;
  totalApplicants: number;
  totalPassed: number;
}

// models/State.ts
interface StateInfo {
  code: string;               // e.g., "MH", "KA", "TN"
  name: string;               // e.g., "Maharashtra", "Karnataka"
  type: 'state' | 'union_territory';
  examCount: number;
}

// models/BreadcrumbItem.ts
interface BreadcrumbItem {
  label: string;
  path: string;
  isActive: boolean;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Search result limit

*For any* valid search query (2+ non-whitespace characters) and any exam dataset, the search engine SHALL return at most 10 results.

**Validates: Requirements 1.2**

### Property 2: Case-insensitive partial matching

*For any* exam in the dataset and any substring of that exam's name, category, or conducting body (in any case variation), searching for that substring SHALL include that exam in the results.

**Validates: Requirements 1.3**

### Property 3: No-results suggestions are bounded

*For any* search query that matches zero exams in the dataset, the search engine SHALL return between 0 and 5 suggestion results.

**Validates: Requirements 1.4**

### Property 4: Featured exams bounded count

*For any* exam dataset containing at least 12 exams marked as featured, the landing page SHALL display between 6 and 12 featured exams.

**Validates: Requirements 1.5**

### Property 5: Invalid query rejection

*For any* string composed entirely of whitespace characters or containing fewer than 2 non-whitespace characters, the search engine SHALL not execute a search and SHALL return no results.

**Validates: Requirements 1.7**

### Property 6: Eligibility display completeness

*For any* EligibilityCriteria object, the rendered eligibility section SHALL display all four fields (minimum age, maximum age, required degree, max attempts), rendering the text "Not applicable" for any field whose value is null.

**Validates: Requirements 3.2, 3.5**

### Property 7: Pass chance recency

*For any* PassChanceData containing more than 5 yearly statistics, the pass chance indicator SHALL display exactly the 5 most recent years (by year value, descending).

**Validates: Requirements 3.3**

### Property 8: Syllabus depth constraint

*For any* SyllabusNode tree, the rendered syllabus section SHALL not render nodes beyond 3 levels of depth (subject → topic → sub-topic).

**Validates: Requirements 3.4**

### Property 9: Unavailable section placeholder

*For any* exam where a section's data is marked as unavailable (empty syllabus, null pass chance data, or missing eligibility), the exam detail page SHALL display a "Coming soon" placeholder for that section.

**Validates: Requirements 3.7**

### Property 10: Exam classification invariant

*For any* exam in the dataset, it SHALL have its level field set to exactly one of 'national' or 'state', and if 'state', it SHALL have at least one associated state code.

**Validates: Requirements 5.1**

### Property 11: State filter correctness

*For any* state code selection and any exam dataset, the filtered results SHALL contain only exams whose states array includes the selected state code, and the displayed count SHALL equal the number of filtered results.

**Validates: Requirements 5.3, 5.5**

### Property 12: Filter state preservation on level switch

*For any* combination of active search text and applied filters, switching between 'national', 'state', and 'all' level views SHALL preserve the search text and all non-level filters unchanged.

**Validates: Requirements 5.6**

### Property 13: Breadcrumb path correctness

*For any* exam detail page, the breadcrumb navigation SHALL contain a path starting with "Home", followed by the exam's level category ("National Exams" or "State Exams"), and ending with the current exam name, where all non-terminal items are clickable links.

**Validates: Requirements 7.3**

## Error Handling

### Data Loading Errors

| Scenario | Handling |
|----------|----------|
| JSON data fails to load | Display error banner with retry button; cache last successful load in localStorage |
| Malformed exam data | Skip invalid entries, log warning to console, render available exams |
| Missing optional fields | Use fallback values (empty arrays, null, "Not applicable") |

### Search Errors

| Scenario | Handling |
|----------|----------|
| Fuse.js initialization fails | Fall back to simple string includes matching |
| Search throws exception | Catch error, display "Search temporarily unavailable" message, log error |
| Extremely long query (>200 chars) | Truncate to 200 characters before searching |

### Navigation Errors

| Scenario | Handling |
|----------|----------|
| Invalid exam ID in URL | Display 404 page with link back to home and search |
| Invalid state code in filter | Reset to "all" view, show notification |
| Route not found | Display 404 page with navigation options |

### Rendering Errors

| Scenario | Handling |
|----------|----------|
| Component render failure | React Error Boundary catches and displays fallback UI per section |
| Chart data invalid | Display "Data unavailable" message instead of broken chart |
| SVG logo fails to render | Fall back to text-only "Last Attempt" brand name |

## Testing Strategy

### Unit Tests (Vitest)

Unit tests cover specific examples, edge cases, and component rendering:

- **Component rendering**: Verify each component renders correctly with valid props
- **Logo**: SVG contains "Last Attempt" text, renders at correct sizes, links to home
- **Navigation**: Header links present, hamburger menu at mobile breakpoints, breadcrumb structure
- **Resources section**: Placeholder text present, correct positioning
- **Theme tokens**: Color palette has exactly 6 colors, animation duration within range
- **Accessibility**: Focus indicators present, reduced-motion respected

### Property-Based Tests (Vitest + fast-check)

Property-based tests verify universal correctness properties across generated inputs:

- **Library**: fast-check (TypeScript property-based testing library)
- **Configuration**: Minimum 100 iterations per property test
- **Tag format**: `Feature: last-attempt-exam-portal, Property {N}: {title}`

Each of the 13 correctness properties above will be implemented as a single property-based test:

1. Search result limit — generate random queries and datasets
2. Case-insensitive partial matching — generate exams and substrings with case mutations
3. No-results suggestions bounded — generate non-matching queries
4. Featured exams bounded — generate datasets with varying featured counts
5. Invalid query rejection — generate whitespace/short strings
6. Eligibility display completeness — generate EligibilityCriteria with random null patterns
7. Pass chance recency — generate PassChanceData with >5 years
8. Syllabus depth constraint — generate deep SyllabusNode trees
9. Unavailable section placeholder — generate exams with missing sections
10. Exam classification invariant — generate random exam objects
11. State filter correctness — generate datasets and state selections
12. Filter state preservation — generate filter states and level switches
13. Breadcrumb path correctness — generate exam hierarchies

### Integration Tests

- **Performance**: Landing page loads within 2 seconds (Lighthouse CI)
- **Responsive**: No horizontal overflow at 320px, 768px, 1024px, 2560px viewports
- **Accessibility**: axe-core automated checks for WCAG 2.1 AA compliance
- **Navigation flow**: Full user journey from landing → search → exam detail → back

### Visual Regression Tests

- **Polymorphic theme**: Gradient and depth effects render correctly
- **Logo legibility**: SVG renders cleanly at 32px through 200px
- **Skeleton loaders**: Loading states match theme aesthetics
- **Cross-browser**: Chrome, Firefox, Safari rendering consistency
