import { fetchNotes } from '@/lib/api';
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import type { Metadata } from 'next';
import NotesClient from './Notes.client';

interface NotesProps {
  params: Promise<{ slug: string[] }>;
}

export const generateMetadata = async ({
  params,
}: NotesProps): Promise<Metadata> => {
  const { slug } = await params;
  const tag = slug[0] === 'all' ? undefined : slug[0];

  const title = tag ? `Notes tagged "${tag}" | NoteHub` : 'All notes | NoteHub';
  const description = tag
    ? `Browse notes tagged "${tag}" in NoteHub.`
    : 'Browse all notes in NoteHub.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://react-nextjs-08-zustand.vercel.app/notes/filter/${tag ?? 'all'}`,
      images: [
        {
          url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
          width: 1536,
          height: 1024,
          alt: 'NoteHub — a simple note-taking app',
        },
      ],
    },
  };
};

const Notes = async ({ params }: NotesProps) => {
  const queryClient = new QueryClient();
  const { slug } = await params;
  const tag = slug[0] === 'all' ? undefined : slug[0];

  await queryClient.prefetchQuery({
    queryKey: ['notes', '', 1, tag],
    queryFn: () => fetchNotes('', 1, tag),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
};

export default Notes;
