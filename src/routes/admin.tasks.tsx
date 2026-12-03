import { createFileRoute } from '@tanstack/react-router';
import { BankViewer } from '@/components/workspace/bank';
import { PageTitle } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin/tasks')({
  head: () => headMeta('Search task bank', 'Find reusable reading tasks by book, pace, source batch, step or topic.'),
  component: TaskBankPage,
});

function TaskBankPage() {
  return <><PageTitle title="Search task bank" eyebrow="SHARED CURRICULUM" /><BankViewer /></>;
}
