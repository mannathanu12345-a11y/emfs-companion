import { createFileRoute } from '@tanstack/react-router';
import { Catalog } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin/catalog/')({
  head: () => headMeta('Book catalog', 'Add, edit, reorder and review books in the official reading order.'),
  component: () => <Catalog scope="admin" />,
});
