import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createNotebookAction } from './notebook-actions'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Mock dependencies
vi.mock('@/auth', () => ({
  auth: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    notebook: {
      create: vi.fn(),
    },
  },
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

describe('notebook-actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fails if user is not logged in', async () => {
    vi.mocked(auth).mockResolvedValue(null)
    const formData = new FormData()
    formData.append('title', 'Test Notebook')
    
    const result = await createNotebookAction(undefined, formData)
    expect(result).toEqual({ error: 'Unauthorized' })
  })

  it('creates a notebook for a normal user', async () => {
    vi.mocked(auth).mockResolvedValue({ user: { id: 'user-1', role: 'USER' } } as unknown as { user: { id: string; role: string } })
    const formData = new FormData()
    formData.append('title', 'Test Notebook')
    formData.append('isPublic', 'on')
    
    await createNotebookAction(undefined, formData)
    
    expect(prisma.notebook.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: 'Test Notebook',
        isPublic: true,
        ownerId: 'user-1',
      })
    })
    expect(revalidatePath).toHaveBeenCalledWith('/dashboard')
    expect(redirect).toHaveBeenCalledWith('/dashboard')
  })
})
