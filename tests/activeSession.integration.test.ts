import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { readFileSync } from 'node:fs'
import { afterAll, describe, expect, it, vi } from 'vitest'

const uid = 'active-test'

const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
  projectId: 'demo-workout-tracker',
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
})

const db = testEnv.authenticatedContext(uid).firestore()

vi.mock('../src/lib/firebase', () => ({ db }))

const api = await import('../src/features/session/sessionsApi')
afterAll(() => testEnv.cleanup())
describe('active workout', () => {
  it('repairs obsolete pointer and resumes legacy workouts in order', async () => {
    expect(await api.findActiveSession(uid)).toBeNull()
    const base = db.collection('users/' + uid + '/sessions')
    await db.doc('users/' + uid + '/state/activeSession').set({ sessionId: 'missing' })
    for (const id of ['b', 'a', 'done'])
      await base
        .doc(id)
        .set({ startedAt: new Date(100), endedAt: id === 'done' ? new Date() : null })
    for (const id of ['a', 'b']) {
      expect((await api.findActiveSession(uid))?.id).toBe(id)
      await expect(api.endSession(uid, id, 1)).rejects.toThrow()
      await api.endSession(uid, id, 0)
      await api.endSession(uid, id, 0)
    }
    expect(await api.findActiveSession(uid)).toBeNull()
  })
  it('shares a single workout', async () => {
    const routine = {
      id: 'r',
      name: 'R',
      createdAt: 0,
      updatedAt: 0,
      exercises: [0, 1].map((order) => ({
        order,
        exerciseId: 'a',
        exerciseName: 'A',
        targetReps: 8,
        targetSets: 3,
        targetRestSeconds: 90,
      })),
    }
    const [a, b] = await Promise.all([
      api.startSession(uid, routine),
      api.startSession(uid, routine),
    ])
    expect(a.id).toBe(b.id)
    expect(a.exercises).toHaveLength(2)
    await expect(db.doc('users/other/state/activeSession').get()).rejects.toThrow()
  })
})

it('persists sets once and protects later edits', async () => {
  const s = (await api.findActiveSession(uid))!
  const item = {
    sessionId: s.id,
    id: 'one',
    sequence: 1,
    index: 1,
    exerciseId: 'a',
    set: { weight: 20, reps: 10, restSeconds: 90, completedAt: 1 },
  }
  const one = await api.persist(uid, null, item)
  expect(await api.persist(uid, null, item)).toEqual(one)
  const two = await api.persist(uid, null, { ...item, id: 'two' })
  expect(two.exercises[1].sets).toHaveLength(2)
  await expect(api.persist(uid, one)).rejects.toThrow()
  const edited = structuredClone(two)
  edited.exercises[1].sets[0].weight = 30
  edited.exercises[1].targetRestSeconds = 120
  edited.exercises.push({ ...edited.exercises[0], order: 2 })
  const updated = await api.persist(uid, edited)
  const removed = updated.exercises[1].sets.pop()!
  const after = await api.persist(uid, updated)
  expect((await api.persist(uid, null, { ...item, id: 'two' })).exercises[1].sets).toHaveLength(1)
  after.exercises[1].sets.push(removed)
  const restored = await api.persist(uid, after)
  await api.endSession(uid, s.id, restored.revision!)
  await expect(api.persist(uid, restored)).rejects.toThrow()
  await expect(api.persist(uid, null, { ...item, id: 'three' })).rejects.toThrow()
})
