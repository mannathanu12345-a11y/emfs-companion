import { createFileRoute } from '@tanstack/react-router';
import { WorkspaceShell } from '@/components/workspace/shell';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace')({
  head: () => headMeta('Pace group workspace', 'Prepare daily reading tasks, reuse bank content and follow the book roadmap.'),
  component: () => <WorkspaceShell kind="pace_admin" />,
});
