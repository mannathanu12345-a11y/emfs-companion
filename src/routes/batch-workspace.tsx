import { createFileRoute } from '@tanstack/react-router';
import { WorkspaceShell } from '@/components/workspace/shell';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace')({
  head: () => headMeta('Batch workspace', 'Manage one batch, its reading groups and catalog progress.'),
  component: () => <WorkspaceShell kind="batch_admin" />,
});
