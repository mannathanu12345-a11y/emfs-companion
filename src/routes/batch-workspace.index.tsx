import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/workspace/monitoring';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace/')({
  head: () => headMeta('Batch overview', 'See pace-group progress, membership and published readings for the selected batch.'),
  component: () => <Overview scope="batch" />,
});
