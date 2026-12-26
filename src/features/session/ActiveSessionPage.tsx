import { SessionStatus } from './SessionStatus'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExerciseAutocomplete } from '../../components/ExerciseAutocomplete'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { inputClass } from '../../components/ui/fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { Stepper } from '../../components/ui/Stepper'
import { parseDecimal } from '../../lib/numberInput'
import type { Session, SessionSet } from '../../lib/types'
import { TipsPanel } from '../exercise-tips/TipsPanel'
import { useExerciseTips } from '../exercise-tips/useExerciseTips'
import { RestTimer } from '../rest-timer/RestTimer'
import { RoutineForm } from '../routines/RoutineForm'
import { createRoutine } from '../routines/routinesApi'
import { summarizeSession } from '../history/sessionSummary'
import { SessionSummaryScreen, type SessionSummaryData } from '../xp/SessionSummaryScreen'
import { XP_EXERCISE_BONUS, XP_PER_SET, sessionXp, totalXp } from '../xp/xp'
import { XpChip } from '../xp/XpChip'
import { XpPop } from '../xp/XpPop'
import { useSession } from './SessionContext'
import type { SetValues } from './editSets'
import { SaveAsRoutineCard } from './SaveAsRoutineCard'
import { listCompletedSessions } from './sessionsApi'
import { SetRow } from './SetRow'
import { getSetProgress, nextSetInputs } from './setProgress'
import { routineDraftFromSession } from './sessionToRoutine'
import { UpdateRoutineCard } from './UpdateRoutineCard'

interface ActiveSessionPageProps {
  uid: string
  onDone: () => void
}

const DEFAULT_REST_SECONDS = 90
const WEIGHT_STEP = 2.5
const REPS_STEP = 1
// Tempo in cui una serie appena eliminata si può ripristinare.
const UNDO_DELETE_MS = 5000
// Spazio riservato in fondo alla pagina per il timer ancorato sopra la tab bar.
const TIMER_DOCK_HEIGHT = '6rem'

export function ActiveSessionPage({ uid, onDone }: ActiveSessionPageProps) {
  const {
    session,
    loading,
    error,
    pending,
    finishing: closing,
    startFree,
    addExercise,
    completeSet,
    updateSet,
    removeSet,
    restoreSet,
    updateExerciseRestSeconds,
    updateNotes,
    finishSession,
    restFor,
    setRestFor,
    clearSetInputs,
    weightInputs,
    setWeightInputs,
    repsInputs,
    setRepsInputs,
    extraUnlocked,
    setExtraUnlocked,
  } = useSession()
  const navigate = useNavigate()
  const exerciseTips = useExerciseTips(uid)
  // Effetti effimeri guidati dall'evento "serie completata" (non da diff dello stato):
  // così non scattano al ricaricamento di una sessione già completata.
  const [pops, setPops] = useState<{ id: number; exerciseIndex: number; amount: number }[]>([])
  const [lastAddedSet, setLastAddedSet] = useState<{ exerciseIndex: number; setNumber: number }>()
  const [poppedBadge, setPoppedBadge] = useState<number>()
  const popIdRef = useRef(0)
  const [finishing, setFinishing] = useState(false)
  const [summary, setSummary] = useState<SessionSummaryData>()
  // Sessione appena conclusa: serve al riepilogo per proporre la routine.
  const [finishedSession, setFinishedSession] = useState<Session>()
  const [creatingRoutine, setCreatingRoutine] = useState(false)
  // Serie in modifica (una sola alla volta) e ultima serie eliminata, ripristinabile per qualche secondo.
  const [editing, setEditing] = useState<{ exerciseIndex: number; setIndex: number } | null>(null)
  const [undo, setUndo] = useState<{
    exerciseIndex: number
    setIndex: number
    set: SessionSet
  } | null>(null)
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(undoTimerRef.current), [])

  const timerVisible = restFor !== null
  useEffect(() => {
    if (!timerVisible) return
    document.documentElement.style.setProperty('--dock-h', TIMER_DOCK_HEIGHT)
    return () => {
      document.documentElement.style.setProperty('--dock-h', '0px')
    }
  }, [timerVisible])

  if (summary) {
    if (creatingRoutine && finishedSession) {
      return (
        <RoutineForm
          uid={uid}
          title="Nuova routine"
          initialValues={{ name: '', exercises: routineDraftFromSession(finishedSession) }}
          onSave={async (input) => {
            await createRoutine(uid, input)
            navigate('/routines')
          }}
          onCancel={() => setCreatingRoutine(false)}
        />
      )
    }

    let actions = null
    if (finishedSession?.routineId) {
      actions = <UpdateRoutineCard uid={uid} session={finishedSession} />
    } else if (finishedSession && routineDraftFromSession(finishedSession).length > 0) {
      actions = <SaveAsRoutineCard onSave={() => setCreatingRoutine(true)} />
    }

    return <SessionSummaryScreen summary={summary} onClose={onDone} actions={actions} />
  }

  if (!session && (loading || error))
    return (
      <>
        <PageHeader title="Sessione" />
        <SessionStatus />
      </>
    )
  if (!session) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title="Sessione" />
        <SessionStatus />
        <EmptyState
          icon="dumbbell"
          message="Nessuna sessione attiva. Parti da una routine o allenati liberamente."
        >
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Button variant="primary" size="lg" icon="flame" fullWidth onClick={() => startFree()}>
              Avvia sessione libera
            </Button>
            <Button icon="list" fullWidth onClick={() => navigate('/routines')}>
              Scegli una routine
            </Button>
          </div>
        </EmptyState>
      </div>
    )
  }

  function handleCompleteSet(
    exerciseIndex: number,
    restSeconds: number,
    weightValue: string,
    repsValue: string,
  ) {
    const weight = parseDecimal(weightValue)
    const reps = parseDecimal(repsValue)
    const exercise = session!.exercises[exerciseIndex]
    const completesExercise =
      typeof exercise.targetSets === 'number' && exercise.sets.length + 1 === exercise.targetSets
    if (!completeSet(exerciseIndex, { weight, reps, restSeconds })) return
    clearSetInputs(exerciseIndex)
    setRestFor({ exerciseIndex, seconds: restSeconds, deadline: Date.now() + restSeconds * 1000 })

    const newPops = [{ id: ++popIdRef.current, exerciseIndex, amount: XP_PER_SET }]
    if (completesExercise) {
      newPops.push({ id: ++popIdRef.current, exerciseIndex, amount: XP_EXERCISE_BONUS })
      setPoppedBadge(exerciseIndex)
      setTimeout(() => setPoppedBadge(undefined), 1000)
    }
    setPops((current) => [...current, ...newPops])
    setLastAddedSet({ exerciseIndex, setNumber: exercise.sets.length + 1 })
    setTimeout(() => setLastAddedSet(undefined), 1000)
  }

  async function handleSaveSet(exerciseIndex: number, setIndex: number, values: SetValues) {
    const setNumber = session!.exercises[exerciseIndex].sets[setIndex].setNumber
    setEditing(null)
    await updateSet(exerciseIndex, setIndex, values)
    setLastAddedSet({ exerciseIndex, setNumber })
    setTimeout(() => setLastAddedSet(undefined), 1000)
  }

  async function handleDeleteSet(exerciseIndex: number, setIndex: number) {
    const exercise = session!.exercises[exerciseIndex]
    const removed = exercise.sets[setIndex]
    if (!removed) return
    const wasLast = setIndex === exercise.sets.length - 1
    setEditing(null)
    // Senza la serie che l'aveva avviato, il recupero di quell'esercizio non ha più senso.
    if (wasLast && restFor?.exerciseIndex === exerciseIndex) setRestFor(null)
    clearTimeout(undoTimerRef.current)
    setUndo({ exerciseIndex, setIndex, set: removed })
    undoTimerRef.current = setTimeout(() => setUndo(null), UNDO_DELETE_MS)
    await removeSet(exerciseIndex, setIndex)
  }

  async function handleUndoDelete() {
    if (!undo) return
    const { exerciseIndex, setIndex, set } = undo
    clearTimeout(undoTimerRef.current)
    setUndo(null)
    await restoreSet(exerciseIndex, setIndex, set)
  }

  function removePop(id: number) {
    setPops((current) => current.filter((pop) => pop.id !== id))
  }

  async function handleFinish() {
    if (finishing) return
    setFinishing(true)
    const snapshot = session!
    // Lo storico si legge PRIMA di concludere: la sessione attiva non è ancora inclusa.
    // Se la lettura fallisce la sessione si conclude comunque, senza livello nel riepilogo.
    let before: number | null = null
    try {
      before = totalXp(await listCompletedSessions(uid))
    } catch {
      before = null
    }
    try {
      if (!(await finishSession())) {
        setFinishing(false)
        return
      }
    } catch (error) {
      setFinishing(false)
      throw error
    }
    setRestFor(null)
    setFinishedSession(snapshot)
    const xpGained = sessionXp(snapshot, { concluded: true })
    const stats = summarizeSession(snapshot)
    setSummary({
      xpGained,
      setCount: stats.setCount,
      volumeKg: stats.volumeKg,
      before,
      after: before === null ? null : before + xpGained,
    })
  }

  const restExercise = restFor ? session.exercises[restFor.exerciseIndex] : undefined

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={session.routineName ?? 'Sessione libera'}
        toolbar={
          <>
            <XpChip xp={sessionXp(session, { concluded: false })} />
            <Button
              variant="secondary"
              onClick={handleFinish}
              disabled={finishing || pending || closing || !!error}
            >
              Termina
            </Button>
          </>
        }
      />
      <SessionStatus />
      <fieldset disabled={closing || finishing} className="flex min-w-0 flex-col gap-4">
        {' '}
        <ul className="flex flex-col gap-3">
          {session.exercises.map((exercise, index) => {
            const { weightValue, repsValue } = nextSetInputs(
              exercise,
              weightInputs[index],
              repsInputs[index],
            )
            const restSeconds = exercise.targetRestSeconds ?? DEFAULT_REST_SECONDS
            const isResting = restFor?.exerciseIndex === index
            const progress = getSetProgress(exercise, extraUnlocked[index] ?? false)

            return (
              <li key={`${exercise.exerciseId}-${index}`}>
                <Card glow={isResting} className="relative flex flex-col gap-4">
                  <div className="pointer-events-none absolute right-4 top-14 z-10 flex flex-col items-end gap-1">
                    {pops
                      .filter((pop) => pop.exerciseIndex === index)
                      .map((pop) => (
                        <XpPop key={pop.id} amount={pop.amount} onDone={() => removePop(pop.id)} />
                      ))}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="min-w-0 font-display text-2xl font-bold uppercase tracking-wide text-text">
                      {exercise.exerciseName}
                    </h2>
                    {progress.target !== undefined && (
                      <span
                        className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                          progress.isComplete
                            ? 'bg-accent text-accent-contrast'
                            : 'bg-surface text-text-muted'
                        } ${poppedBadge === index ? 'animate-badge-pop' : ''}`}
                      >
                        {progress.isComplete && <Icon name="check" size={14} />}
                        {progress.isComplete ? 'Completato ' : 'Serie '}
                        {progress.done}/{progress.target}
                        {progress.extraCount > 0 && ' · extra'}
                      </span>
                    )}
                  </div>

                  <TipsPanel
                    exerciseId={exercise.exerciseId}
                    exerciseName={exercise.exerciseName}
                    personalTips={exerciseTips.tipsByExercise.get(exercise.exerciseId) ?? []}
                    error={exerciseTips.error}
                    onAdd={exerciseTips.addTip}
                    onUpdate={exerciseTips.updateTip}
                    onDelete={exerciseTips.deleteTip}
                  />

                  {exercise.sets.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <ul className="flex flex-col gap-1">
                        {exercise.sets.map((set, setIndex) => (
                          <SetRow
                            key={set.setNumber}
                            set={set}
                            isLast={setIndex === exercise.sets.length - 1}
                            isExtra={
                              progress.target !== undefined && set.setNumber > progress.target
                            }
                            flash={
                              lastAddedSet?.exerciseIndex === index &&
                              lastAddedSet.setNumber === set.setNumber
                            }
                            editing={
                              editing?.exerciseIndex === index && editing.setIndex === setIndex
                            }
                            onStartEdit={() => setEditing({ exerciseIndex: index, setIndex })}
                            onSave={(values) => handleSaveSet(index, setIndex, values)}
                            onCancel={() => setEditing(null)}
                            onDelete={() => handleDeleteSet(index, setIndex)}
                          />
                        ))}
                      </ul>
                      <p className="text-xs text-text-muted">Tocca una serie per modificarla.</p>
                    </div>
                  )}

                  {undo?.exerciseIndex === index && (
                    <div
                      role="status"
                      className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-1 text-sm text-text-muted"
                    >
                      <span>Serie {undo.set.setNumber} eliminata</span>
                      <Button onClick={handleUndoDelete}>Annulla</Button>
                    </div>
                  )}

                  {!progress.canLogSet ? (
                    <Button
                      icon="plus"
                      fullWidth
                      onClick={() => setExtraUnlocked((current) => ({ ...current, [index]: true }))}
                    >
                      Aggiungi serie extra
                    </Button>
                  ) : (
                    <>
                      <div className="flex flex-col gap-3">
                        <Stepper
                          label="Peso"
                          unit="kg"
                          decimal
                          step={WEIGHT_STEP}
                          value={weightValue}
                          onChange={(value) =>
                            setWeightInputs((current) => ({ ...current, [index]: value }))
                          }
                        />
                        <Stepper
                          label="Reps"
                          step={REPS_STEP}
                          value={repsValue}
                          onChange={(value) =>
                            setRepsInputs((current) => ({ ...current, [index]: value }))
                          }
                        />
                      </div>

                      <label className="flex items-center justify-between gap-3 text-xs font-medium uppercase tracking-wider text-text-muted">
                        Recupero (s)
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={restSeconds}
                          onChange={(event) =>
                            updateExerciseRestSeconds(index, Number(event.target.value))
                          }
                          className={`${inputClass} w-24 text-center`}
                        />
                      </label>

                      <Button
                        variant="primary"
                        size="lg"
                        icon="check"
                        fullWidth
                        disabled={pending || !!error}
                        onClick={() =>
                          handleCompleteSet(index, restSeconds, weightValue, repsValue)
                        }
                      >
                        Serie {progress.nextSetNumber} completata
                      </Button>
                    </>
                  )}
                </Card>
              </li>
            )
          })}
        </ul>
        <div>
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-text-muted">
            Aggiungi esercizio
          </span>
          <ExerciseAutocomplete uid={uid} onSelect={addExercise} />
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-text-muted">
            Note
          </span>
          <textarea
            value={session.notes ?? ''}
            onChange={(event) => updateNotes(event.target.value)}
            className={`${inputClass} py-2`}
            rows={2}
          />
        </label>
      </fieldset>{' '}
      {restFor && (
        <div className="fixed inset-x-0 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+0.5rem)] z-20 mx-auto max-w-md px-4">
          <RestTimer
            key={restExercise?.sets.length}
            targetSeconds={restFor.seconds}
            deadline={restFor.deadline}
            exerciseName={restExercise?.exerciseName}
            onFinish={() => setRestFor(null)}
          />
        </div>
      )}
    </div>
  )
}
