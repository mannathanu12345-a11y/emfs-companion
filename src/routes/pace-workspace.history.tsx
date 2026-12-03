import { createFileRoute } from '@tanstack/react-router';
import { PageTitle } from '@/components/workspace/library';
import { TaskTable } from '@/components/workspace/monitoring';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/history')({
  head: () => headMeta('Group task history', 'Review drafts and published reading tasks for the selected pace group.'),
  component: HistoryPage,
});

function HistoryPage() {
  return <><PageTitle title="Task history" eyebrow="PACE GROUP" /><TaskTable scope="pace" /></>;
}
