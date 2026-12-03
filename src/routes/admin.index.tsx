import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/workspace/monitoring';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin/')({
  head: () => headMeta('Program overview', 'Monitor catalog readiness, active batches, shared tasks and group membership.'),
  component: () => <Overview scope="admin" />,
});
