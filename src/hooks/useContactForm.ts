'use client';

import { useCallback, useState, type FormEvent } from 'react';
import type { ContactFormValidation, ContactFormValues } from '@/types/GlobalTypes';
import { validateContactForm } from '@/utils/validation';

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  message: '',
};

export function useContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<ContactFormValidation['errors']>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedPayload, setSubmittedPayload] = useState<ContactFormValues | null>(null);

  const handleFieldChange = useCallback(
    (field: keyof ContactFormValues, nextValue: string) => {
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      setSubmitError((prev) => (prev ? null : prev));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const resetSubmission = useCallback(() => {
    setSubmittedPayload(null);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmitting) return;

      const validation = validateContactForm(values);
      if (!validation.isValid) {
        setErrors(validation.errors);
        setSubmitError(null);
        return;
      }

      const trimmedPayload: ContactFormValues = {
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      };

      setErrors({});
      setSubmitError(null);
      setIsSubmitting(true);

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...trimmedPayload, website }),
        });

        const data = (await response.json().catch(() => null)) as {
          error?: string;
          errors?: ContactFormValidation['errors'];
        } | null;

        if (!response.ok) {
          if (data?.errors) {
            setErrors(data.errors);
          }
          setSubmitError(
            data?.error ||
              'Could not send your message right now. Please try again or email directly.',
          );
          return;
        }

        setSubmittedPayload(trimmedPayload);
        setValues(INITIAL_VALUES);
        setWebsite('');
      } catch {
        setSubmitError(
          'Network error while sending your message. Please try again or email directly.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, values, website],
  );

  return {
    values,
    website,
    setWebsite,
    errors,
    isSubmitting,
    submitError,
    submittedPayload,
    handleFieldChange,
    handleSubmit,
    resetSubmission,
  };
}
