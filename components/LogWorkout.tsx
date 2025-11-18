import React, { useState } from 'react';
import { ExerciseType, WorkoutLog } from '../types';

interface LogWorkoutProps {
  onSave: (log: WorkoutLog) => void;
  onCancel: () => void;
}

export const LogWorkout: React.FC<LogWorkoutProps> = ({ onSave, onCancel }) => {
  const [type, setType] = useState<ExerciseType>(ExerciseType.JUMP_ROPE);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Jump Rope State
  const [jumps, setJumps] = useState<string>('');
  const [duration, setDuration] = useState<string>('');
  
  // Calisthenics State
  const [reps, setReps] = useState<string>('');
  const [sets, setSets] = useState<string>('');
  const [weight, setWeight] = useState<string>('0'); // Added weight for exercises

  // Body Weight State
  const [bodyWeight, setBodyWeight] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newLog: WorkoutLog = {
      id: crypto.randomUUID(),
      date,
      timestamp: new Date(date).getTime(),
      type,
    };

    if (type === ExerciseType.JUMP_ROPE) {
      newLog.jumps = parseInt(jumps) || 0;
      newLog.durationMinutes = parseInt(duration) || 0;
    } else if (type === ExerciseType.BODY_WEIGHT) {
      newLog.bodyWeight = parseFloat(bodyWeight) || 0;
    } else {
      // Pushups, Pullups, Squats
      newLog.reps = parseInt(reps) || 0;
      newLog.sets = parseInt(sets) || 1;
      newLog.addedWeight = parseFloat(weight) || 0;
    }

    onSave(newLog);
  };

  const getTypeColor = (t: ExerciseType) => {
    switch (t) {
      case ExerciseType.JUMP_ROPE: return 'bg-primary';
      case ExerciseType.PUSHUPS: return 'bg-secondary';
      case ExerciseType.PULLUPS: return 'bg-accent';
      case ExerciseType.SQUATS: return 'bg-yellow-500';
      case ExerciseType.BODY_WEIGHT: return 'bg-purple-500';
      default: return 'bg-slate-600';
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg max-w-md mx-auto border border-slate-700 animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-6">Log Session</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Date Input */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Date</label>
          <input 
            type="date" 
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary outline-none transition"
          />
        </div>

        {/* Exercise Type Selector */}
        <div className="grid grid-cols-3 gap-2">
          {Object.values(ExerciseType).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`p-2 rounded-lg text-[10px] md:text-xs font-bold transition-all duration-200 uppercase ${
                type === t 
                  ? `${getTypeColor(t)} text-white shadow-lg scale-105` 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Dynamic Fields */}
        <div className="space-y-4 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
          
          {type === ExerciseType.JUMP_ROPE && (
            <>
              <div>
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Total Jumps</label>
                <input 
                  type="number" 
                  placeholder="e.g. 1000"
                  required
                  value={jumps}
                  onChange={(e) => setJumps(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Duration (Minutes)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 15"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-primary outline-none"
                />
              </div>
            </>
          )}

          {(type === ExerciseType.PUSHUPS || type === ExerciseType.PULLUPS || type === ExerciseType.SQUATS) && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Total Reps</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 50"
                    required
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-secondary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Total Sets</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 4"
                    value={sets}
                    onChange={(e) => setSets(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-secondary outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Added Weight (lbs/kg)</label>
                <input 
                  type="number" 
                  placeholder="0 if bodyweight"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-secondary outline-none"
                />
              </div>
            </>
          )}

          {type === ExerciseType.BODY_WEIGHT && (
            <div>
              <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Current Body Weight</label>
              <input 
                type="number" 
                step="0.1"
                placeholder="e.g. 185.5"
                required
                value={bodyWeight}
                onChange={(e) => setBodyWeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:border-purple-500 outline-none text-lg font-bold text-center"
              />
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 bg-slate-700 text-slate-300 rounded-lg font-semibold hover:bg-slate-600 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`flex-1 py-3 rounded-lg font-bold text-white shadow-lg transition hover:opacity-90 ${getTypeColor(type)}`}
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};