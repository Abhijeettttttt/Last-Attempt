import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 2) {
      navigate(`/?search=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="py-16 sm:py-24 flex flex-col items-center text-center">
      {/* Polymorphic background effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-secondary/5 blur-3xl" />
      </div>

      {/* 404 display */}
      <div className="relative z-10 mb-8">
        <h1 className="text-8xl sm:text-9xl font-bold bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">
          404
        </h1>
        <div className="mt-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-text mb-2">
            Page Not Found
          </h2>
          <p className="text-text/60 max-w-md mx-auto">
            The page you're looking for doesn't exist or may have been moved.
            Let's get you back on track.
          </p>
        </div>
      </div>

      {/* Search bar for quick recovery */}
      <form
        onSubmit={handleSearch}
        className="relative z-10 w-full max-w-md mb-10"
        role="search"
        aria-label="Search exams"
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
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for an exam..."
            className="w-full pl-12 pr-24 py-3 rounded-xl bg-surface border border-text/10 text-text placeholder:text-text/40 shadow-soft focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-base"
            aria-label="Search exams"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            Search
          </button>
        </div>
      </form>

      {/* Navigation options */}
      <div className="relative z-10 w-full max-w-lg">
        <p className="text-sm text-text/50 uppercase tracking-wider font-medium mb-4">
          Quick Links
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NavCard
            to="/"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            }
            label="Home"
          />
          <NavCard
            to="/national"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            }
            label="National Exams"
          />
          <NavCard
            to="/state"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            label="State Exams"
          />
        </div>
      </div>
    </div>
  );
}

interface NavCardProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

function NavCard({ to, icon, label }: NavCardProps) {
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface border border-text/5 shadow-soft hover:shadow-medium hover:border-primary/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
    >
      <span className="text-primary">{icon}</span>
      <span className="text-sm font-medium text-text">{label}</span>
    </Link>
  );
}
