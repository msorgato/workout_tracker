export interface ExerciseOption {
  id: string
  name: string
  muscleGroup?: string
  isCustom: boolean
}

export interface RoutineExercise {
  exerciseId: string
  exerciseName: string
  targetSets: number
  targetReps: number
  targetRestSeconds: number
  targetWeight?: number
  order: number
}

export interface Routine {
  id: string
  name: string
  exercises: RoutineExercise[]
  createdAt: number
  updatedAt: number
}

export type RoutineInput = Pick<Routine, 'name' | 'exercises'>

export interface SessionSet {
  setNumber: number
  weight: number
  reps: number
  restSeconds: number
  completedAt: number
}

export interface SessionExercise {
  exerciseId: string
  exerciseName: string
  order: number
  sets: SessionSet[]
  targetSets?: number
  targetRestSeconds?: number
  targetWeight?: number
}

export interface Session {
  revision?: number
  appliedSubmissionIds?: string[]
  id: string
  startedAt: number
  endedAt: number | null
  routineId?: string
  routineName?: string
  notes?: string
  exercises: SessionExercise[]
}

export interface CustomExercise {
  id: string
  name: string
  muscleGroup?: string
  createdAt: number
}

export type TipCategory = 'postura' | 'movimento' | 'carico' | 'sicurezza'

export interface PersonalTip {
  id: string
  category: TipCategory
  text: string
}

export interface Tip extends PersonalTip {
  source: 'library' | 'personal'
}
