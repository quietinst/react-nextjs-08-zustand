import NoteForm from '@/components/NoteForm/NoteForm';
import type { Metadata } from 'next';
import styles from './CreateNote.module.css';

export const metadata: Metadata = {
  title: 'Create a new note | NoteHub',
  description: 'Create a new note in NoteHub.',
  openGraph: {
    title: 'Create a new note | NoteHub',
    description: 'Create a new note in NoteHub.',
    url: 'https://react-nextjs-08-zustand.vercel.app/notes/action/create',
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

const CreateNote = () => {
  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Create note</h1>
        <NoteForm />
      </div>
    </main>
  );
};

export default CreateNote;
