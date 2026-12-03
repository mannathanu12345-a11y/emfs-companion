import { createFileRoute } from '@tanstack/react-router';
import { PageTitle } from '@/components/workspace/library';
import { GroupCards, TaskTable } from '@/components/workspace/monitoring';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace/groups/')({
  head: () => headMeta('Batch pace groups', 'Compare reading progress and recent tasks across this batch’s pace groups.'),
  component: GroupsPage,
});

function GroupsPage() {
  return <><PageTitle title="Pace groups" eyebrow="SELECTED BATCH" /><GroupCards scope="batch" /><h2 className="mb-4 mt-10 text-xl font-semibold">Recent batch tasks</h2><TaskTable scope="batch" /></>;
}
