import { useState } from 'react';
import { CheckCircle2, Eye, FileText, Save, Send, Library, Pencil, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAdminStore } from '@/lib/curriculum/admin-store';
import { DEMO_TODAY, useWorkspace, type ReadingContent, type TaskStatus } from '@/lib/curriculum/workspace-store';
import { readingPosition } from '@/lib/curriculum/task-engine';
import { bankKey, canPublish } from '@/lib/curriculum/workspace-rules';
import { TelegramPreview } from './telegram-preview';

export function TaskComposer() {
  const { groupId, activeBooks } = useWorkspace(); const { books } = useAdminStore();
  return <ComposerForm key={`${groupId}:${activeBooks[groupId] ?? books[0]?.id}`} />;
}
function ComposerForm() {
  const { books, groups, batches } = useAdminStore();
  const { groupId, bank, tasks, saveTask, role, activeBooks } = useWorkspace();
  const group = groups.find(g => g.id === groupId); const book = books.find(b => b.id === (activeBooks[groupId] ?? books[0]?.id));
  const [date, setDate] = useState(DEMO_TODAY); const [preview, setPreview] = useState(false); const [local, setLocal] = useState(false); const [feedback, setFeedback] = useState(''); const [error, setError] = useState('');
  const position = readingPosition(tasks, groupId, book?.id ?? '', group?.size ?? 10, book?.pageCount ?? 0);
  const existing = tasks.find(t => t.groupId === groupId && t.bookId === book?.id && t.date === date);
  const entry = bank.find(t => t.id === bankKey(book?.id ?? '', group?.size ?? 10, existing?.step ?? position.step));
  const [content, setContent] = useState<ReadingContent>(() => {
    const saved = tasks.find(t => t.groupId === groupId && t.bookId === book?.id && t.date === DEMO_TODAY);
    return saved?.content ?? entry ?? { title: '', html: '', start: position.range?.start ?? 1, end: position.range?.end ?? 1, amStart: null, amEnd: null, image: '' };
  });
  const locked = Boolean(entry && !local); const published = existing?.status === 'published'; const shown = published && existing ? existing.content : content;
  const canAct = canPublish(role) && !published;
  const source = batches.find(b => b.id === groups.find(g => g.id === entry?.sourceGroupId)?.batchId)?.name ?? 'an earlier batch';
  if (!group || !book) return <p>No reading group or book is available.</p>;
  function changeDate(value: string) {
    setDate(value); setFeedback(''); setError('');
    const saved = tasks.find(t => t.groupId === groupId && t.bookId === book?.id && t.date === value);
    if (saved) setContent(saved.content);
  }
  function submit(status: TaskStatus) {
    setError('');
    if (!book || !group) return;
    if (!date || !content.title.trim() || !content.html.trim() || content.start < 1 || content.end < content.start || content.end > book.pageCount) { setError('Add a title, message, date, and valid English page range.'); return; }
    if ((content.amStart === null) !== (content.amEnd === null) || (content.amStart !== null && content.amEnd !== null && (content.amStart < 1 || content.amEnd < content.amStart))) { setError('Enter both Amharic page numbers in order, or leave both blank.'); return; }
    try {
      saveTask({ id: existing?.id ?? crypto.randomUUID(), groupId, bookId: book.id, step: existing?.step ?? position.step, date, status, bankId: entry?.id ?? null, content }, group.size);
      setFeedback(status === 'published' ? 'Published to this group in the demo. Telegram is not connected.' : 'Draft saved for this group.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save the task.'); }
  }
  return <>
    <div className="mb-7 flex flex-wrap items-start justify-between gap-3"><div><p className="mb-2 text-xs text-muted-foreground">{batches.find(b => b.id === group.batchId)?.name} / {group.name}</p><h1 className="text-3xl font-semibold">Daily reading task</h1></div><Button variant="outline" onClick={() => setPreview(true)}><Eye/>Preview</Button></div>
    <div className={`mb-6 flex items-start gap-3 border-y border-border py-4 ${published ? 'text-success-foreground' : ''}`}>
      {published ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success"/> : entry ? <Library className="mt-0.5 size-5 shrink-0 text-teal"/> : <Pencil className="mt-0.5 size-5 shrink-0"/>}
      <div><p className="text-sm font-semibold">{published ? 'Published for this group' : entry ? `Reused from ${source}` : 'New task · contribute to the bank'}</p><p className="mt-1 text-xs text-muted-foreground">{published ? 'This reading is available in task history.' : entry ? 'Review the shared post. Any edits apply only to this group.' : `Step ${position.step} starts after page ${position.cursor}. The first publication saves a reusable bank task.`}</p></div>
    </div>
    {!position.range && !published ? <p className="py-8 text-sm">This book is complete. Start the next book from the roadmap.</p> : <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-5">
        <div><h2 className="text-lg font-semibold">{book.title}</h2><p className="mt-1 text-xs text-muted-foreground">Step {existing?.step ?? position.step} · {group.size}-page pace · {book.pageCount} pages</p></div>
        <div className="grid gap-4 sm:grid-cols-2"><Label className="grid gap-2">Posting date<Input aria-label="Posting date" type="date" min={DEMO_TODAY} value={date} disabled={published} onChange={e => changeDate(e.target.value)}/></Label><div className="flex items-end">{entry && !published && <Button variant="outline" className="w-full" onClick={() => { setLocal(!local); if (local) setContent(entry); }}><Pencil/>{local ? 'Restore bank version' : 'Edit for this group only'}</Button>}</div></div>
        <Label className="grid gap-2">Task title<Input aria-label="Task title" value={shown.title} readOnly={locked || published} placeholder="Today’s reading topic" onChange={e => setContent({ ...content, title: e.target.value })}/></Label>
        <div className="grid grid-cols-2 gap-4">{(['start', 'end'] as const).map(field => <Label key={field} className="grid gap-2">English {field === 'start' ? 'from' : 'to'}<Input aria-label={`English ${field}`} type="number" min={1} max={book.pageCount} readOnly={locked || published} value={shown[field]} onChange={e => setContent({ ...content, [field]: Number(e.target.value) })}/></Label>)}</div>
        {book.editions.includes('AM') && <div className="grid grid-cols-2 gap-4">{(['amStart', 'amEnd'] as const).map(field => <Label key={field} className="grid gap-2">Amharic {field === 'amStart' ? 'from' : 'to'} <span className="text-xs font-normal text-muted-foreground">Optional · manually mapped</span><Input aria-label={field} type="number" min={1} readOnly={locked || published} placeholder="Page" value={shown[field] ?? ''} onChange={e => setContent({ ...content, [field]: e.target.value ? Number(e.target.value) : null })}/></Label>)}</div>}
        <Label className="grid gap-2">Post message<Textarea aria-label="Post message" rows={10} value={shown.html} readOnly={locked || published} placeholder="Greeting, reading highlights, reflection question, and closing reminder…" onChange={e => setContent({ ...content, html: e.target.value })}/></Label>
        <Label className="grid gap-2">Post image <span className="text-xs font-normal text-muted-foreground">Optional</span><Input aria-label="Post image" type="file" accept="image/*" disabled={locked || published} onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 5 * 1024 * 1024) { setError('Choose an image under 5 MB.'); return; } const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === 'string') setContent(s => ({ ...s, image: String(reader.result) })); }; reader.readAsDataURL(file); }}/></Label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{feedback && <p role="status" className="text-sm text-success-foreground">{feedback}</p>}
        <div className="flex flex-wrap gap-2 border-t border-border pt-5"><Button variant="outline" disabled={!canAct} onClick={() => submit('draft')}><Save/>Save draft</Button><Button disabled={!canAct} onClick={() => submit('published')}><Send/>{entry ? 'Approve & publish' : 'Publish & save to bank'}</Button><Button variant="ghost" onClick={async () => { await navigator.clipboard.writeText(`${book.title} · Step ${existing?.step ?? position.step}\nEN ${shown.start}–${shown.end}\n${shown.title}\n${shown.html.replace(/<[^>]+>/g, '')}`); setFeedback('Post copied.'); }}><Copy/>Copy post</Button></div>
        <p className="text-xs text-muted-foreground">Sample workspace · Changes reset when you reload.</p>
      </div>
      <aside className="hidden xl:block"><p className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-foreground"><FileText className="size-4"/>TELEGRAM PREVIEW</p><TelegramPreview content={shown} bookTitle={book.title} step={existing?.step ?? position.step}/></aside>
    </div>}
    <Dialog open={preview} onOpenChange={setPreview}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Telegram preview</DialogTitle><DialogDescription>{group.name} · {date}</DialogDescription></DialogHeader><TelegramPreview content={shown} bookTitle={book.title} step={existing?.step ?? position.step}/></DialogContent></Dialog>
  </>;
}