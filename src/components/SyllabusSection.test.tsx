import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { SyllabusSection } from './SyllabusSection';
import type { SyllabusNode } from '@/models/Exam';

describe('SyllabusSection', () => {
  it('renders "Coming soon" when syllabus is empty', () => {
    render(<SyllabusSection syllabus={[]} />);
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.getByText('Syllabus')).toBeInTheDocument();
  });

  it('renders "Coming soon" when syllabus is undefined-like (empty array)', () => {
    render(<SyllabusSection syllabus={[]} />);
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
  });

  it('renders a single subject node', () => {
    const syllabus: SyllabusNode[] = [
      { id: '1', title: 'Mathematics' },
    ];
    render(<SyllabusSection syllabus={syllabus} />);
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
  });

  it('renders hierarchical syllabus with 3 levels', () => {
    const syllabus: SyllabusNode[] = [
      {
        id: '1',
        title: 'Mathematics',
        children: [
          {
            id: '1.1',
            title: 'Algebra',
            children: [
              { id: '1.1.1', title: 'Linear Equations' },
              { id: '1.1.2', title: 'Quadratic Equations' },
            ],
          },
          {
            id: '1.2',
            title: 'Geometry',
          },
        ],
      },
    ];
    render(<SyllabusSection syllabus={syllabus} />);

    // Subject level is visible
    expect(screen.getByText('Mathematics')).toBeInTheDocument();

    // Level 0 is expanded by default, so topics should be visible
    expect(screen.getByText('Algebra')).toBeInTheDocument();
    expect(screen.getByText('Geometry')).toBeInTheDocument();

    // Level 1 is collapsed by default, so sub-topics should not be visible
    expect(screen.queryByText('Linear Equations')).not.toBeInTheDocument();
  });

  it('expands and collapses nodes on click', () => {
    const syllabus: SyllabusNode[] = [
      {
        id: '1',
        title: 'Science',
        children: [
          {
            id: '1.1',
            title: 'Physics',
            children: [
              { id: '1.1.1', title: 'Mechanics' },
            ],
          },
        ],
      },
    ];
    render(<SyllabusSection syllabus={syllabus} />);

    // Physics should be visible (level 0 expanded by default)
    expect(screen.getByText('Physics')).toBeInTheDocument();

    // Mechanics should not be visible (level 1 collapsed by default)
    expect(screen.queryByText('Mechanics')).not.toBeInTheDocument();

    // Expand Physics
    const expandButton = screen.getByLabelText('Expand Physics');
    fireEvent.click(expandButton);
    expect(screen.getByText('Mechanics')).toBeInTheDocument();

    // Collapse Physics
    const collapseButton = screen.getByLabelText('Collapse Physics');
    fireEvent.click(collapseButton);
    expect(screen.queryByText('Mechanics')).not.toBeInTheDocument();
  });

  it('does not render beyond 3 levels of depth', () => {
    const syllabus: SyllabusNode[] = [
      {
        id: '1',
        title: 'Level 0',
        children: [
          {
            id: '1.1',
            title: 'Level 1',
            children: [
              {
                id: '1.1.1',
                title: 'Level 2',
                children: [
                  { id: '1.1.1.1', title: 'Level 3 - Should Not Render' },
                ],
              },
            ],
          },
        ],
      },
    ];
    render(<SyllabusSection syllabus={syllabus} />);

    // Expand level 1
    const expandButton = screen.getByLabelText('Expand Level 1');
    fireEvent.click(expandButton);

    // Level 2 should be visible
    expect(screen.getByText('Level 2')).toBeInTheDocument();

    // Level 3 should NOT be rendered (max 3 levels: 0, 1, 2)
    expect(screen.queryByText('Level 3 - Should Not Render')).not.toBeInTheDocument();
  });

  it('renders the section heading as h2', () => {
    render(<SyllabusSection syllabus={[]} />);
    const heading = screen.getByRole('heading', { level: 2, name: 'Syllabus' });
    expect(heading).toBeInTheDocument();
  });

  it('renders multiple subjects at root level', () => {
    const syllabus: SyllabusNode[] = [
      { id: '1', title: 'Mathematics' },
      { id: '2', title: 'Science' },
      { id: '3', title: 'English' },
    ];
    render(<SyllabusSection syllabus={syllabus} />);
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('Science')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
  });
});
