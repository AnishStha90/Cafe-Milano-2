import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowRight, Check, RotateCcw } from 'lucide-react';
import { ENQUIRY_CATEGORY_VALUES } from '../../config/site';
import { useContent } from '../../context/ContentContext';
import { Sk, SkBlock } from './Skeleton';
import { publicService } from '../../services/publicService';
import { useSubmit, isEmail } from '../../hooks/useSubmit';
import Honeypot from './Honeypot';
import Spinner from './Spinner';

const BUSINESS = ['wholesale', 'distribution', 'retail', 'hospitality'];

function validate(v) {
  const e = {};
  if (v.fullName.trim().length < 2) e.fullName = 'Please tell us your name';
  if (!isEmail(v.email)) e.email = 'Enter a valid email address';
  if (v.phone && !/^[+()\d\s-]{6,20}$/.test(v.phone)) e.phone = 'Enter a valid phone number';
  if (BUSINESS.includes(v.category) && !v.businessName.trim()) e.businessName = 'Business name is required for business enquiries';
  if (v.message.trim().length < 10) e.message = 'Please write at least 10 characters';
  if (v.message.length > 3000) e.message = 'Please keep your message under 3000 characters';
  return e;
}

function Field({ id, label, error, required, children, hint }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="label-tech block text-espresso/60">
        {label} {required && <span className="text-red" aria-hidden="true">*</span>}
      </label>
      {children}
      <p id={`${id}-err`} className="mt-1.5 min-h-5 text-sm text-red" role={error ? 'alert' : undefined}>
        {error || hint || ''}
      </p>
    </div>
  );
}

/** Business & general enquiry form wired to POST /api/enquiries. */
export default function EnquiryForm({ source = 'website', defaultCategory = 'wholesale' }) {
  const [params] = useSearchParams();
  const initial = useMemo(() => {
    const cat = params.get('category');
    const product = params.get('product');
    return {
      fullName: '',
      businessName: '',
      email: '',
      phone: '',
      category: ENQUIRY_CATEGORY_VALUES.includes(cat) ? cat : defaultCategory,
      message: product ? `I'm interested in ${product}. ` : '',
    };
  }, [params, defaultCategory]);
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});
  const [hp, setHp] = useState('');
  const { status, message, errors: serverErrors, submit, reset, loading } = useSubmit(publicService.submitEnquiry);
  const clientErrors = validate(values);
  const errors = { ...Object.fromEntries(Object.entries(clientErrors).filter(([k]) => touched[k])), ...serverErrors };

  const c = useContent('business');
  // Category values are fixed by the API; their labels are edited in admin.
  const categories = ENQUIRY_CATEGORY_VALUES.map((value, i) => ({ value, label: c?.categoryLabels?.[i] || value }));

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched({ fullName: true, email: true, phone: true, businessName: true, message: true });
    if (Object.keys(clientErrors).length) {
      const first = Object.keys(clientErrors)[0];
      document.getElementById(`enq-${first}`)?.focus();
      return;
    }
    const productInterest = params.get('product') || undefined;
    await submit({ ...values, website: hp, source, productInterest });
  };

  const again = () => {
    reset();
    setValues({ ...initial, message: '' });
    setTouched({});
  };

  const input = (k, props = {}) => ({
    id: `enq-${k}`,
    name: k,
    value: values[k],
    onChange: set(k),
    onBlur: blur(k),
    'aria-invalid': Boolean(errors[k]),
    'aria-describedby': `enq-${k}-err`,
    className: 'field-input text-espresso',
    ...props,
  });

  // Content (and therefore the database) is unavailable: don't offer a form that cannot be sent.
  if (!c) return <FormSkeleton />;

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="ok"
            className="flex min-h-[28rem] flex-col items-start justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            aria-live="polite"
          >
            <motion.span
              className="flex h-20 w-20 items-center justify-center rounded-full bg-green text-white"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            >
              <Check className="h-9 w-9" aria-hidden="true" />
            </motion.span>
            <h3 className="mt-8 font-display text-4xl font-bold uppercase tracking-tight">{c.successTitle}</h3>
            <p className="mt-3 max-w-md text-espresso/70">{message}</p>
            <button type="button" onClick={again} className="label-tech mt-8 inline-flex min-h-11 items-center gap-2 text-red hover:text-espresso">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-describedby="enq-status">
            <Honeypot value={hp} onChange={setHp} />
            <fieldset>
              <legend className="label-tech text-espresso/60">
                Enquiry type <span className="text-red" aria-hidden="true">*</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <label key={cat.value} className={`chip min-h-11 cursor-pointer px-4 transition-colors duration-300 ${values.category === cat.value ? 'border-espresso bg-espresso text-cream' : 'border-espresso/20 hover:border-espresso/60'}`}>
                    <input type="radio" name="category" value={cat.value} checked={values.category === cat.value} onChange={set('category')} className="sr-only" />
                    {values.category === cat.value && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    {cat.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <Field id="enq-fullName" label="Full name" required error={errors.fullName}>
                <input {...input('fullName', { autoComplete: 'name', required: true })} />
              </Field>
              <Field id="enq-businessName" label="Business name" required={BUSINESS.includes(values.category)} error={errors.businessName}>
                <input {...input('businessName', { autoComplete: 'organization' })} />
              </Field>
              <Field id="enq-email" label="Email" required error={errors.email}>
                <input {...input('email', { type: 'email', autoComplete: 'email', inputMode: 'email', required: true })} />
              </Field>
              <Field id="enq-phone" label="Phone" error={errors.phone}>
                <input {...input('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })} />
              </Field>
              <div className="sm:col-span-2">
                <Field id="enq-message" label="Message" required error={errors.message} hint={`${values.message.length}/3000`}>
                  <textarea {...input('message', { rows: 4, required: true, className: 'field-input resize-y text-espresso' })} />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p id="enq-status" className="text-sm text-espresso/60" aria-live="polite">
                {status === 'error' ? (
                  <span className="inline-flex items-center gap-2 text-red" role="alert">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" /> {message}
                  </span>
                ) : (
                  c.responseNote
                )}
              </p>
              <button
                type="submit"
                disabled={loading}
                className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-red px-8 font-display text-sm font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-red-deep disabled:cursor-wait disabled:opacity-70"
              >
                {loading ? <Spinner /> : null}
                {loading ? 'Sending…' : c.submitLabel}
                {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="flex min-h-[28rem] flex-col gap-6 text-espresso" role="status">
      <span className="sr-only">The enquiry form is temporarily unavailable.</span>
      <Sk w="8rem" />
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <SkBlock key={i} className="h-11 w-28 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <SkBlock key={i} className="h-14 rounded-xl" />
        ))}
      </div>
      <SkBlock className="h-28 rounded-xl" />
      <SkBlock className="ml-auto h-14 w-44 rounded-full" />
    </div>
  );
}
