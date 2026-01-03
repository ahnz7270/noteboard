import { describe, expect, it, vi } from 'vitest'

describe('prisma', () => {
  it('imports without constructor validation errors', async () => {
    vi.resetModules()
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/blackbird_board'

    const mod = await import('@/lib/prisma')
    expect(mod.prisma).toBeDefined()
  })
})

