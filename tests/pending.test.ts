import { it, expect, vi, beforeEach } from 'vitest'
import { append, archive } from '../src/features/session/pending'
import { createController } from '../src/features/session/useActiveSession'
import * as api from '../src/features/session/sessionsApi'
vi.mock('../src/features/session/sessionsApi', () => ({
  findActiveSession: vi.fn(),
  persist: vi.fn(),
  startSession: vi.fn(),
  endSession: vi.fn(),
}))
const s = {
  id: 'a',
  startedAt: 1,
  endedAt: null,
  exercises: [{ exerciseId: 'x', exerciseName: 'X', order: 0, sets: [] }],
}
const values = { weight: 42, reps: 5, restSeconds: 90 }
const item = {
  sessionId: 'a',
  id: 'one',
  sequence: 1,
  index: 0,
  exerciseId: 'x',
  set: { ...values, completedAt: 1 },
}
beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal(
    'localStorage',
    Object.defineProperties(
      {},
      {
        getItem: { value: (k: string) => localStorage[k] },
        setItem: { value: (k: string, v: string) => (localStorage[k] = v) },
        removeItem: { value: (k: string) => delete localStorage[k] },
      },
    ),
  )
  vi.mocked(api.findActiveSession).mockResolvedValue(s)
})
it('orders and isolates submissions', () => {
  const a = archive('u')
  a.save({ ...item, id: 'two', sequence: 2 })
  a.save(item)
  localStorage[Object.keys(localStorage)[0] + 'broken'] = '{'
  expect(a.read().map((x) => x.id)).toEqual(['one', 'two'])
  expect(archive('v').read()).toEqual([])
  a.remove(item)
  expect(a.read()).toHaveLength(1)
  vi.stubGlobal('localStorage', undefined)
  expect(a.save(item)).toBe(false)
})
it('retries once after reload even if already committed', async () => {
  const a = createController('u')
  await a.snapshot()
  a.retry()
  await vi.waitFor(() => expect(a.snapshot().session).toEqual(s))
  vi.mocked(api.persist).mockRejectedValueOnce(Error())
  a.completeSet(0, values)
  const sent = archive('u').read()[0]
  expect(sent.set).toMatchObject(values)
  await vi.waitFor(() => expect(a.snapshot().error).toBeTruthy())
  const committed = append(s, sent)
  vi.mocked(api.persist).mockResolvedValue(append(committed, sent))
  const b = createController('u')
  b.retry()
  b.retry()
  await vi.waitFor(() => expect(b.snapshot().session).toEqual(committed))
  expect(archive('u').read()).toEqual([])
  expect(committed.exercises[0].sets).toHaveLength(1)
  expect(api.persist).toHaveBeenCalledTimes(2)
})
it('blocks double starts and isolates late results by account', async () => {
  vi.mocked(api.startSession).mockResolvedValue(s)
  const a = createController('u'),
    b = createController('v')
  await Promise.all([a.startFree(), a.startFree()])
  expect(api.startSession).toHaveBeenCalledTimes(1)
  expect(b.snapshot().session).toBeNull()
  vi.mocked(api.endSession).mockRejectedValueOnce(Error())
  expect(await a.finishSession()).toBe(false)
  expect(a.snapshot().session).toEqual(s)
})
