'use client';

import ApiError from '@/components/ApiError/ApiError';
import EmptyState from '@/components/EmptyState/EmptyState';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import { fetchNotes } from '@/lib/api';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import styles from './NotesPage.module.css';

interface NotesClientProps {
  tag: string | undefined;
}

const NotesClient = ({ tag }: NotesClientProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: notesData,
    isError,
    error,
  } = useQuery({
    queryKey: ['notes', searchQuery, currentPage, tag],
    queryFn: () => fetchNotes(searchQuery, currentPage, tag),
    placeholderData: keepPreviousData,
    refetchOnMount: false,
  });

  const updateSearchQuery = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, 300);

  const totalPages = notesData?.totalPages ?? 0;

  return (
    <div className={styles.app}>
      <header className={styles.toolbar}>
        <SearchBox initialValue={searchQuery} onChange={updateSearchQuery} />
        {totalPages > 1 && (
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}
        <Link href="/notes/action/create" className={styles.button}>
          Create note +
        </Link>
      </header>
      {isError && <ApiError message={error.message} />}
      {notesData && notesData.notes.length === 0 && <EmptyState />}
      {notesData && notesData.notes.length > 0 && (
        <NoteList notes={notesData.notes} />
      )}
    </div>
  );
};

export default NotesClient;
