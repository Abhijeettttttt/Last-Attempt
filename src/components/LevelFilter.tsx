export interface LevelFilterProps {
  selectedLevel: 'all' | 'national' | 'state';
  onLevelChange: (level: 'all' | 'national' | 'state') => void;
}

const levels: { value: LevelFilterProps['selectedLevel']; label: string }[] = [
  { value: 'all', label: 'All Exams' },
  { value: 'national', label: 'National' },
  { value: 'state', label: 'State' },
];

export function LevelFilter({ selectedLevel, onLevelChange }: LevelFilterProps) {
  return (
    <div className="flex items-center gap-1 rounded-lg bg-surface p-1 shadow-soft" role="tablist" aria-label="Filter exams by level">
      {levels.map(({ value, label }) => (
        <button
          key={value}
          role="tab"
          aria-selected={selectedLevel === value}
          aria-controls={`${value}-exams-panel`}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 motion-reduce:transition-none
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
            ${
              selectedLevel === value
                ? 'bg-primary text-white shadow-sm'
                : 'text-text/70 hover:text-text hover:bg-text/5'
            }`}
          onClick={() => onLevelChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
