import { useState, useEffect, useRef, useCallback } from 'react';
import { searchEngine } from '@/search/SearchEngine';
import type { SearchResult } from '@/models/SearchResult';
import type { Exam } from '@/models/Exam';

export interface SearchBarProps {
  onSearch: (query: string) => void;
  onSelect?: (exam: Exam) => void;
  placeholder?: string;
  minChars?: number; // default: 2
  disabled?: boolean;
}

export function SearchBar({
  onSearch,
  onSelect,
  placeholder = 'Search exams by name, category, or conducting body...',
  minChars = 2,
  disabled = false,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<Exam[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const performSearch = useCallback(
    (searchQuery: string) => {
      const trimmed = searchQuery.trim();
      const nonWhitespace = trimmed.replace(/\s/g, '');

      if (nonWhitespace.length < minChars) {
        setResults([]);
        setSuggestions([]);
        setShowDropdown(false);
        return;
      }

      const searchResults = searchEngine.search(searchQuery);
      setResults(searchResults);

      if (searchResults.length === 0) {
        const suggestedExams = searchEngine.getSuggestions(searchQuery, 5);
        setSuggestions(suggestedExams);
      } else {
        setSuggestions([]);
      }

      setShowDropdown(true);
      setActiveIndex(-1);
    },
    [minChars]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      performSearch(value);
    }, 300);
  };

  const handleSelect = (exam: Exam) => {
    setQuery(exam.name);
    setShowDropdown(false);
    setActiveIndex(-1);
    if (onSelect) {
      onSelect(exam);
    } else {
      onSearch(exam.name);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    const totalItems = results.length > 0 ? results.length : suggestions.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0) {
        const exam =
          results.length > 0
            ? results[activeIndex]?.exam
            : suggestions[activeIndex];
        if (exam) {
          handleSelect(exam);
        }
      } else {
        // Submit the current query
        const nonWhitespace = query.replace(/\s/g, '');
        if (nonWhitespace.length >= minChars) {
          onSearch(query);
          setShowDropdown(false);
        }
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-w-[50%] ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      role="combobox"
      aria-expanded={showDropdown}
      aria-haspopup="listbox"
      aria-owns="search-results-listbox"
    >
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            const nonWhitespace = query.replace(/\s/g, '');
            if (nonWhitespace.length >= minChars) {
              performSearch(query);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full pl-12 pr-4 py-3 rounded-xl bg-surface border border-text/10 text-text placeholder:text-text/40 shadow-soft focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 motion-reduce:transition-none text-base ${disabled ? 'cursor-not-allowed' : ''}`}
          aria-label="Search exams"
          aria-autocomplete="list"
          aria-controls="search-results-listbox"
          aria-activedescendant={
            activeIndex >= 0 ? `search-result-${activeIndex}` : undefined
          }
          role="searchbox"
        />
      </div>

      {showDropdown && (
        <ul
          id="search-results-listbox"
          role="listbox"
          aria-label="Search results"
          className="absolute top-full left-0 right-0 mt-2 bg-surface border border-text/10 rounded-xl shadow-lg overflow-hidden z-50 max-h-96 overflow-y-auto"
        >
          {results.length > 0 && (
            <>
              {results.map((result, index) => (
                <li
                  key={result.exam.id}
                  id={`search-result-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`px-4 py-3 cursor-pointer transition-colors duration-150 ${
                    index === activeIndex
                      ? 'bg-primary/10 text-primary'
                      : 'text-text hover:bg-text/5'
                  }`}
                  onClick={() => handleSelect(result.exam)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <div className="font-medium text-sm">{result.exam.name}</div>
                  <div className="text-xs text-text/60 mt-0.5">
                    {result.exam.category} • {result.exam.conductingBody}
                  </div>
                </li>
              ))}
            </>
          )}

          {results.length === 0 && suggestions.length === 0 && (
            <li className="px-4 py-6 text-center" role="option" aria-selected={false}>
              <p className="text-text/60 font-medium">No exams found</p>
              <p className="text-text/40 text-sm mt-1">
                Try a different search term or browse exams by category
              </p>
            </li>
          )}

          {results.length === 0 && suggestions.length > 0 && (
            <>
              <li className="px-4 py-3 border-b border-text/10" role="option" aria-selected={false}>
                <p className="text-text/60 font-medium text-sm">No exams found</p>
                <p className="text-text/40 text-xs mt-0.5">
                  Did you mean one of these?
                </p>
              </li>
              {suggestions.map((exam, index) => (
                <li
                  key={exam.id}
                  id={`search-result-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`px-4 py-3 cursor-pointer transition-colors duration-150 ${
                    index === activeIndex
                      ? 'bg-primary/10 text-primary'
                      : 'text-text hover:bg-text/5'
                  }`}
                  onClick={() => handleSelect(exam)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <div className="font-medium text-sm">{exam.name}</div>
                  <div className="text-xs text-text/60 mt-0.5">
                    {exam.category} • {exam.conductingBody}
                  </div>
                </li>
              ))}
            </>
          )}
        </ul>
      )}
    </div>
  );
}
