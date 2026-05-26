import type { EligibilityCriteria } from '../models/Exam';

interface EligibilitySectionProps {
  eligibility: EligibilityCriteria | undefined;
}

export function EligibilitySection({ eligibility }: EligibilitySectionProps) {
  if (!eligibility) {
    return (
      <section aria-labelledby="eligibility-heading" className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-slate-200/60 p-6 sm:p-8">
        <h2 id="eligibility-heading" className="text-2xl font-bold text-slate-900 mb-4">
          Eligibility Criteria
        </h2>
        <p className="text-slate-500 italic">Coming soon</p>
      </section>
    );
  }

  const fields = [
    { label: 'Minimum Age', value: eligibility.minAge, suffix: ' years' },
    { label: 'Maximum Age', value: eligibility.maxAge, suffix: ' years' },
    { label: 'Required Degree', value: eligibility.requiredDegree, suffix: '' },
    { label: 'Maximum Attempts', value: eligibility.maxAttempts, suffix: '' },
  ];

  return (
    <section aria-labelledby="eligibility-heading" className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg border border-slate-200/60 p-6 sm:p-8">
      {/* Polymorphic depth effect */}
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-indigo-100/40 blur-2xl pointer-events-none" aria-hidden="true" />

      <h2 id="eligibility-heading" className="text-2xl font-bold text-slate-900 mb-6">
        Eligibility Criteria
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="list" aria-label="Eligibility criteria details">
        {fields.map((field) => (
          <div
            key={field.label}
            className="rounded-xl bg-slate-50/80 border border-slate-200/50 p-4 transition-shadow duration-200 motion-reduce:transition-none hover:shadow-md"
            role="listitem"
          >
            <dt className="text-sm font-medium text-slate-500 mb-1">{field.label}</dt>
            <dd className="text-lg font-semibold text-slate-900">
              {field.value === null
                ? <span className="text-slate-400 italic">Not applicable</span>
                : `${field.value}${field.suffix}`}
            </dd>
          </div>
        ))}
      </div>

      {eligibility.additionalNotes && (
        <div className="mt-6 p-4 rounded-xl bg-amber-50/80 border border-amber-200/50">
          <p className="text-sm text-amber-800">
            <span className="font-medium">Note:</span> {eligibility.additionalNotes}
          </p>
        </div>
      )}
    </section>
  );
}
