export type WorkspaceRole = 'super_admin' | 'batch_admin' | 'pace_admin' | 'member';
export const canPublish = (role: WorkspaceRole) => role === 'pace_admin';
export const canEditCatalog = (role: WorkspaceRole) => role === 'super_admin';
export function nextRange(lastEnd: number, pace: number, total: number) {
  if (lastEnd >= total) return null;
  return { start: lastEnd + 1, end: Math.min(total, lastEnd + pace) };
}
export function bankKey(bookId: string, pace: number, step: number) { return `${bookId}:${pace}:${step}`; }
export function headMeta(title: string, description: string) {
  return { meta: [{ title: `${title} — EMFSC Book Shelf` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} — EMFSC Book Shelf` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] };
}
