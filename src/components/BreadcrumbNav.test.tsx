import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { BreadcrumbNav } from './BreadcrumbNav';
import type { BreadcrumbItem } from '@/models/BreadcrumbItem';

function renderWithRouter(items: BreadcrumbItem[]) {
  return render(
    <MemoryRouter>
      <BreadcrumbNav items={items} />
    </MemoryRouter>
  );
}

describe('BreadcrumbNav', () => {
  it('renders nothing when items array is empty', () => {
    const { container } = renderWithRouter([]);
    expect(container.querySelector('nav')).toBeNull();
  });

  it('renders breadcrumb navigation with aria-label', () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', path: '/', isActive: false },
      { label: 'UPSC CSE', path: '/exam/upsc-cse', isActive: true },
    ];
    renderWithRouter(items);
    expect(screen.getByLabelText('Breadcrumb')).toBeInTheDocument();
  });

  it('renders non-active items as clickable links', () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', path: '/', isActive: false },
      { label: 'National Exams', path: '/national', isActive: false },
      { label: 'UPSC CSE', path: '/exam/upsc-cse', isActive: true },
    ];
    renderWithRouter(items);

    const homeLink = screen.getByRole('link', { name: 'Home' });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');

    const nationalLink = screen.getByRole('link', { name: 'National Exams' });
    expect(nationalLink).toBeInTheDocument();
    expect(nationalLink).toHaveAttribute('href', '/national');
  });

  it('renders the active item as non-clickable text with aria-current', () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', path: '/', isActive: false },
      { label: 'UPSC CSE', path: '/exam/upsc-cse', isActive: true },
    ];
    renderWithRouter(items);

    const activeItem = screen.getByText('UPSC CSE');
    expect(activeItem).toBeInTheDocument();
    expect(activeItem).toHaveAttribute('aria-current', 'page');
    expect(activeItem.tagName).not.toBe('A');
  });

  it('renders separator between items', () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', path: '/', isActive: false },
      { label: 'State Exams', path: '/state', isActive: false },
      { label: 'MPSC', path: '/exam/mpsc', isActive: true },
    ];
    renderWithRouter(items);

    const separators = screen.getAllByText('/');
    expect(separators.length).toBe(2);
    separators.forEach((sep) => {
      expect(sep).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('renders a full breadcrumb path for an exam detail page', () => {
    const items: BreadcrumbItem[] = [
      { label: 'Home', path: '/', isActive: false },
      { label: 'National Exams', path: '/national', isActive: false },
      { label: 'JEE Main', path: '/exam/jee-main', isActive: true },
    ];
    renderWithRouter(items);

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'National Exams' })).toBeInTheDocument();
    expect(screen.getByText('JEE Main')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'JEE Main' })).toBeNull();
  });
});
