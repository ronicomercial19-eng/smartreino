import { describe, expect, it } from 'vitest';
import { summarizeStudent, weekDates } from './weeklyTraining';
const student = { id: 'legacy', athlete_id: 'athlete', nome: 'Aluno' };
const dates = weekDates(new Date(2026, 11, 15));
const summarize = (workouts = [], executions = [], logs = []) =>
  summarizeStudent(student, dates, '2026-12-15', workouts, executions, logs);
describe('acompanhamento semanal por aluno', () => {
  it('usa semana de segunda a domingo', () => {
    expect(dates).toEqual(['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20']);
  });
  it('conta conclusão FitPro e registro pessoal do mesmo dia apenas uma vez', () => {
    expect(summarize([], [{ athlete_id: 'athlete', workout_date: dates[0], status: 'completed' }],
      [{ aluno_id: 'legacy', data_treino: dates[0] }]).completed).toBe(1);
  });
  it('destaca apenas dias anteriores previstos sem conclusão, nunca hoje ou futuro', () => {
    const result = summarize(dates.slice(0,3).map(workout_date => ({ athlete_id: 'athlete', workout_date })));
    expect(result.days.slice(0,3)).toEqual(['overdue','planned','planned']);
    expect(result.overdue).toBe(1);
  });
  it('sinaliza atraso e ausência de conclusões separadamente', () => {
    const result = summarize([{ athlete_id: 'athlete', workout_date: dates[0] }]);
    expect(result.overdue).toBe(1);
    expect(result.hasNoCompletions).toBe(true);
    expect(summarize([], [], [{ aluno_id: 'athlete', data_treino: dates[0] }]).hasNoCompletions).toBe(false);
  });
  it('não cria alerta de ausência de conclusões em semana futura', () => {
    const future = weekDates(new Date(2026, 11, 28));
    expect(summarizeStudent(student, future, '2026-12-15', [], [], []).hasNoCompletions).toBe(false);
  });
  it('não confunde dados de outro aluno ou de outra semana', () => {
    expect(summarize([], [{ athlete_id: 'outro', workout_date: dates[0], status: 'completed' }],
      [{ aluno_id: 'athlete', data_treino: '2026-12-07' }]).completed).toBe(0);
  });
  it('não considera envio, abandono ou ausência de planejamento como conclusão', () => {
    expect(summarize([], [{ athlete_id: 'athlete', workout_date: dates[0], status: 'abandoned' }]).completed).toBe(0);
    expect(summarize().overdue).toBe(0);
  });
  it('aceita registro pessoal mesmo sem treino programado', () => {
    expect(summarize([], [], [{ aluno_id: 'athlete', data_treino: dates[0] }]).days[0]).toBe('completed');
  });
});
