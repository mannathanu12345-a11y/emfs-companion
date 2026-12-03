import { createFileRoute } from '@tanstack/react-router';
import { BookDetails } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/batch-workspace/books/$bookId')({
  head: () => headMeta('Batch book details', 'Review reading editions and page progression for a catalog book.'),
  component: BookPage,
});

function BookPage() {
  const { bookId } = Route.useParams();
  return <BookDetails bookId={bookId} scope="batch" />;
}
