import { clsx } from 'clsx';
import { Mail } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Checkbox } from '../forms/Checkbox';
import { Input } from '../forms/Input';
import { PasswordInput } from '../forms/PasswordInput';
import { useLabels } from '../labels/labelsContext';
import { AlertBanner } from '../ui/AlertBanner';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';
import { SIGN_IN_FORM_LABELS, type SignInFormLabels } from './labels';

export type SignInFormValues = {
  /** The e-mail typed, `''` with `showEmail={false}`. */
  email: string;
  /** The password typed. */
  password: string;
  /** Whether "Keep me signed in" is checked, `false` with `showRemember={false}`. */
  remember: boolean;
};

export type SignInFormProps = {
  /**
   * Called with the values when the form is sent. The browser checks them first: no field left
   * empty, an e-mail that looks like one.
   */
  onSubmit: (values: SignInFormValues) => void | Promise<void>;
  /** Called by the "Forgot password?" button, which is only there when this is given. */
  onForgotPassword?: () => void;
  /** Sign-up CTA target (router link href). Hidden if not provided. */
  signUpHref?: string;
  /** Show the e-mail field. Default `true`. Without it, `onSubmit` gets an empty `email`. */
  showEmail?: boolean;
  /** Show the "Keep me signed in" box. Default `true`. Without it, `remember` is `false`. */
  showRemember?: boolean;
  /** The title. Default `labels.title`. */
  title?: string;
  /** The line under the title. Default `labels.description`. */
  description?: string;
  /** The texts it writes, over `LabelsProvider`'s `signInForm` and the English defaults. */
  labels?: Partial<SignInFormLabels>;
  /** Shows a spinner in the button and disables the fields, while the request runs. */
  loading?: boolean;
  /** What went wrong, in a banner above the fields. */
  error?: string;
  /** Slot rendered above the form (e.g. social provider buttons). */
  extraTop?: ReactNode;
  className?: string;
};

export const SignInForm = ({
  onSubmit,
  onForgotPassword,
  signUpHref,
  showEmail = true,
  showRemember = true,
  title,
  description,
  labels: ownLabels,
  loading = false,
  error,
  extraTop,
  className,
}: SignInFormProps) => {
  const labels = useLabels('signInForm', SIGN_IN_FORM_LABELS, ownLabels);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    void onSubmit({
      email: showEmail ? email : '',
      password,
      remember: showRemember && remember,
    });
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          {title ?? labels.title}
        </h1>
        {(description ?? labels.description) && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {description ?? labels.description}
          </p>
        )}
      </div>

      {extraTop && <div className="mb-5">{extraTop}</div>}

      {error && (
        <div className="mb-4">
          <AlertBanner intent="danger">{error}</AlertBanner>
        </div>
      )}

      <div className="space-y-4">
        {showEmail && (
          <Input
            label={labels.email}
            type="email"
            icon={Mail}
            autoComplete="email"
            required
            placeholder={labels.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        )}
        <PasswordInput
          label={labels.password}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        {(showRemember || onForgotPassword) && (
          <div
            className={clsx('flex items-center', showRemember ? 'justify-between' : 'justify-end')}
          >
            {showRemember && (
              <Checkbox
                label={labels.remember}
                checked={remember}
                onChange={(c) => setRemember(c)}
                disabled={loading}
              />
            )}
            {onForgotPassword && (
              <Button variant="link" size="sm" onClick={() => onForgotPassword()}>
                {labels.forgot}
              </Button>
            )}
          </div>
        )}
        <Button type="submit" loading={loading} disabled={loading} className="w-full">
          {labels.submit}
        </Button>
      </div>

      {signUpHref && (
        <p className="mt-5 text-center text-xs text-[var(--color-text-muted)]">
          {labels.noAccount}{' '}
          <Link href={signUpHref} variant="colored">
            {labels.signUp}
          </Link>
        </p>
      )}
    </form>
  );
};
