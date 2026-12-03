import { createFileRoute } from '@tanstack/react-router';
import { Catalog } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace/books/')({
  head: () => headMeta('Batch books', 'Browse the shared reading catalog and each book’s bank readiness.'),
  component: () => <Catalog scope="batch" />,
});
