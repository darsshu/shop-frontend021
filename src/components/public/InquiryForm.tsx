'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, MessageCircle, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/client-api';
import { buildWhatsAppUrl } from '@/lib/utils';
import { ARCHITECTURAL_EASE } from './MotionPrimitives';

const inquiryFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .max(30)
    .refine((v) => {
      const digits = v.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15;
    }, 'Enter a valid phone number (7–15 digits)'),
  email: z
    .string()
    .trim()
    .max(180)
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address')
    .optional()
    .or(z.literal('')),
  company: z.string().trim().max(160).optional().or(z.literal('')),
  subject: z.string().trim().max(200).optional().or(z.literal('')),
  message: z
    .string()
    .trim()
    .max(3000, 'Message is too long (max 3000 characters)')
    .optional()
    .or(z.literal('')),
});

type InquiryFormValues = z.infer<typeof inquiryFormSchema>;

interface InquiryFormProps {
  productId?: string | null;
  productName: string;
  whatsappNumber?: string;
  source?: 'hero' | 'product' | 'contact' | 'modal' | 'whatsapp' | 'other';
  compact?: boolean;
}

export function InquiryForm({
  productId,
  productName,
  whatsappNumber,
  source = 'contact',
  compact = false,
}: InquiryFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<{
    whatsappUrl: string | null;
    name: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquiryFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      company: '',
      subject: `Inquiry: ${productName}`,
      message: '',
    },
  });

  const onSubmit = async (values: InquiryFormValues) => {
    setServerError(null);
    try {
      const res = await apiRequest<{
        success: boolean;
        message: string;
        data: { whatsappUrl: string | null };
      }>('/inquiries', {
        method: 'POST',
        body: {
          ...values,
          message: values.message?.trim() || '',
          productId: productId || undefined,
          source,
        },
      });

      const fallbackWa = buildWhatsAppUrl({
        whatsappNumber,
        productName,
        customerName: values.name,
        customerPhone: values.phone,
        message: values.message,
      });

      setSubmittedData({
        whatsappUrl: res.data?.whatsappUrl || fallbackWa,
        name: values.name,
      });
      reset();
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to submit inquiry right now. Please try again shortly.');
      }
    }
  };

  if (submittedData) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.48, ease: ARCHITECTURAL_EASE }}
        className="border border-ink bg-surface p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-start gap-3">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.42, delay: 0.1, ease: ARCHITECTURAL_EASE }}
          >
            <CheckCircle2 className="h-6 w-6 shrink-0 text-ink mt-0.5" aria-hidden="true" />
          </motion.div>
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-medium text-ink">
              Inquiry Saved Successfully
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              Thank you, {submittedData.name}. Your inquiry for {productName} has been recorded in
              our system. Our team will contact you shortly.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {submittedData.whatsappUrl && (
            <a
              href={submittedData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sweep-dark inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Continue on WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => setSubmittedData(null)}
            className="btn-sweep-light inline-flex items-center justify-center min-h-[48px] px-6 border border-ink text-ink text-xs font-medium uppercase tracking-[0.14em]"
          >
            Submit Another Inquiry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off" className="space-y-5">
      <AnimatePresence>
        {serverError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="field-error-alert flex items-start gap-2.5 px-4 py-3 text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{serverError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`grid grid-cols-1 gap-5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div className="space-y-1.5">
          <label
            htmlFor={`inq-name-${source}`}
            className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              errors.name ? 'field-error-text text-red-600' : 'text-ink'
            }`}
          >
            Full Name *
          </label>
          <input
            id={`inq-name-${source}`}
            type="text"
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `inq-name-err-${source}` : undefined}
            {...register('name')}
            placeholder="Your name"
            className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink placeholder:text-silver focus:outline-none transition-colors ${
              errors.name ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
            }`}
          />
          {errors.name && (
            <p
              id={`inq-name-err-${source}`}
              role="alert"
              className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`inq-phone-${source}`}
            className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              errors.phone ? 'field-error-text text-red-600' : 'text-ink'
            }`}
          >
            Phone / WhatsApp *
          </label>
          <input
            id={`inq-phone-${source}`}
            type="tel"
            autoComplete="off"
            inputMode="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `inq-phone-err-${source}` : undefined}
            {...register('phone')}
            placeholder="+91 98765 43210"
            className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink placeholder:text-silver focus:outline-none transition-colors ${
              errors.phone ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
            }`}
          />
          {errors.phone && (
            <p
              id={`inq-phone-err-${source}`}
              role="alert"
              className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div className="space-y-1.5">
          <label
            htmlFor={`inq-email-${source}`}
            className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              errors.email ? 'field-error-text text-red-600' : 'text-ink'
            }`}
          >
            Email Address
          </label>
          <input
            id={`inq-email-${source}`}
            type="email"
            autoComplete="off"
            inputMode="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `inq-email-err-${source}` : undefined}
            {...register('email')}
            placeholder="you@company.com"
            className={`w-full min-h-[48px] px-3.5 bg-white border text-sm text-ink placeholder:text-silver focus:outline-none transition-colors ${
              errors.email ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
            }`}
          />
          {errors.email && (
            <p
              id={`inq-email-err-${source}`}
              role="alert"
              className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`inq-company-${source}`}
            className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
          >
            Company
          </label>
          <input
            id={`inq-company-${source}`}
            type="text"
            autoComplete="off"
            {...register('company')}
            placeholder="Company or project name"
            className="w-full min-h-[48px] px-3.5 bg-white border border-line text-sm text-ink placeholder:text-silver focus:border-ink focus:outline-none transition-colors"
          />
        </div>
      </div>

      {!compact && (
        <div className="space-y-1.5">
          <label
            htmlFor={`inq-subject-${source}`}
            className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
          >
            Subject
          </label>
          <input
            id={`inq-subject-${source}`}
            type="text"
            {...register('subject')}
            placeholder="Quotation, specifications, bulk inquiry..."
            className="w-full min-h-[48px] px-3.5 bg-white border border-line text-sm text-ink placeholder:text-silver focus:border-ink focus:outline-none transition-colors"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor={`inq-message-${source}`}
          className={`block text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
            errors.message ? 'field-error-text text-red-600' : 'text-ink'
          }`}
        >
          Message
        </label>
        <textarea
          id={`inq-message-${source}`}
          rows={compact ? 3 : 4}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `inq-message-err-${source}` : undefined}
          {...register('message')}
          placeholder="Tell us about your requirement, quantity, or questions..."
          className={`w-full p-3.5 bg-white border text-sm text-ink placeholder:text-silver focus:outline-none transition-colors resize-y ${
            errors.message ? 'field-error-input border-red-600' : 'border-line focus:border-ink'
          }`}
        />
        {errors.message && (
          <p
            id={`inq-message-err-${source}`}
            role="alert"
            className="field-error-text flex items-center gap-1.5 text-xs font-medium text-red-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-sweep-dark group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-ink text-white text-xs font-medium uppercase tracking-[0.16em] disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving Inquiry...
            </>
          ) : (
            <>
              Submit Inquiry
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
