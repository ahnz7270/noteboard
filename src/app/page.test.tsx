import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Home from '@/app/page'

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />)
    const headings = screen.getAllByText(/NoteBoard/i)
    expect(headings.length).toBeGreaterThan(0)
  })

  it('contains the login link', () => {
    render(<Home />)
    const loginLink = screen.getAllByRole('link', { name: /Login/i })
    expect(loginLink.length).toBeGreaterThan(0)
  })
})
