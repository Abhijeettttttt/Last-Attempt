import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="py-12 sm:py-16">
      {/* Hero section */}
      <section className="relative mb-16 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 p-8 sm:p-12">
        {/* Polymorphic depth effects */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-secondary/10 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-bold text-text mb-4">
            About Last Attempt
          </h1>
          <p className="text-lg sm:text-xl text-text/70 leading-relaxed">
            Your centralized platform for discovering competitive and professional exams in India.
          </p>
        </div>
      </section>

      {/* Mission section */}
      <section className="mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-text mb-4">Our Mission</h2>
        <p className="text-text/70 leading-relaxed max-w-3xl">
          We believe every exam aspirant deserves easy access to accurate, up-to-date information
          about the exams that shape their careers. Last Attempt was built to eliminate the
          fragmentation of exam information scattered across dozens of websites, bringing everything
          into one reliable, well-organized platform.
        </p>
      </section>

      {/* What we offer */}
      <section className="mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-text mb-6">What We Offer</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
            title="Exam Discovery"
            description="Search and browse national and state-level exams across all categories — engineering, civil services, medical, and more."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            title="Detailed Syllabi"
            description="Structured syllabus breakdowns organized by subject, topic, and sub-topic to help you plan your preparation."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            title="Eligibility Criteria"
            description="Clear information on age limits, educational qualifications, and attempt limits for every exam."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
            title="Pass Chance Insights"
            description="Historical pass percentages and competition ratios to help you understand your chances realistically."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
              </svg>
            }
            title="State-Level Coverage"
            description="Comprehensive coverage of exams across all 28 Indian states and 8 union territories."
          />
          <FeatureCard
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            }
            title="Study Resources"
            description="Coming soon — curated study materials, preparation tips, and resource links for each exam."
          />
        </div>
      </section>

      {/* Who it's for */}
      <section className="mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-text mb-4">Who Is This For?</h2>
        <p className="text-text/70 leading-relaxed max-w-3xl mb-4">
          Last Attempt is designed for anyone navigating India's competitive exam landscape:
        </p>
        <ul className="space-y-3 max-w-3xl">
          <li className="flex items-start gap-3">
            <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="text-text/70">Students exploring which exams align with their career goals</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="text-text/70">Working professionals looking to switch careers through competitive exams</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="text-text/70">Parents and mentors helping aspirants make informed decisions</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="text-text/70">Anyone who wants a single, reliable source of exam information</span>
          </li>
        </ul>
      </section>

      {/* CTA section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-secondary p-8 sm:p-12 text-white">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Start Exploring</h2>
          <p className="text-white/80 mb-6 max-w-xl">
            Browse our comprehensive database of national and state-level exams to find the right path for your career.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/national"
              className="inline-block px-6 py-3 bg-white text-primary font-medium rounded-lg hover:bg-white/90 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-primary"
            >
              National Exams
            </Link>
            <Link
              to="/state"
              className="inline-block px-6 py-3 bg-white/10 text-white font-medium rounded-lg border border-white/20 hover:bg-white/20 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-primary"
            >
              State Exams
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface border border-text/5 shadow-soft hover:shadow-medium transition-shadow duration-200">
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-text mb-2">{title}</h3>
      <p className="text-sm text-text/60 leading-relaxed">{description}</p>
    </div>
  );
}
