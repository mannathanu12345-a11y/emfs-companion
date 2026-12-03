import { createFileRoute } from '@tanstack/react-router';
import { BookDetails } from '@/components/workspace/library';
import { headMeta } from '@/lib/curriculum/workspace-rules';

export const Route = createFileRoute('/pace-workspace/books/$bookId')({
  head: () => headMeta('Reading book details', 'Review editions and the selected pace group’s page-by-page reading progress.'),
  component: BookPage,
});

function BookPage() {
  const { bookId } = Route.useParams();
  return <BookDetails bookId={bookId} scope="pace" />;
}
