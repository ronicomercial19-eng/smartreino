import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';
import WeeklyTraining from './WeeklyTraining';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/shared', () => ({ PageLayout: ({ children, title }) => <main><h1>{title}</h1>{children}</main> }));
function open() {
  return render(<MemoryRouter initialEntries={['/acompanhamento-semanal?semana=2026-12-14']}>
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <TooltipProvider><WeeklyTraining /></TooltipProvider>
    </QueryClientProvider>
  </MemoryRouter>);
}
const id = '18fabf10-6ab7-4c09-8c5c-7169516043e2';
beforeEach(() => {
  vi.clearAllMocks();
  supabase.auth.getSession = vi.fn().mockResolvedValue({ data: { session: { user: { id: 'professor' } } } });
  vi.mocked(supabase.from).mockImplementation((table: any) => {
    const data = table === 'vw_alunos_canonical' ? [{ id, athlete_id: id, nome: 'Aluno de teste' }]
      : table === 'daily_workouts' ? [{ athlete_id: id, workout_date: '2026-12-14' }]
      : table === 'workout_executions' ? [{ athlete_id: id, workout_date: '2026-12-14', status: 'completed' }]
      : [{ aluno_id: id, data_treino: '2026-12-14' }];
    const chain: any = {};
    ['select', 'eq', 'in', 'gte', 'lte', 'order'].forEach(k => chain[k] = vi.fn(() => chain));
    chain.range = vi.fn().mockResolvedValue({ data, error: null });
    return chain;
  });
});
describe('painel semanal', () => {
  it('consulta apenas alunos vinculados e mostra conclusão deduplicada', async () => {
    open();
    await screen.findByText('Aluno de teste');
    expect(screen.getByLabelText(`Aluno de teste, 2026-12-14: Concluído`)).toBeInTheDocument();
    expect(screen.getByText('1', { selector: 'span.font-mono' })).toBeInTheDocument();
    const rosterQuery = vi.mocked(supabase.from).mock.results[0].value;
    expect(rosterQuery.eq).toHaveBeenCalledWith('professor_id', 'professor');
  });
  it('permite filtrar por nome e por acompanhamento', async () => {
    open();
    await screen.findByText('Aluno de teste');
    fireEvent.change(screen.getByLabelText('Buscar aluno'), { target: { value: 'outro' } });
    expect(screen.getByText('Nenhum aluno encontrado para os filtros selecionados.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Buscar aluno'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /^Precisam de acompanhamento$/ }));
    expect(screen.getByText('Nenhum aluno encontrado para os filtros selecionados.')).toBeInTheDocument();
  });
  it('mostra atraso e ausência de conclusões como alertas independentes', async () => {
    vi.mocked(supabase.from).mockImplementation((table: any) => {
      const data = table === 'vw_alunos_canonical' ? [{ id, athlete_id: id, nome: 'Aluno de teste' }]
        : table === 'daily_workouts' ? [{ athlete_id: id, workout_date: '2026-12-14' }] : [];
      const chain: any = {};
      ['select', 'eq', 'in', 'gte', 'lte', 'order'].forEach(k => chain[k] = vi.fn(() => chain));
      chain.range = vi.fn().mockResolvedValue({ data, error: null });
      return chain;
    });
    open();
    await screen.findByText('Aluno de teste');
    expect(screen.getByText('1 treino atrasado')).toBeInTheDocument();
    expect(screen.getByText('Sem conclusões na semana')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Precisam de acompanhamento$/ }));
    expect(screen.getByText('Aluno de teste')).toBeInTheDocument();
  });
  it('muda a semana e consulta o novo intervalo', async () => {
    open();
    await screen.findByText('Aluno de teste');
    fireEvent.click(screen.getByRole('button', { name: /^Semana anterior$/ }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('07 dez'));
    await waitFor(() => expect(supabase.from).toHaveBeenCalledTimes(8));
    expect(vi.mocked(supabase.from).mock.results[5].value.gte).toHaveBeenCalledWith('workout_date', '2026-12-07');
  });
  it('falha visivelmente em vez de marcar alunos como atrasados por erro de leitura', async () => {
    vi.mocked(supabase.from).mockImplementation(() => {
      const chain: any = {};
      ['select','eq','in','order'].forEach(k => chain[k] = () => chain);
      chain.range = vi.fn().mockResolvedValue({ data: null, error: new Error('Falha de leitura') });
      return chain;
    });
    open();
    await screen.findByRole('alert');
    expect(screen.getByText('Não foi possível carregar o acompanhamento. Nenhum aluno foi marcado como atrasado.')).toBeInTheDocument();
  });
});
