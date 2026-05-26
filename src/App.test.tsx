import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import App from './App'

function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>
  )
}

describe('App', () => {
  it('renders the header with Last Attempt branding', () => {
    renderApp()
    expect(screen.getByLabelText('Go to homepage')).toBeInTheDocument()
  })

  it('renders the landing page at root route', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { name: 'Featured Exams' })).toBeInTheDocument()
  })

  it('renders the national exams page', () => {
    renderApp('/national')
    expect(screen.getByRole('heading', { name: 'National Exams' })).toBeInTheDocument()
  })

  it('renders the state exams page', () => {
    renderApp('/state')
    expect(screen.getByRole('heading', { name: 'State Exams' })).toBeInTheDocument()
  })

  it('renders the about page', () => {
    renderApp('/about')
    expect(screen.getByRole('heading', { name: 'About Last Attempt' })).toBeInTheDocument()
  })

  it('renders the exam detail page', () => {
    renderApp('/exam/upsc-cse')
    // ExamDetailPage shows a skeleton loader while loading data
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument()
  })

  it('renders the 404 page for unknown routes', () => {
    renderApp('/unknown-route')
    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('renders the footer', () => {
    renderApp()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })
})
