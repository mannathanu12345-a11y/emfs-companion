import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/workspace/monitoring';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/')({
  head: () => headMeta('Pace group overview', 'See the current book, today’s reading status and recent group tasks.'),
  component: () => <Overview scope="pace" />,
});
