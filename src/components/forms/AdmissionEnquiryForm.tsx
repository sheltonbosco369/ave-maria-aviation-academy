import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { ACADEMY } from '../../data/academy';

const formSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name must be under 120 characters.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{8,18}$/, 'Please enter a valid 10-digit phone or WhatsApp number.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email is too long.'),
  preferredProgramme: z.enum([
    'Ground Staff Management',
    'Cabin Crew Management',
    'Both Programmes / Career Guidance',
  ]),
  courseSelection: z.enum([
    'Six-Month Comprehensive Programme',
    'Ground Staff Management (6 Months)',
    'Cabin Crew Management (6 Months)',
    'Fee & Admission Details Enquiry',
  ]),
  message: z
    .string()
    .trim()
    .max(1200, 'Message must be under 1,200 characters.')
    .optional(),
});

type EnquiryFormValues = z.infer<typeof formSchema>;

interface AdmissionEnquiryFormProps {
  defaultProgramme?: EnquiryFormValues['preferredProgramme'];
  onOpenAdmissionsDesk?: () => void;
}

export function AdmissionEnquiryForm({
  defaultProgramme = 'Ground Staff Management',
}: AdmissionEnquiryFormProps) {
  const [submitState, setSubmitState] = useState<
    | { status: 'idle' }
    | { status: 'submitting' }
    | {
        status: 'success';
        referenceId: string;
        message: string;
      }
    | { status: 'error'; message: string; whatsappUrl?: string }
  >({ status: 'idle' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentName: '',
      phone: '',
      email: '',
      preferredProgramme: defaultProgramme,
      courseSelection: 'Six-Month Comprehensive Programme',
      message: '',
    },
  });

  const buildPrefilledWhatsAppUrl = (values: EnquiryFormValues) => {
    const lines = [
      'Hello Ave Maria Aviation Academy, I would like to submit an admission enquiry:',
      `Name: ${values.studentName}`,
      `Phone: ${values.phone}`,
      `Email: ${values.email}`,
      `Preferred Programme: ${values.preferredProgramme}`,
      `Course Selection: ${values.courseSelection}`,
      values.message ? `Message: ${values.message}` : '',
    ].filter(Boolean);
    return ACADEMY.whatsapp.getUrl(lines.join('\n'));
  };

  const onSubmit = async (values: EnquiryFormValues) => {
    setSubmitState({ status: 'submitting' });
    const whatsappFallbackUrl = buildPrefilledWhatsAppUrl(values);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setSubmitState({
          status: 'error',
          message:
            'Online form submission requires the live backend server. Please send your pre-filled enquiry directly via WhatsApp or call +91 63740 39328.',
          whatsappUrl: whatsappFallbackUrl,
        });
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setSubmitState({
          status: 'error',
          message:
            data.error ||
            'Could not record your enquiry. Please check your details and try again.',
          whatsappUrl: whatsappFallbackUrl,
        });
        return;
      }

      setSubmitState({
        status: 'success',
        referenceId: data.referenceId,
        message: data.message,
      });
      reset();
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Unable to reach the admissions server right now. Please send your enquiry directly on WhatsApp or call +91 63740 39328.',
        whatsappUrl: whatsappFallbackUrl,
      });
    }
  };

  return (
    <div className="rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-6 sm:p-8 lg:p-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
          Admissions Desk · {ACADEMY.feesLabel}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-white">
          Admission Enquiry Form
        </h2>
        <p className="mt-2 text-sm text-[#F5F6F8]/75">
          Share your preferred programme and contact details. Our admissions team in
          Colachel will guide you on batch dates, eligibility, and fee details.
        </p>
      </div>

      {submitState.status === 'success' && (
        <div
          role="status"
          className="mb-6 rounded-sm border border-emerald-400/45 bg-emerald-950/60 p-5 text-sm text-emerald-100"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="font-semibold text-white">
                Enquiry Submitted · Reference {submitState.referenceId}
              </p>
              <p className="text-emerald-100/90">{submitState.message}</p>
            </div>
          </div>
        </div>
      )}

      {submitState.status === 'error' && (
        <div
          role="alert"
          className="mb-6 rounded-sm border border-rose-400/40 bg-rose-950/60 p-4 text-sm text-rose-100"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-300 shrink-0 mt-0.5" />
            <div className="space-y-2.5">
              <p>{submitState.message}</p>
              {submitState.whatsappUrl && (
                <a
                  href={submitState.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#C6A45B] px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors"
                >
                  Send Pre-filled Enquiry on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="studentName"
              className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
            >
              Student Full Name *
            </label>
            <input
              id="studentName"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              {...register('studentName')}
              className="w-full min-h-[46px] rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-2.5 text-sm text-white placeholder:text-[#F5F6F8]/40 focus:border-[#E5CD96] focus:outline-none"
            />
            {errors.studentName && (
              <p className="mt-1.5 text-xs text-rose-300">{errors.studentName.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
            >
              Phone / WhatsApp Number *
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. 98765 43210"
              {...register('phone')}
              className="w-full min-h-[46px] rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-2.5 text-sm text-white tabular-nums placeholder:text-[#F5F6F8]/40 focus:border-[#E5CD96] focus:outline-none"
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs text-rose-300">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
          >
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            {...register('email')}
            className="w-full min-h-[46px] rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-2.5 text-sm text-white placeholder:text-[#F5F6F8]/40 focus:border-[#E5CD96] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-rose-300">{errors.email.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="preferredProgramme"
              className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
            >
              Preferred Programme *
            </label>
            <select
              id="preferredProgramme"
              {...register('preferredProgramme')}
              className="w-full min-h-[46px] rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-2.5 text-sm text-white focus:border-[#E5CD96] focus:outline-none"
            >
              <option value="Ground Staff Management">Ground Staff Management</option>
              <option value="Cabin Crew Management">Cabin Crew Management</option>
              <option value="Both Programmes / Career Guidance">
                Both Programmes / Career Guidance
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="courseSelection"
              className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
            >
              Course Selection *
            </label>
            <select
              id="courseSelection"
              {...register('courseSelection')}
              className="w-full min-h-[46px] rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-2.5 text-sm text-white focus:border-[#E5CD96] focus:outline-none"
            >
              <option value="Six-Month Comprehensive Programme">
                Six-Month Comprehensive Programme
              </option>
              <option value="Ground Staff Management (6 Months)">
                Ground Staff Management (6 Months)
              </option>
              <option value="Cabin Crew Management (6 Months)">
                Cabin Crew Management (6 Months)
              </option>
              <option value="Fee & Admission Details Enquiry">
                Fee &amp; Admission Details Enquiry
              </option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="message"
            className="block text-xs font-semibold tracking-wider uppercase text-[#E5CD96] mb-2"
          >
            Message / Questions (Optional)
          </label>
          <textarea
            id="message"
            rows={4}
            placeholder="Let us know your educational background, preferred batch timing, or any questions regarding fees and admissions."
            {...register('message')}
            className="w-full rounded-sm border border-[#C6A45B]/30 bg-[#071A33] px-4 py-3 text-sm text-white placeholder:text-[#F5F6F8]/40 focus:border-[#E5CD96] focus:outline-none"
          />
          {errors.message && (
            <p className="mt-1.5 text-xs text-rose-300">{errors.message.message}</p>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="submit"
            disabled={submitState.status === 'submitting'}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#C6A45B] px-7 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitState.status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting Enquiry</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit Admission Enquiry</span>
              </>
            )}
          </button>

          <a
            href={ACADEMY.whatsapp.getUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center rounded-sm border border-[#C6A45B]/40 px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors"
          >
            Or Enquire on WhatsApp
          </a>
        </div>
      </form>
    </div>
  );
}
