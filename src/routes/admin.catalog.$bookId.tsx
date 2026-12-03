import { createFileRoute } from '@tanstack/react-router';
import { BookDetails } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/admin/catalog/$bookId')({
  head: () => headMeta('Book details', 'Catalog editions, page counts and reusable reading tasks for one book.'),
  component: BookPage,
});

function BookPage() {
  const { bookId } = Route.useParams();
  return <BookDetails bookId={bookId} scope="admin" />;
}
