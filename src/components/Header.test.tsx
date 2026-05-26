import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { Header } from './Header';

function renderHeader(currentPath = '/') {
  return render(
    <MemoryRouter>
      <Header currentPath={currentPath} />
    </MemoryRouter>
  );
}

describe('Header', () => {
  it('renders the logo linking to home', () => {
    renderHeader();
    const homeLink = screen.getByLabelText('Go to homepage');
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');
  });

  it('renders all navigation links', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'National Exams' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'State Exams' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
  });

  it('highlights the active navigation link for home', () => {
    renderHeader('/');
    const homeLinks = screen.getAllByRole('link', { name: 'Home' });
    // Desktop nav link
    const desktopHomeLink = homeLinks.find(
      (link) => link.getAttribute('aria-current') === 'page'
    );
    expect(desktopHomeLink).toBeInTheDocument();
  });

  it('highlights the active navigation link for national exams', () => {
    renderHeader('/national');
    const links = screen.getAllByRole('link', { name: 'National Exams' });
    const activeLink = links.find(
      (link) => link.getAttribute('aria-current') === 'page'
    );
    expect(activeLink).toBeInTheDocument();
  });

  it('has a fixed position header', () => {
    renderHeader();
    const header = screen.getByRole('banner');
    expect(header.className).toContain('fixed');
  });

  it('renders hamburger menu button for mobile', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('Open navigation menu');
    expect(menuButton).toBeInTheDocument();
  });

  it('toggles mobile menu on hamburger click', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('Open navigation menu');

    // Menu should not be visible initially
    expect(screen.queryByLabelText('Mobile navigation')).not.toBeInTheDocument();

    // Open menu
    fireEvent.click(menuButton);
    expect(screen.getByLabelText('Mobile navigation')).toBeInTheDocument();

    // Close menu
    const closeButton = screen.getByLabelText('Close navigation menu');
    fireEvent.click(closeButton);
    expect(screen.queryByLabelText('Mobile navigation')).not.toBeInTheDocument();
  });

  it('closes mobile menu when a navigation link is clicked', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('Open navigation menu');

    // Open menu
    fireEvent.click(menuButton);
    expect(screen.getByLabelText('Mobile navigation')).toBeInTheDocument();

    // Click a link in the mobile menu
    const mobileNav = screen.getByLabelText('Mobile navigation');
    const aboutLink = mobileNav.querySelector('a[href="/about"]');
    expect(aboutLink).toBeInTheDocument();
    fireEvent.click(aboutLink!);

    // Menu should close
    expect(screen.queryByLabelText('Mobile navigation')).not.toBeInTheDocument();
  });

  it('does not mark non-active links as current page', () => {
    renderHeader('/');
    const nationalLinks = screen.getAllByRole('link', { name: 'National Exams' });
    nationalLinks.forEach((link) => {
      expect(link).not.toHaveAttribute('aria-current', 'page');
    });
  });
});
