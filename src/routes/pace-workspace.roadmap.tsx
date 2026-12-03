import { createFileRoute } from '@tanstack/react-router';
import { GroupRoadmap } from '@/components/workspace/roadmap';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/roadmap')({
  head: () => headMeta('Group reading roadmap', 'Follow book-by-book progress and move the group to its next catalog book.'),
  component: () => <GroupRoadmap />,
});
