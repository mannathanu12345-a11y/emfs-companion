import { createFileRoute } from '@tanstack/react-router';
import { GroupDetails } from '@/components/workspace/monitoring';
import { GroupRoadmap } from '@/components/workspace/roadmap';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace/groups/$groupId')({
  head: () => headMeta('Pace group details', 'Inspect a pace group’s reading roadmap and current book progress.'),
  component: GroupPage,
});

function GroupPage() {
  const { groupId } = Route.useParams();
  return <><GroupDetails id={groupId} /><GroupRoadmap groupId={groupId} /></>;
}
