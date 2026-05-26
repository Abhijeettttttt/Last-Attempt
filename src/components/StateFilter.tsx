import { useState } from 'react';
import type { StateInfo } from '../models';

export interface StateFilterProps {
  states: StateInfo[];
  selectedState: string | null;
  onStateSelect: (stateCode: string | null) => void;
}

export function StateFilter({ states, selectedState, onStateSelect }: StateFilterProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStates = states.filter((state) =>
    state.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statesList = filteredStates.filter((s) => s.type === 'state');
  const utList = filteredStates.filter((s) => s.type === 'union_territory');

  return (
    <div className="rounded-xl bg-surface p-4 shadow-soft">
      <h3 className="text-sm font-semibold text-text mb-3">Filter by State / UT</h3>

      {/* Search within states */}
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search states..."
        className="w-full px-3 py-2 mb-3 rounded-lg bg-background border border-text/10 text-sm text-text placeholder:text-text/40
          focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200"
        aria-label="Search states and union territories"
      />

      {/* All option */}
      <button
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors duration-150 motion-reduce:transition-none
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
          ${
            selectedState === null
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-text/70 hover:bg-text/5 hover:text-text'
          }`}
        onClick={() => onStateSelect(null)}
        aria-pressed={selectedState === null}
      >
        All States & UTs
      </button>

      <div className="mt-2 max-h-64 overflow-y-auto space-y-0.5" role="listbox" aria-label="States and union territories">
        {/* States section */}
        {statesList.length > 0 && (
          <>
            <p className="px-3 pt-2 pb-1 text-xs font-semibold text-text/50 uppercase tracking-wider">
              States ({statesList.length})
            </p>
            {statesList.map((state) => (
              <button
                key={state.code}
                role="option"
                aria-selected={selectedState === state.code}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors duration-150 motion-reduce:transition-none
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
                  ${
                    selectedState === state.code
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-text/70 hover:bg-text/5 hover:text-text'
                  }`}
                onClick={() => onStateSelect(state.code)}
              >
                <span className="flex items-center justify-between">
                  <span>{state.name}</span>
                  <span
                    className={`text-xs ${
                      state.examCount === 0 ? 'text-text/30' : 'text-text/50'
                    }`}
                  >
                    {state.examCount} {state.examCount === 1 ? 'exam' : 'exams'}
                  </span>
                </span>
              </button>
            ))}
          </>
        )}

        {/* Union Territories section */}
        {utList.length > 0 && (
          <>
            <p className="px-3 pt-3 pb-1 text-xs font-semibold text-text/50 uppercase tracking-wider">
              Union Territories ({utList.length})
            </p>
            {utList.map((ut) => (
              <button
                key={ut.code}
                role="option"
                aria-selected={selectedState === ut.code}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors duration-150 motion-reduce:transition-none
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
                  ${
                    selectedState === ut.code
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-text/70 hover:bg-text/5 hover:text-text'
                  }`}
                onClick={() => onStateSelect(ut.code)}
              >
                <span className="flex items-center justify-between">
                  <span>{ut.name}</span>
                  <span
                    className={`text-xs ${
                      ut.examCount === 0 ? 'text-text/30' : 'text-text/50'
                    }`}
                  >
                    {ut.examCount} {ut.examCount === 1 ? 'exam' : 'exams'}
                  </span>
                </span>
              </button>
            ))}
          </>
        )}

        {filteredStates.length === 0 && (
          <p className="px-3 py-4 text-sm text-text/50 text-center">
            No states or UTs match your search.
          </p>
        )}
      </div>
    </div>
  );
}
