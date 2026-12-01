import { useState } from 'react';
import { BookOpen, ChevronDown, Search, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAdminStore } from '@/lib/curriculum/admin-store';
import { useWorkspace } from '@/lib/curriculum/workspace-store';
import { TelegramPreview } from './telegram-preview';

export function BankReadiness({ bookId, pages }: { bookId: string; pages: number }) {
  const { bank } = useWorkspace();
  return <div className="mt-4 grid grid-cols-4 gap-2 border-t border-border pt-3">{[5, 10, 20, 40].map(pace => {
    const count = bank.filter(t => t.bookId === bookId && t.pace === pace).length;
    return <div key={pace} className="text-xs"><span className="font-medium">{pace}pg</span><span className="mt-1 block text-muted-foreground">{count}/{Math.ceil(pages / pace)}</span></div>;
  })}</div>;
}

export function BankViewer({ bookId }: { bookId?: string }) {
  const { bank } = useWorkspace(); const { books, groups, batches } = useAdminStore();
  const [pace, setPace] = useState('10'); const [query, setQuery] = useState(''); const [book, setBook] = useState('all');
  const [source, setSource] = useState('all'); const [expanded, setExpanded] = useState<string | null>(null);
  const entries = bank.filter(t => (!bookId || t.bookId === bookId) && (book === 'all' || t.bookId === book) && t.pace === Number(pace) && (source === 'all' || groups.find(g => g.id === t.sourceGroupId)?.batchId === source) && (`${t.title} ${t.step} ${t.start} ${t.end}`).toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.step - b.step);
  return <section>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Shared task bank</h2><p className="mt-1 text-xs text-muted-foreground">{entries.length} reusable tasks · {pace} pages per reading</p></div><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><CheckCheck className="size-4"/>Read-only</span></div>
    <div className="mb-4 grid grid-cols-4 gap-1 border-b border-border">{[5, 10, 20, 40].map(p => <Button key={p} variant="ghost" className={`rounded-none border-b-2 ${pace === String(p) ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground'}`} onClick={() => { setPace(String(p)); setExpanded(null); }}>{p}-page</Button>)}</div>
    <div className="mb-5 flex flex-wrap gap-2"><div className="relative min-w-44 flex-1"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground"/><Input aria-label="Search bank" placeholder="Search step or topic…" className="pl-9" value={query} onChange={e => setQuery(e.target.value)}/></div>{!bookId && <Select value={book} onValueChange={setBook}><SelectTrigger aria-label="Bank book" className="w-full sm:w-44"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All books</SelectItem>{books.map(b => <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>)}</SelectContent></Select>}<Select value={source} onValueChange={setSource}><SelectTrigger aria-label="Source batch" className="w-full sm:w-40"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All source batches</SelectItem>{batches.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent></Select></div>
    <div className="divide-y divide-border border-y border-border">{entries.map(entry => {
      const sourceGroup = groups.find(g => g.id === entry.sourceGroupId); const open = expanded === entry.id;
      return <article key={entry.id}><Button variant="ghost" className="h-auto w-full justify-between gap-3 rounded-none px-0 py-5 text-left whitespace-normal" aria-expanded={open} onClick={() => setExpanded(open ? null : entry.id)}><span className="flex min-w-0 items-start gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container text-xs">{String(entry.step).padStart(2, '0')}</span><span><span className="block font-semibold">{entry.title}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">Step {entry.step} · EN {entry.start}–{entry.end}{entry.amStart !== null ? ` · AM ${entry.amStart}–${entry.amEnd}` : ''}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{batches.find(b => b.id === sourceGroup?.batchId)?.name ?? 'Archived batch'} · {sourceGroup?.name ?? 'Original group'} · v1</span></span></span><ChevronDown className={`size-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}/></Button>{open && <div className="pb-5"><TelegramPreview content={entry} bookTitle={books.find(b => b.id === entry.bookId)?.title ?? 'Book'} step={entry.step}/></div>}</article>;
    })}</div>
    {!entries.length && <div className="py-14 text-center"><BookOpen className="mx-auto mb-3 size-6 text-muted-foreground"/><p className="text-sm font-medium">No bank tasks found</p><p className="mt-2 text-xs text-muted-foreground">{query ? 'Try a different step or topic.' : 'Pace admins contribute tasks when they publish a new reading.'}</p></div>}
  </section>;
}