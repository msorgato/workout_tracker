import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Routine, Session, SessionSet } from '../../lib/types'
import { insertSet, removeSet, updateSet, type SetValues } from './editSets'
import { archive, append, Conflict, type Submission } from './pending'
import { findActiveSession, startSession, endSession, persist } from './sessionsApi'

type State = {
  session: Session | null
  loading: boolean
  error: string
  pending: boolean
  unsafe: boolean
  orphan?: Submission
  finishing: boolean
}
export function createController(uid: string) {
  const storage = archive(uid)
  let state: State = {
    session: null,
    loading: true,
    error: '',
    pending: false,
    unsafe: false,
    finishing: false,
  }
  const listeners = new Set<() => void>()
  function show(patch: Partial<State>) {
    state = { ...state, ...patch }
    listeners.forEach((fn) => fn())
  }
  let busy = false
  let sequence = 0
  let saved: Session | null = null
  const queue: { session: Session; item?: Submission }[] = []
  async function refresh(routine?: Routine | true) {
    if (!uid || busy || queue.length || state.finishing) return
    busy = true
    show({ loading: true, error: '' })
    try {
      saved = routine
        ? await startSession(uid, routine === true ? undefined : routine)
        : await findActiveSession(uid)
      for (const item of storage.read()) {
        sequence = Math.max(sequence, item.sequence)
        try {
          const result = await persist(uid, null, item)
          storage.remove(item)
          if (result.id === saved?.id) saved = result.endedAt === null ? result : null
        } catch (e) {
          if (!(e instanceof Conflict)) throw e
          show({ orphan: item })
          break
        }
      }
      show({ session: saved, loading: false })
    } catch {
      show({ loading: false, session: null, error: 'Verifica della sessione non riuscita.' })
    } finally {
      busy = false
    }
  }
  async function drain() {
    if (busy) return
    busy = true
    show({ pending: true, error: '' })
    try {
      while (queue.length) {
        const { session, item } = queue[0]
        saved = await persist(uid, session, item)
        if (item) storage.remove(item)
        queue.shift()
      }
      show({ session: saved, pending: false, unsafe: false })
    } catch (e) {
      if (e instanceof Conflict) {
        const orphan = queue[0].item
        queue.length = 0
        show({
          session: null,
          pending: false,
          orphan,
          error: 'Sessione cambiata. Ricarica e verifica i dati.',
        })
      } else show({ error: 'Salvataggio non riuscito.' })
    } finally {
      busy = false
    }
  }
  function change(session: Session, item?: Submission) {
    if (state.finishing || state.loading || !state.session) return
    queue.push({ session, item })
    show({ session: item ? session : { ...session, revision: (session.revision ?? 0) + 1 } })
    void drain()
  }
  function exercise(
    i: number,
    fn: (e: Session['exercises'][number]) => Session['exercises'][number],
  ) {
    const s = state.session!
    change({ ...s, exercises: s.exercises.map((e, j) => (i === j ? fn(e) : e)) })
  }
  function retry() {
    if (queue.length) void drain()
    else void refresh()
  }
  return {
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    snapshot: () => state,
    retry,
    reconnect() {
      if (state.error) retry()
    },
    discard() {
      if (state.orphan && storage.remove(state.orphan)) {
        show({ orphan: undefined })
        retry()
      }
    },
    startFree: () => refresh(true),
    startFromRoutine: (r: Routine) => refresh(r),
    async addExercise(e: { id: string; name: string }) {
      const s = state.session!
      change({
        ...s,
        exercises: [
          ...s.exercises,
          {
            exerciseId: e.id,
            exerciseName: e.name,
            order: s.exercises.length,
            sets: [],
            targetRestSeconds: 90,
          },
        ],
      })
    },
    completeSet(index: number, values: SetValues & { restSeconds: number }) {
      const s = state.session!
      if (state.pending || state.finishing || !saved?.exercises[index]) return false
      const item = {
        id: crypto.randomUUID(),
        sessionId: s.id,
        index,
        exerciseId: s.exercises[index].exerciseId,
        set: { ...values, completedAt: Date.now() },
        sequence: ++sequence,
      }
      show({ unsafe: !storage.save(item) })
      change(append(s, item), item)
      return true
    },
    updateSet: (i: number, j: number, v: SetValues) => exercise(i, (e) => updateSet(e, j, v)),
    removeSet: (i: number, j: number) => exercise(i, (e) => removeSet(e, j)),
    restoreSet: (i: number, j: number, v: SessionSet) => exercise(i, (e) => insertSet(e, j, v)),
    updateExerciseRestSeconds: (i: number, targetRestSeconds: number) =>
      exercise(i, (e) => ({ ...e, targetRestSeconds })),
    updateNotes: (notes: string) => change({ ...state.session!, notes }),
    async finishSession() {
      if (!saved || busy || state.pending || state.finishing) return false
      show({ finishing: true })
      try {
        await endSession(uid, saved.id, saved.revision ?? 0)
      } catch {
        show({ error: 'Termine non confermato. Verifica la sessione.', finishing: false })
        return false
      }
      show({ session: null, finishing: false })
      void refresh()
      return true
    },
  }
}

export function useActiveSession(uid: string | undefined) {
  const controller = useMemo(() => createController(uid ?? ''), [uid])
  const state = useSyncExternalStore(controller.subscribe, controller.snapshot)
  useEffect(() => {
    controller.retry()
    window.addEventListener('online', controller.reconnect)
    return () => window.removeEventListener('online', controller.reconnect)
  }, [controller])
  return { ...controller, ...state }
}
