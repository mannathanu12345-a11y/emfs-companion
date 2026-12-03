import { createFileRoute } from '@tanstack/react-router';
import { TaskComposer } from '@/components/workspace/composer';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/compose')({
  head: () => headMeta('Daily reading task', 'Create a pioneer task or reuse shared bank content with group-only edits.'),
  component: TaskComposer,
});
