import { WorkoutLog } from '../types';

const STORAGE_KEY = 'jump_pump_logs_v1';

export const getLogs = (): WorkoutLog[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to parse logs", e);
    return [];
  }
};

export const saveLog = (log: WorkoutLog): WorkoutLog[] => {
  const current = getLogs();
  const updated = [log, ...current]; // Newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteLog = (id: string): WorkoutLog[] => {
  const current = getLogs();
  const updated = current.filter(l => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

// Backup & Restore functionality
export const getLogsJSON = (): string => {
  return localStorage.getItem(STORAGE_KEY) || '[]';
};

export const importLogsJSON = (json: string): WorkoutLog[] | null => {
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) {
      // Basic structural validation
      const isValid = parsed.every(item => 
        typeof item === 'object' && 
        item !== null && 
        'id' in item && 
        'date' in item && 
        'type' in item
      );

      if (isValid) {
        localStorage.setItem(STORAGE_KEY, json);
        return parsed;
      }
    }
    return null;
  } catch (e) {
    console.error("Import failed", e);
    return null;
  }
};