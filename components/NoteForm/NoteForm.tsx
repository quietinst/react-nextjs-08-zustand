'use client';

import ApiError from '@/components/ApiError/ApiError';
import { createNote } from '@/lib/api';
import { useNoteStore } from '@/lib/store/noteStore';
import type { NoteFormValues, NoteTag } from '@/types/note';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import * as Yup from 'yup';
import styles from './NoteForm.module.css';

const NoteFormSchema = Yup.object().shape({
  title: Yup.string()
    .min(3, 'Title must be at least 3 characters')
    .max(50, 'Title is too long')
    .required('Title is required'),
  content: Yup.string().max(500, 'Content is too long'),
  tag: Yup.string()
    .oneOf(['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'])
    .required('Tag is required'),
});

type FormErrors = Partial<Record<keyof NoteFormValues, string>>;

const subscribeToHydration = (callback: () => void) =>
  useNoteStore.persist.onFinishHydration(callback);

const getHydratedSnapshot = () => useNoteStore.persist.hasHydrated();

const getServerSnapshot = () => false;

const NoteForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const draft = useNoteStore(state => state.draft);
  const setDraft = useNoteStore(state => state.setDraft);
  const clearDraft = useNoteStore(state => state.clearDraft);

  const [errors, setErrors] = useState<FormErrors>({});

  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot
  );

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      clearDraft();
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      router.push('/notes/filter/all');
    },
  });

  const handleSubmit = async (formData: FormData) => {
    const values: NoteFormValues = {
      title: String(formData.get('title') ?? ''),
      content: String(formData.get('content') ?? ''),
      tag: String(formData.get('tag') ?? 'Todo') as NoteTag,
    };

    try {
      await NoteFormSchema.validate(values, { abortEarly: false });
      setErrors({});
    } catch (error) {
      if (error instanceof Yup.ValidationError) {
        const nextErrors: FormErrors = {};

        error.inner.forEach(err => {
          if (err.path) {
            nextErrors[err.path as keyof NoteFormValues] = err.message;
          }
        });

        setErrors(nextErrors);
      }

      return;
    }

    createMutation.mutate(values);
  };

  if (!isHydrated) return null;

  return (
    <form className={styles.form} action={handleSubmit}>
      <div className={styles.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          name="title"
          className={styles.input}
          defaultValue={draft.title}
          onChange={event => setDraft({ title: event.target.value })}
        />
        {errors.title && <span className={styles.error}>{errors.title}</span>}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          name="content"
          rows={8}
          className={styles.textarea}
          defaultValue={draft.content}
          onChange={event => setDraft({ content: event.target.value })}
        />
        {errors.content && (
          <span className={styles.error}>{errors.content}</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="tag">Tag</label>
        <select
          id="tag"
          name="tag"
          className={styles.select}
          defaultValue={draft.tag}
          onChange={event => setDraft({ tag: event.target.value as NoteTag })}
        >
          <option value="Todo">Todo</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Meeting">Meeting</option>
          <option value="Shopping">Shopping</option>
        </select>
        {errors.tag && <span className={styles.error}>{errors.tag}</span>}
      </div>

      {createMutation.isError && (
        <ApiError message="Failed to create note. Please try again." />
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={() => router.back()}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? 'Creating...' : 'Create note'}
        </button>
      </div>
    </form>
  );
};

export default NoteForm;
