import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Logo } from './Logo';

describe('Logo', () => {
  it('renders an SVG element with role="img" for small size', () => {
    render(<Logo size="small" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    expect(svg).toBeInTheDocument();
    expect(svg.tagName.toLowerCase()).toBe('svg');
  });

  it('renders an SVG element with role="img" for large size', () => {
    render(<Logo size="large" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    expect(svg).toBeInTheDocument();
    expect(svg.tagName.toLowerCase()).toBe('svg');
  });

  it('contains "Last Attempt" text in the SVG', () => {
    render(<Logo size="small" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    const textElement = svg.querySelector('text');
    expect(textElement).not.toBeNull();
    expect(textElement?.textContent).toBe('Last Attempt');
  });

  it('renders at small size with header-appropriate dimensions (32-48px height)', () => {
    render(<Logo size="small" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    // Small logo: 140x40px - height is 40px (within 32-48px range)
    expect(svg).toHaveStyle({ width: '140px', height: '40px' });
  });

  it('renders at large size with hero-appropriate dimensions (120px+ width)', () => {
    render(<Logo size="large" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    // Large logo: 280x80px - width is 280px (above 120px minimum)
    expect(svg).toHaveStyle({ width: '280px', height: '80px' });
  });

  it('includes a title element for accessibility', () => {
    render(<Logo size="small" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    const title = svg.querySelector('title');
    expect(title).not.toBeNull();
    expect(title?.textContent).toBe('Last Attempt');
  });

  it('includes graphic mark elements (circles for target)', () => {
    render(<Logo size="large" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    const circles = svg.querySelectorAll('circle');
    // Should have 3 circles: outer ring, inner ring, center dot
    expect(circles.length).toBe(3);
  });

  it('renders inline SVG with xmlns attribute (no external network requests)', () => {
    render(<Logo size="small" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    expect(svg.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
  });

  it('uses gradient definitions for brand colors', () => {
    render(<Logo size="large" />);
    const svg = screen.getByRole('img', { name: /last attempt/i });
    const defs = svg.querySelector('defs');
    expect(defs).not.toBeNull();
    const gradients = defs?.querySelectorAll('linearGradient');
    expect(gradients?.length).toBeGreaterThanOrEqual(1);
  });

  it('has a wrapper span with aria-label for the logo', () => {
    render(<Logo size="small" />);
    const wrapper = screen.getByLabelText('Last Attempt logo');
    expect(wrapper).toBeInTheDocument();
    expect(wrapper.tagName.toLowerCase()).toBe('span');
  });
});
