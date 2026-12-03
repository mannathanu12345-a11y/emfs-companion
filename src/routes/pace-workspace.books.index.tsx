import { createFileRoute } from '@tanstack/react-router';
import { Catalog } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/books/')({
  head: () => headMeta('My reading books', 'Browse catalog books and open the selected group’s page progression.'),
  component: () => <Catalog scope="pace" />,
});
