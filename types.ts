export enum ExerciseType {
  JUMP_ROPE = 'JUMP_ROPE',
  PUSHUPS = 'PUSHUPS',
  PULLUPS = 'PULLUPS',
  SQUATS = 'SQUATS',
  BODY_WEIGHT = 'BODY_WEIGHT'
}

export interface WorkoutLog {
  id: string;
  date: string; // ISO Date String (YYYY-MM-DD)
  timestamp: number;
  type: ExerciseType;
  // Jump Rope Specifics
  jumps?: number;
  durationMinutes?: number;
  // Calisthenics Specifics (Pushups/Pullups/Squats)
  reps?: number; // Total reps for the session
  sets?: number;
  addedWeight?: number; // In kg or lbs (user preference implied)
  // Body Weight Specifics
  bodyWeight?: number;
  notes?: string;
}

export interface AIInsight {
  analysis: string;
  recommendation: string;
  encouragement: string;
}