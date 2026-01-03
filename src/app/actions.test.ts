import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerAction, loginAction, approveUserAction } from './actions'
import { prisma } from '@/lib/prisma'
import { signIn } from '@/auth'

vi.mock('next-auth', () => ({
  AuthError: class {
    type: string
    constructor(type: string) {
      this.type = type
    }
  },
}))

// Mock dependencies
vi.mock('@/auth', () => ({
  signIn: vi.fn(),
  auth: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}))

vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed-password'),
  },
}))

describe('Auth Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('registerAction', () => {
    it('fails if validation fails', async () => {
      const formData = new FormData()
      const result = await registerAction(undefined, formData)
      expect(result).toEqual({ error: 'Invalid fields' })
    })

    it('requires super admin email for the first account', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null)
      vi.mocked(prisma.user.count).mockResolvedValue(0)

      const formData = new FormData()
      formData.append('name', 'John')
      formData.append('email', 'john@example.com')
      formData.append('password', 'password123')

      const result = await registerAction(undefined, formData)
      expect(result).toEqual({ error: 'First account must be the super admin email.' })
    })

    it('fails if user already exists', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: '1' } as { id: string })
      const formData = new FormData()
      formData.append('name', 'John')
      formData.append('email', 'john@example.com')
      formData.append('password', 'password123')
      
      const result = await registerAction(undefined, formData)
      expect(result).toEqual({ error: 'Email already exists' })
    })

    it('creates the super admin as ADMIN and approved', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null)
      vi.mocked(prisma.user.count).mockResolvedValue(0)
      
      const formData = new FormData()
      formData.append('name', 'John')
      formData.append('email', 'avestanabizadeh@gmail.com')
      formData.append('password', 'password123')
      
      const result = await registerAction(undefined, formData)
      
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          role: 'ADMIN',
          approved: true,
        })
      })
      expect(result).toEqual({ success: true })
    })
  })

  describe('loginAction', () => {
    it('calls signIn and returns success', async () => {
      const formData = new FormData()
      formData.append('email', 'avestanabizadeh@gmail.com')
      formData.append('password', 'password123')
      const result = await loginAction(undefined, formData)
      
      expect(signIn).toHaveBeenCalledWith('credentials', { email: 'avestanabizadeh@gmail.com', password: 'password123', redirectTo: '/dashboard' })
      expect(result).toEqual({ success: true })
    })

    it('handles AuthError', async () => {
      const MockAuthError = (await import('next-auth')).AuthError
      const error = new MockAuthError('CredentialsSignin')
      vi.mocked(signIn).mockRejectedValue(error)
      
      const formData = new FormData()
      formData.append('email', 'avestanabizadeh@gmail.com')
      formData.append('password', 'password123')
      const result = await loginAction(undefined, formData)
      
      expect(result).toEqual({ error: 'Invalid credentials.' })
    })
  })

  describe('approveUserAction', () => {
    it('rejects when not admin', async () => {
      const { auth } = await import('@/auth')
      vi.mocked(auth).mockResolvedValue({ user: { id: 'u1', role: 'USER' } } as unknown as { user: { id: string; role: string } })

      const result = await approveUserAction('target')
      expect(result).toEqual({ error: 'Unauthorized' })
    })

    it('approves when admin', async () => {
      const { auth } = await import('@/auth')
      vi.mocked(auth).mockResolvedValue({ user: { id: 'a1', role: 'ADMIN' } } as unknown as { user: { id: string; role: string } })

      vi.mocked(prisma.user.update).mockResolvedValue({ id: 'target' } as unknown as { id: string })

      const result = await approveUserAction('target')
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'target' },
        data: { approved: true },
      })
      expect(result).toEqual({ success: true })
    })
  })
})
