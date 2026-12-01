import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, BookOpen, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/lib/curriculum/admin-store';
import { useWorkspace } from '@/lib/curriculum/workspace-store';
import { readingPosition } from '@/lib/curriculum/task-engine';
import { BookCover } from './library';

export function GroupRoadmap({ groupId: supplied }: { groupId?: string }) {
  const { books, groups, batches } = useAdminStore(); const { tasks, groupId, activeBooks, startBook, role } = useWorkspace();
  const id = supplied ?? groupId; const group = groups.find(g => g.id === id); const batch = batches.find(b => b.id === group?.batchId);
  const activeId = activeBooks[id] ?? books[0]?.id; const activeIndex = books.findIndex(b => b.id === activeId);
  const active = books[activeIndex]; const position = readingPosition(tasks, id, activeId ?? '', group?.size ?? 10, active?.pageCount ?? 0);
  const next = books[activeIndex + 1];
  if (!group) return <p>Group not found.</p>;
  return <section><div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><p className="mb-2 text-xs text-muted-foreground">{batch?.name} · {group.name}</p><h1 className="text-3xl font-semibold">Reading roadmap</h1></div><span className="text-xs text-muted-foreground">{books.length} books · {group.size} pages / reading</span></div>
    <div className="mb-8 grid grid-cols-3 gap-3 border-y border-border py-5">{[{ label: 'Completed', value: books.filter(b => readingPosition(tasks, id, b.id, group.size, b.pageCount).cursor >= b.pageCount).length }, { label: 'Current page', value: position.cursor }, { label: 'Next step', value: position.range ? position.step : 'Complete' }].map(m => <div key={m.label}><p className="text-xs text-muted-foreground">{m.label}</p><p className="mt-2 text-2xl font-semibold">{m.value}</p></div>)}</div>
    <ol className="ml-3 border-l border-border">{books.map((book, index) => {
      const p = readingPosition(tasks, id, book.id, group.size, book.pageCount); const done = p.cursor >= book.pageCount; const current = book.id === activeId;
      return <li key={book.id} className="relative pb-9 pl-7 sm:pl-9"><span className={`absolute -left-3 top-1 flex size-6 items-center justify-center rounded-full border border-border ${done ? 'bg-accent text-success-foreground' : current ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground'}`}>{done ? <Check className="size-3"/> : current ? <BookOpen className="size-3"/> : <Circle className="size-2"/>}</span><div className="flex items-start gap-4"><BookCover book={book} small/><div className="min-w-0 flex-1"><p className="mb-1 text-xs text-muted-foreground">SLOT {String(book.slot).padStart(2, '0')} · {done ? 'Completed' : current ? 'Currently reading' : index === activeIndex + 1 ? 'Up next' : 'Not started'}</p><h2 className="text-lg font-semibold">{book.title}</h2><p className="mt-1 text-xs text-muted-foreground">{book.author}</p><div className="mt-4 flex flex-wrap justify-between gap-2 text-xs"><span>{p.cursor} / {book.pageCount} pages</span><span className="text-muted-foreground">{Math.ceil((book.pageCount - p.cursor) / group.size)} readings remaining</span></div><progress className="reading-progress mt-2 w-full" value={p.cursor} max={book.pageCount}/>{current && p.range && <div className="mt-3 text-xs text-muted-foreground">Next: Step {p.step} · EN pages {p.range.start}–{p.range.end}</div>}{current && role === 'pace_admin' && p.range && <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/pace-workspace/compose">Prepare next task<ArrowRight/></Link></Button>}</div></div></li>;
    })}</ol>
    {position.range === null && next && role === 'pace_admin' && <div className="border-t border-border py-5"><h2 className="text-lg font-semibold">Ready for {next.title}</h2><Button className="mt-4" onClick={() => startBook(id, next.id)}>Start next book<ArrowRight/></Button></div>}
  </section>;
}