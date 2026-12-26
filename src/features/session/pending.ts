import type { Session, SessionSet } from '../../lib/types'
export type Submission = {
  id: string
  sessionId: string
  index: number
  exerciseId: string
  set: Omit<SessionSet, 'setNumber'>
  sequence: number
}
export function archive(uid: string) {
  const prefix = JSON.stringify(['workout-v1', import.meta.env.VITE_FIREBASE_PROJECT_ID, uid]) + ':'
  const key = (item: Submission) => prefix + JSON.stringify([item.sessionId, item.id])
  return {
    save(item: Submission) {
      try {
        localStorage.setItem(key(item), JSON.stringify(item))
        return true
      } catch {
        return false
      }
    },
    remove(item: Submission) {
      try {
        localStorage.removeItem(key(item))
      } catch {
        return false
      }
      return true
    },
    read() {
      const items: Submission[] = []
      try {
        for (const k of Object.keys(localStorage)) {
          if (!k.startsWith(prefix)) continue
          try {
            const item: Submission = JSON.parse(localStorage.getItem(k)!)
            if (
              key(item) === k &&
              typeof item.id === 'string' &&
              typeof item.sessionId === 'string' &&
              item.sessionId &&
              !item.sessionId.includes('/') &&
              typeof item.exerciseId === 'string' &&
              Number.isInteger(item.index) &&
              item.index >= 0 &&
              [
                item.sequence,
                item.set.weight,
                item.set.reps,
                item.set.restSeconds,
                item.set.completedAt,
              ].every(Number.isFinite)
            )
              items.push(item)
          } catch {
            continue
          }
        }
      } catch {
        return []
      }
      return items.sort((a, b) => a.sequence - b.sequence)
    },
  }
}
export class Conflict extends Error {}
export function append(session: Session, item: Submission): Session {
  if (session.appliedSubmissionIds?.includes(item.id)) return session
  if (
    session.id !== item.sessionId ||
    session.endedAt !== null ||
    session.exercises[item.index]?.exerciseId !== item.exerciseId
  )
    throw new Conflict()
  return {
    ...session,
    appliedSubmissionIds: [...(session.appliedSubmissionIds ?? []), item.id],
    revision: (session.revision ?? 0) + 1,
    exercises: session.exercises.map((e, i) =>
      i === item.index
        ? { ...e, sets: [...e.sets, { ...item.set, setNumber: e.sets.length + 1 }] }
        : e,
    ),
  }
}
