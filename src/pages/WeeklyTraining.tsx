import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { addDays, format, parseISO, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Check, ChevronLeft, ChevronRight, Circle, Clock, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { summarizeStudent, weekDates, WeeklyStudent, ScheduledWorkout, WeeklyExecution, WeeklyLog } from '@/lib/weeklyTraining';

// Read all pages: a large roster must not silently lose completions at the API row limit.
async function allRows<T>(makeQuery: () => any): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await makeQuery().range(offset, offset + 499);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 500) return rows;
  }
}

export default function WeeklyTraining() {
  const [params, setParams] = useSearchParams();
  const candidate = params.get('semana');
  const parsed = candidate && /^\d{4}-\d{2}-\d{2}$/.test(candidate) ? parseISO(candidate) : new Date();
  const dates = weekDates(isValid(parsed) ? parsed : new Date());
  const today = format(new Date(), 'yyyy-MM-dd');
  const search = params.get('busca') ?? '';
  const onlyFollowUp = params.get('filtro') === 'acompanhamento';
  const updateParam = (name: string, value: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value) next.set(name, value); else next.delete(name);
    return next;
  });
  const query = useQuery({
    queryKey: ['weekly-training', dates[0]],
    queryFn: async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session) throw new Error('Entre novamente para consultar seus alunos.');
      const db = supabase as any;
      const roster = await allRows<WeeklyStudent>(() => db.from('vw_alunos_canonical')
        .select('id,athlete_id,nome').eq('professor_id', session.user.id)
        .in('status', ['ativo', 'active']).order('id'));
      const students = Array.from(new Map(roster.map(s => [s.athlete_id ?? s.id, s])).values());
      const ids = Array.from(new Set(students.flatMap(s => [s.id, s.athlete_id]).filter(id =>
        id && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id))));
      const workouts: ScheduledWorkout[] = [], executions: WeeklyExecution[] = [], logs: WeeklyLog[] = [];
      for (let offset = 0; offset < ids.length; offset += 100) {
        const batch = ids.slice(offset, offset + 100);
        const [w, e, l] = await Promise.all([
          allRows<ScheduledWorkout>(() => db.from('daily_workouts').select('athlete_id,workout_date')
            .in('athlete_id', batch).gte('workout_date', dates[0]).lte('workout_date', dates[6]).order('id')),
          allRows<WeeklyExecution>(() => db.from('workout_executions').select('athlete_id,workout_date,status')
            .in('athlete_id', batch).gte('workout_date', dates[0]).lte('workout_date', dates[6]).order('id')),
          allRows<WeeklyLog>(() => db.from('historico_treinos_realizados').select('aluno_id,data_treino')
            .in('aluno_id', batch).gte('data_treino', dates[0]).lte('data_treino', dates[6]).order('id')),
        ]);
        workouts.push(...w); executions.push(...e); logs.push(...l);
      }
      return { students, workouts, executions, logs };
    },
  });
  const summaries = query.data?.students.map(s => summarizeStudent(s, dates, today,
    query.data.workouts, query.data.executions, query.data.logs)) ?? [];
  const visible = summaries.filter(s => (s.student.nome ?? '').toLocaleLowerCase('pt-BR')
    .includes(search.toLocaleLowerCase('pt-BR')) && (!onlyFollowUp || s.overdue > 0 || s.hasNoCompletions))
    .sort((a, b) => b.overdue - a.overdue || Number(b.hasNoCompletions) - Number(a.hasNoCompletions)
      || (a.student.nome ?? '').localeCompare(b.student.nome ?? '', 'pt-BR'));
  const changeWeek = (delta: number) => updateParam('semana', format(addDays(parseISO(dates[0]), delta), 'yyyy-MM-dd'));
  const labels = { completed: 'Concluído', overdue: 'Sem conclusão registrada', planned: 'Previsto', unplanned: 'Sem treino previsto' };
  return <PageLayout title="Acompanhamento semanal" subtitle="Treinos concluídos por aluno e quem precisa da sua atenção.">
    <div className="space-y-6 animate-fade-in">
      <Card className="border-primary/20">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Semana de treinos</p>
            <h2 className="font-display text-xl mt-1">{format(parseISO(dates[0]), 'dd MMM', { locale: ptBR })} — {format(parseISO(dates[6]), 'dd MMM yyyy', { locale: ptBR })}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Semana anterior" onClick={() => changeWeek(-7)}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" onClick={() => updateParam('semana', '')}>Semana atual</Button>
            <Button variant="outline" size="icon" aria-label="Próxima semana" onClick={() => changeWeek(7)}><ChevronRight className="h-4 w-4" /></Button>
            <Button variant="ghost" disabled={query.isFetching} onClick={() => query.refetch()}><RefreshCw className={`mr-2 h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`} />Atualizar</Button>
          </div>
        </CardContent>
      </Card>
      {query.isPending ? <div className="space-y-4" role="status" aria-label="Carregando acompanhamento"><Skeleton className="h-24 w-full" /><Skeleton className="h-64 w-full" /></div>
        : query.isError ? <Card><CardContent className="pt-6 space-y-3" role="alert"><p>Não foi possível carregar o acompanhamento. Nenhum aluno foi marcado como atrasado.</p><p className="text-sm text-muted-foreground">{query.error.message}</p><Button onClick={() => query.refetch()}>Tentar novamente</Button></CardContent></Card>
        : <>
          <Card>
            <CardHeader><CardTitle className="font-display">Treinos por aluno</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center">
                <Input className="max-w-sm" aria-label="Buscar aluno" placeholder="Buscar aluno pelo nome" value={search} onChange={e => updateParam('busca', e.target.value)} />
                <Button variant={onlyFollowUp ? 'default' : 'outline'} aria-pressed={onlyFollowUp} onClick={() => updateParam('filtro', onlyFollowUp ? '' : 'acompanhamento')}>Precisam de acompanhamento</Button>
              </div>
              <p className="text-sm text-muted-foreground">Atraso: treino previsto em dia anterior sem conclusão. Sem conclusões: nenhum treino concluído na semana atual ou passada. Os dois alertas são independentes.</p>
              {!summaries.length ? <p className="py-10 text-center text-muted-foreground">Nenhum aluno ativo vinculado ao seu perfil.</p>
                : !visible.length ? <p className="py-10 text-center text-muted-foreground">Nenhum aluno encontrado para os filtros selecionados.</p>
                : <Table>
                  <TableHeader><TableRow><TableHead>Aluno</TableHead>{dates.map(date => <TableHead key={date} className="text-center min-w-16">{format(parseISO(date), 'EEE', { locale: ptBR })}<span className="block text-xs font-mono">{format(parseISO(date), 'dd/MM')}</span></TableHead>)}<TableHead>Concluídos</TableHead><TableHead>Acompanhamento</TableHead><TableHead><span className="sr-only">Ações</span></TableHead></TableRow></TableHeader>
                  <TableBody>{visible.map(({ student, days, completed, overdue, hasNoCompletions, scheduled }) => <TableRow key={student.athlete_id ?? student.id}>
                    <TableCell className="font-medium min-w-40">{student.nome}</TableCell>
                    {days.map((state, index) => <TableCell key={dates[index]} className="text-center"><Tooltip><TooltipTrigger asChild><span tabIndex={0} aria-label={`${student.nome}, ${dates[index]}: ${labels[state]}`} className={`inline-flex h-8 w-8 rounded-full items-center justify-center ${state === 'completed' ? 'bg-primary/15 text-primary' : state === 'overdue' ? 'bg-destructive/10 text-destructive' : 'text-muted-foreground'}`}>
                      {state === 'completed' ? <Check className="h-4 w-4" /> : state === 'overdue' ? <Clock className="h-4 w-4" /> : state === 'planned' ? <Circle className="h-3 w-3" /> : <span>—</span>}
                    </span></TooltipTrigger><TooltipContent>{labels[state]}</TooltipContent></Tooltip></TableCell>)}
                    <TableCell><span className="font-mono text-lg">{completed}</span><span className="block text-xs text-muted-foreground">{scheduled} dias previstos</span></TableCell>
                    <TableCell><div className="flex flex-col items-start gap-1.5">
                      {overdue > 0 && <Badge variant="outline" className="border-destructive/40 text-destructive">{overdue} {overdue === 1 ? 'treino atrasado' : 'treinos atrasados'}</Badge>}
                      {hasNoCompletions && <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">Sem conclusões na semana</Badge>}
                      {overdue === 0 && !hasNoCompletions && <span className="text-sm text-muted-foreground">{scheduled ? 'Sem atraso' : 'Sem programação'}</span>}
                    </div></TableCell>
                    <TableCell><Button asChild variant="ghost" size="sm"><Link to={`/student-analytics/${student.athlete_id ?? student.id}`}>Ver aluno</Link></Button></TableCell>
                  </TableRow>)}</TableBody>
                </Table>}
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground"><span className="text-primary">✓ Concluído</span><span className="text-destructive">◷ Sem registro em dia anterior</span><span>○ Previsto</span><span>— Sem treino previsto</span></div>
              <p className="text-xs text-muted-foreground">Uma conclusão por aluno/dia, unindo o FitPro e os registros pessoais sem duplicar. Ausência de registro não comprova que o aluno faltou.</p>
            </CardContent>
          </Card>
        </>}
    </div>
  </PageLayout>;
}
