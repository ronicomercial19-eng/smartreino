import { addDays, format, startOfWeek } from 'date-fns';

export interface WeeklyStudent { id: string; athlete_id: string | null; nome: string; }
export interface ScheduledWorkout { athlete_id: string; workout_date: string; }
export interface WeeklyExecution extends ScheduledWorkout { status: string; }
export interface WeeklyLog { aluno_id: string; data_treino: string; }
export type DayState = 'completed' | 'overdue' | 'planned' | 'unplanned';

export function weekDates(date: Date): string[] {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'));
}

export function summarizeStudent(student: WeeklyStudent, dates: string[], today: string,
  workouts: ScheduledWorkout[], executions: WeeklyExecution[], logs: WeeklyLog[]) {
  const ids = new Set([student.id, student.athlete_id].filter(Boolean));
  const scheduled = new Set(workouts.filter(w => ids.has(w.athlete_id)).map(w => w.workout_date));
  const completed = new Set(logs.filter(l => ids.has(l.aluno_id)).map(l => l.data_treino));
  executions.filter(e => ids.has(e.athlete_id)).forEach(e => {
    scheduled.add(e.workout_date);
    if (e.status === 'completed') completed.add(e.workout_date);
  });
  const days: DayState[] = dates.map(date => completed.has(date) ? 'completed'
    : scheduled.has(date) ? (date < today ? 'overdue' : 'planned') : 'unplanned');
  const completedCount = days.filter(d => d === 'completed').length;
  return { student, days, completed: completedCount,
    overdue: days.filter(d => d === 'overdue').length,
    hasNoCompletions: completedCount === 0 && dates.some(date => date <= today),
    scheduled: dates.filter(d => scheduled.has(d)).length };
}
