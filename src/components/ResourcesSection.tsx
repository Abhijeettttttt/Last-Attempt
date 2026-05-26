export function ResourcesSection() {
  return (
    <section className="space-y-4" aria-labelledby="resources-heading">
      <h2
        id="resources-heading"
        className="text-heading-sm font-heading font-semibold text-text"
      >
        Resources
      </h2>
      <div className="rounded-lg border border-text/10 bg-surface p-6 shadow-soft">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <svg
            className="w-12 h-12 text-text/30 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
            />
          </svg>
          <p className="text-body text-text/60">
            Study resources and preparation materials are coming soon.
          </p>
        </div>
      </div>
    </section>
  );
}
