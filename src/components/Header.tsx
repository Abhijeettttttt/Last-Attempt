import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

interface HeaderProps {
  currentPath: string;
}

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'National Exams', path: '/national' },
  { label: 'State Exams', path: '/state' },
  { label: 'About', path: '/about' },
];

export function Header({ currentPath }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-sm shadow-soft w-full max-w-[100vw]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo linking to home */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            aria-label="Go to homepage"
            onClick={closeMenu}
          >
            <Logo size="small" />
            <span className="font-bold text-lg text-text hidden sm:inline">
              Last Attempt
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 motion-reduce:transition-none ${
                  isActive(link.path)
                    ? 'bg-primary/10 text-primary'
                    : 'text-text/70 hover:text-text hover:bg-text/5'
                }`}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Hamburger menu button (mobile) */}
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-text/70 hover:text-text hover:bg-text/5 transition-colors duration-200 motion-reduce:transition-none"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile navigation menu */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          className="md:hidden border-t border-text/10 bg-surface animate-fade-in"
          aria-label="Mobile navigation"
        >
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors duration-200 motion-reduce:transition-none ${
                  isActive(link.path)
                    ? 'bg-primary/10 text-primary'
                    : 'text-text/70 hover:text-text hover:bg-text/5'
                }`}
                aria-current={isActive(link.path) ? 'page' : undefined}
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
