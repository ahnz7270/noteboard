import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import LoginPage from './page'

// Mock react's useActionState
vi.mock('react', async () => {
  const actual = await vi.importActual('react')
  return {
    ...actual,
    useActionState: (action: (...args: unknown[]) => unknown, initialState: unknown) => [initialState, action, false],
  }
})

// Mock actions
vi.mock('@/app/actions', () => ({
  loginAction: vi.fn(),
  registerAction: vi.fn(),
}))

describe('LoginPage', () => {
  it('renders the sign in form by default', () => {
    render(<LoginPage />)
    const headings = screen.getAllByText(/Sign In/i)
    expect(headings.length).toBeGreaterThan(0)
    expect(screen.getByPlaceholderText(/name@blackbird.com/i)).toBeInTheDocument()
  })

  it('switches to register form when clicking the link', () => {
    render(<LoginPage />)
    const switchButton = screen.getByText(/Need a workspace account\? Register/i)
    fireEvent.click(switchButton)
    expect(screen.getAllByText(/Register/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Full Name/i)).toBeInTheDocument()
  })

  it('displays error message when state has error', () => {
    // We need to re-mock useActionState for this specific test
    vi.mock('react', async () => {
      const actual = await vi.importActual('react')
      return {
        ...actual,
        useActionState: (action: (...args: unknown[]) => unknown) => [{ error: 'Invalid credentials' }, action, false],
      }
    })

    render(<LoginPage />)
    expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument()
  })
})
