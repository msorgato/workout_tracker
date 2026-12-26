import { append, Conflict, type Submission } from './pending'
import {
  runTransaction,
  getDocsFromServer,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { Routine, Session, SessionExercise } from '../../lib/types'

function sessionsCollection(uid: string) {
  return collection(db, 'users', uid, 'sessions')
}

function fromDoc(id: string, data: Record<string, unknown>): Session {
  return {
    id,
    appliedSubmissionIds: (data.appliedSubmissionIds ?? []) as string[],
    revision: Number(data.revision ?? 0),
    startedAt: (data.startedAt as Timestamp | undefined)?.toMillis() ?? Date.now(),
    endedAt: (data.endedAt as Timestamp | undefined)?.toMillis() ?? null,
    routineId: data.routineId as string | undefined,
    routineName: data.routineName as string | undefined,
    notes: data.notes as string | undefined,
    exercises: (data.exercises as SessionExercise[] | undefined) ?? [],
  }
}

function pointer(uid: string) {
  return doc(db, 'users', uid, 'state', 'activeSession')
}

export async function findActiveSession(uid: string): Promise<Session | null> {
  const ref = pointer(uid)
  const sessions = sessionsCollection(uid)
  const open = await getDocsFromServer(query(sessions, where('endedAt', '==', null)))
  const candidates = open.docs
    .map((d) => fromDoc(d.id, d.data()))
    .sort((a, b) => b.startedAt - a.startedAt || a.id.localeCompare(b.id))
  return runTransaction(db, async (tx) => {
    const link = await tx.get(ref)
    const id = link.data()?.sessionId
    const ids = new Set([id, ...candidates.map((c) => c.id)])
    for (const key of ids) {
      if (typeof key !== 'string' || !key || key.includes('/')) continue
      const snap = await tx.get(doc(sessions, key))
      if (snap.data()?.endedAt === null) {
        if (key !== id) tx.set(ref, { sessionId: key })
        return fromDoc(key, snap.data()!)
      }
    }
    if (link.exists()) tx.delete(ref)
    return null
  })
}

export async function startSession(uid: string, routine?: Routine) {
  const existing = await findActiveSession(uid)
  if (existing) return existing
  const ref = pointer(uid),
    target = doc(sessionsCollection(uid))
  const exercises =
    routine?.exercises
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((e) => ({ ...e, sets: [] })) ?? []
  const data = {
    endedAt: null,
    exercises: JSON.parse(JSON.stringify(exercises)),
    ...(routine ? { routineId: routine.id, routineName: routine.name } : {}),
  }
  await runTransaction(db, async (tx) => {
    if ((await tx.get(ref)).exists()) return
    tx.set(target, { ...data, startedAt: serverTimestamp() })
    tx.set(ref, { sessionId: target.id })
  })
  const active = await findActiveSession(uid)
  if (!active) throw Error('Sessione non disponibile')
  return active
}

export async function endSession(uid: string, id: string, revision: number) {
  const ref = pointer(uid),
    target = doc(sessionsCollection(uid), id)
  await runTransaction(db, async (tx) => {
    const link = await tx.get(ref),
      snap = await tx.get(target)
    const data = snap.data()
    if (data?.endedAt) return
    if (!data || link.data()?.sessionId !== id || (data.revision ?? 0) !== revision)
      throw Error('Sessione cambiata')
    tx.update(target, { endedAt: serverTimestamp() })
    tx.delete(ref)
  })
}

export async function listCompletedSessions(uid: string): Promise<Session[]> {
  const q = query(sessionsCollection(uid), where('endedAt', '!=', null), orderBy('endedAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((docSnap) => fromDoc(docSnap.id, docSnap.data()))
}

export async function getSession(uid: string, sessionId: string): Promise<Session | null> {
  const snapshot = await getDocs(query(sessionsCollection(uid), where('__name__', '==', sessionId)))
  if (snapshot.empty) return null
  const docSnap = snapshot.docs[0]
  return fromDoc(docSnap.id, docSnap.data())
}

export async function persist(uid: string, session: Session | null, item?: Submission) {
  const ref = doc(sessionsCollection(uid), item?.sessionId ?? session!.id)
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists()) throw new Conflict()
    const current = fromDoc(ref.id, snap.data())
    if (item) {
      const next = append(current, item)
      if (next !== current)
        tx.update(ref, {
          exercises: next.exercises,
          revision: next.revision,
          appliedSubmissionIds: next.appliedSubmissionIds,
        })
      return next
    }
    if (!session || current.endedAt !== null || current.revision !== session.revision)
      throw new Conflict()
    const revision = (current.revision ?? 0) + 1
    tx.update(ref, { revision, exercises: session.exercises, notes: session.notes ?? '' })
    return { ...session, revision }
  })
}
