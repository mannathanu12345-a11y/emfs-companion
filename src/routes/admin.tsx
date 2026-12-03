import { createFileRoute } from '@tanstack/react-router';
import { WorkspaceShell } from '@/components/workspace/shell';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin')({
  head: () => headMeta('Super admin workspace', 'Manage the reading catalog, batches and program-wide task bank.'),
  component: () => <WorkspaceShell kind="super_admin" />,
});
