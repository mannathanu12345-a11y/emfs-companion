import { createContext, useContext, useState, type ReactNode } from 'react';
import { bankKey, canPublish, type WorkspaceRole } from './workspace-rules';
export type TaskStatus = 'published' | 'draft' | 'upcoming';
export interface ReadingContent { title: string; html: string; start: number; end: number; amStart: number | null; amEnd: number | null; image: string; }
export interface BankEntry extends ReadingContent { id: string; bookId: string; pace: number; step: number; sourceGroupId: string; }
export interface ReadingTask { id: string; groupId: string; bookId: string; step: number; date: string; status: TaskStatus; bankId: string | null; content: ReadingContent; }
const seedBank: BankEntry[] = [1,2,3].map(step => ({ id: bankKey('book-sealed-nectar',10,step), bookId:'book-sealed-nectar',pace:10,step,sourceGroupId:'g-b4-10',title:['Arabia before the message','The tribe of Quraysh','Birth and childhood'][step-1] ?? 'Reading reflection', html:`<p>Assalamu alaikum, readers 🌿</p><p><strong>The Sealed Nectar · Step ${step}</strong></p><p>Read with intention. Notice the people, places, and choices that shaped this chapter.</p><ul><li>What stood out to you in today’s reading?</li><li>Share one lesson you can carry into your day.</li></ul><p><em>Small, consistent steps make a meaningful journey.</em></p><p>Submit your reflection by 9:00 PM EAT.</p>`,start:(step-1)*10+1,end:step*10,amStart:null,amEnd:null,image:'' }));
const seedTasks: ReadingTask[] = seedBank.map((entry,i) => ({ id:`task-${i}`,groupId:'g-b4-10',bookId:entry.bookId,step:entry.step,date:`2026-11-${26+i}`,status:i===2?'draft':'published',bankId:entry.id,content:entry }));
seedTasks.push({ ...seedTasks[0] as ReadingTask, id:'follower-1',groupId:'g-b5-10',date:'2026-11-28' });
interface State { role: WorkspaceRole; setRole:(r:WorkspaceRole)=>void; batchId:string; setBatchId:(id:string)=>void; groupId:string; setGroupId:(id:string)=>void; bank:BankEntry[]; tasks:ReadingTask[]; saveTask:(task:ReadingTask, pace:number)=>void; readIds:string[]; markRead:(id:string)=>void; reflections:Record<string,string>; reflect:(id:string,text:string)=>void; }
const Context = createContext<State|null>(null);
export function WorkspaceProvider({children}:{children:ReactNode}) {
 const [role,setRole]=useState<WorkspaceRole>('super_admin'); const [batchId,setBatchId]=useState('batch-4'); const [groupId,setGroupId]=useState('g-b4-10'); const [bank,setBank]=useState(seedBank); const [tasks,setTasks]=useState(seedTasks); const [readIds,setReadIds]=useState<string[]>([]); const [reflections,setReflections]=useState<Record<string,string>>({});
 function saveTask(task:ReadingTask,pace:number) {
  if (!canPublish(role)) throw new Error('Only the pace admin can prepare or publish reading tasks.');
  let bankId=task.bankId;
  if(task.status==='published') { const key=bankKey(task.bookId,pace,task.step); const existing=bank.find(e=>e.id===key); bankId=existing?.id??key; if(!existing) setBank(s=>[...s,{...task.content,id:key,bookId:task.bookId,pace,step:task.step,sourceGroupId:task.groupId}]); }
  const final={...task,bankId}; setTasks(s=>{ const match=s.find(t=>t.groupId===task.groupId&&t.date===task.date); return match?s.map(t=>t.id===match.id?{...final,id:match.id}:t):[...s,final]; });
 }
 return <Context.Provider value={{role,setRole,batchId,setBatchId,groupId,setGroupId,bank,tasks,saveTask,readIds,markRead:id=>setReadIds(s=>s.includes(id)?s:[...s,id]),reflections,reflect:(id,text)=>{setReflections(s=>({...s,[id]:text}));setReadIds(s=>s.includes(id)?s:[...s,id]);}}}>{children}</Context.Provider>;
}
export function useWorkspace(){ const ctx=useContext(Context); if(!ctx) throw new Error('Workspace provider is required'); return ctx; }
