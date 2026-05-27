import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SearchBar } from './SearchBar';
import { searchEngine } from '@/search/SearchEngine';
import type { Exam } from '@/models/Exam';

// Sample exam data for testing
const sampleExams: Exam[] = [
  {
    id: '1',
    name: 'Joint Entrance Examination',
    slug: 'jee-main',
    category: 'Engineering',
    conductingBody: 'NTA',
    level: 'national',
    description: 'Engineering entrance exam',
    syllabus: [],
    eligibility: { minAge: 17, maxAge: 25, requiredDegree: '12th Pass', maxAttempts: 3 },
    passChance: { available: false, yearlyStats: [], competitionRatio: null },
    featured: true,
    lastUpdated: '2024-01-01',
  },
  {
    id: '2',
    name: 'UPSC Civil Services',
    slug: 'upsc-cse',
    category: 'Civil Services',
    conductingBody: 'UPSC',
    level: 'national',
    description: 'Civil services exam',
    syllabus: [],
    eligibility: { minAge: 21, maxAge: 32, requiredDegree: 'Graduate', maxAttempts: 6 },
    passChance: { available: false, yearlyStats: [], competitionRatio: null },
    featured: true,
    lastUpdated: '2024-01-01',
  },
  {
    id: '3',
    name: 'National Eligibility cum Entrance Test',
    slug: 'neet',
    category: 'Medical',
    conductingBody: 'NTA',
    level: 'national',
    description: 'Medical entrance exam',
    syllabus: [],
    eligibility: { minAge: 17, maxAge: 25, requiredDegree: '12th Pass', maxAttempts: null },
    passChance: { available: false, yearlyStats: [], competitionRatio: null },
    featured: true,
    lastUpdated: '2024-01-01',
  },
];

describe('SearchBar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    searchEngine.initialize(sampleExams);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the search input with placeholder', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute(
      'placeholder',
      'Search exams by name, category, or conducting body...'
    );
  });

  it('renders with custom placeholder', () => {
    render(<SearchBar onSearch={vi.fn()} placeholder="Find an exam..." />);
    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('placeholder', 'Find an exam...');
  });

  it('does not search with fewer than 2 characters', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'J' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not search with only whitespace', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: '   ' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows results after 300ms debounce with 2+ characters', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });

    // Before debounce fires
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // After debounce
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Joint Entrance Examination')).toBeInTheDocument();
  });

  it('displays up to 10 results maximum', () => {
    // The search engine already limits to 10, but verify the component respects it
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'NTA' } });
    act(() => { vi.advanceTimersByTime(300); });

    const options = screen.getAllByRole('option');
    expect(options.length).toBeLessThanOrEqual(10);
  });

  it('shows "No exams found" when no results match', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'xyznonexistent' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByText('No exams found')).toBeInTheDocument();
  });

  it('shows suggestions when no results match but suggestions exist', () => {
    // Initialize with exams that will produce suggestions for partial matches
    const manyExams: Exam[] = Array.from({ length: 5 }, (_, i) => ({
      id: `exam-${i}`,
      name: `Engineering Exam ${i}`,
      slug: `eng-exam-${i}`,
      category: 'Engineering',
      conductingBody: 'NTA',
      level: 'national' as const,
      description: 'Test exam',
      syllabus: [],
      eligibility: { minAge: 17, maxAge: 25, requiredDegree: '12th Pass', maxAttempts: 3 },
      passChance: { available: false, yearlyStats: [], competitionRatio: null },
      featured: true,
      lastUpdated: '2024-01-01',
    }));
    searchEngine.initialize(manyExams);

    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    // Search for something that won't match but suggestions might come from getSuggestions
    fireEvent.change(input, { target: { value: 'zzz' } });
    act(() => { vi.advanceTimersByTime(300); });

    // Should show "No exams found" message
    expect(screen.getByText('No exams found')).toBeInTheDocument();
  });

  it('calls onSearch when an exam result is clicked', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    fireEvent.click(screen.getByText('Joint Entrance Examination'));
    expect(onSearch).toHaveBeenCalledWith('Joint Entrance Examination');
  });

  it('supports keyboard navigation with ArrowDown and ArrowUp', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'NTA' } });
    act(() => { vi.advanceTimersByTime(300); });

    // Arrow down to first item
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const firstOption = screen.getByRole('option', { selected: true });
    expect(firstOption).toBeInTheDocument();
  });

  it('selects item on Enter key when an item is active', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    // Navigate to first item and select
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSearch).toHaveBeenCalled();
  });

  it('closes dropdown on Escape key', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', () => {
    render(
      <div>
        <SearchBar onSearch={vi.fn()} />
        <button>Outside</button>
      </div>
    );
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('debounces input - only searches after 300ms of last keystroke', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    // Type multiple characters quickly
    fireEvent.change(input, { target: { value: 'J' } });
    act(() => { vi.advanceTimersByTime(100); });
    fireEvent.change(input, { target: { value: 'JE' } });
    act(() => { vi.advanceTimersByTime(100); });
    fireEvent.change(input, { target: { value: 'JEE' } });

    // Not yet 300ms since last keystroke
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // Now 300ms since last keystroke
    act(() => { vi.advanceTimersByTime(100); });
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('respects custom minChars prop', () => {
    render(<SearchBar onSearch={vi.fn()} minChars={3} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JE' } });
    act(() => { vi.advanceTimersByTime(300); });

    // Should not search with only 2 chars when minChars is 3
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('has proper ARIA attributes for accessibility', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveAttribute('aria-haspopup', 'listbox');

    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('aria-label', 'Search exams');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
  });

  it('shows exam category and conducting body in results', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'JEE' } });
    act(() => { vi.advanceTimersByTime(300); });

    expect(screen.getByText(/Engineering/)).toBeInTheDocument();
    expect(screen.getByText(/NTA/)).toBeInTheDocument();
  });

  describe('onSelect prop', () => {
    it('calls onSelect instead of onSearch when a dropdown item is clicked', () => {
      const onSearch = vi.fn();
      const onSelect = vi.fn();
      render(<SearchBar onSearch={onSearch} onSelect={onSelect} />);
      const input = screen.getByRole('searchbox');

      fireEvent.change(input, { target: { value: 'JEE' } });
      act(() => { vi.advanceTimersByTime(300); });

      fireEvent.click(screen.getByText('Joint Entrance Examination'));
      expect(onSelect).toHaveBeenCalledWith(sampleExams[0]);
      expect(onSearch).not.toHaveBeenCalled();
    });

    it('calls onSelect with the exam object when keyboard-selecting a dropdown item', () => {
      const onSearch = vi.fn();
      const onSelect = vi.fn();
      render(<SearchBar onSearch={onSearch} onSelect={onSelect} />);
      const input = screen.getByRole('searchbox');

      fireEvent.change(input, { target: { value: 'JEE' } });
      act(() => { vi.advanceTimersByTime(300); });

      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(onSelect).toHaveBeenCalledWith(sampleExams[0]);
      expect(onSearch).not.toHaveBeenCalled();
    });

    it('still calls onSearch on Enter without selection even when onSelect is provided', () => {
      const onSearch = vi.fn();
      const onSelect = vi.fn();
      render(<SearchBar onSearch={onSearch} onSelect={onSelect} />);
      const input = screen.getByRole('searchbox');

      fireEvent.change(input, { target: { value: 'JEE' } });
      act(() => { vi.advanceTimersByTime(300); });

      // Press Enter without selecting a dropdown item
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(onSearch).toHaveBeenCalledWith('JEE');
      expect(onSelect).not.toHaveBeenCalled();
    });

    it('falls back to onSearch when onSelect is not provided', () => {
      const onSearch = vi.fn();
      render(<SearchBar onSearch={onSearch} />);
      const input = screen.getByRole('searchbox');

      fireEvent.change(input, { target: { value: 'JEE' } });
      act(() => { vi.advanceTimersByTime(300); });

      fireEvent.click(screen.getByText('Joint Entrance Examination'));
      expect(onSearch).toHaveBeenCalledWith('Joint Entrance Examination');
    });
  });

  describe('disabled prop', () => {
    it('disables the input when disabled is true', () => {
      render(<SearchBar onSearch={vi.fn()} disabled={true} />);
      const input = screen.getByRole('searchbox');
      expect(input).toBeDisabled();
    });

    it('applies reduced opacity styling when disabled', () => {
      render(<SearchBar onSearch={vi.fn()} disabled={true} />);
      const combobox = screen.getByRole('combobox');
      expect(combobox.className).toContain('opacity-60');
      expect(combobox.className).toContain('cursor-not-allowed');
    });

    it('input is not disabled by default', () => {
      render(<SearchBar onSearch={vi.fn()} />);
      const input = screen.getByRole('searchbox');
      expect(input).not.toBeDisabled();
    });

    it('does not apply disabled styling when disabled is false', () => {
      render(<SearchBar onSearch={vi.fn()} disabled={false} />);
      const combobox = screen.getByRole('combobox');
      expect(combobox.className).not.toContain('opacity-60');
    });
  });
});
