# Examples: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Examples group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## AuthLayout

Single-card centered layout for authentication pages.

The card sits on a muted page background (gray-50 light / gray-950 dark)
with a small shadow and a soft border. The brand block (logo + title +
subtitle) is rendered *inside* the card, above the form children.

  - No props or only `children`        → form-only card.
  - `logo` / `title` / `subtitle`      → built-in centered brand block.
  - `brand={...}`                      → fully custom brand block.
  - `brand={null}`                     → no brand block (form only).

`variant="split"` and `variant="cover"` keep the same brand block and children; see the props.

```tsx
import { AuthLayout } from '@sckyzo/cosmos-react';
```

Used in the example of [`NewPasswordForm`](#newpasswordform), [`ResetPasswordForm`](#resetpasswordform), [`SignInForm`](#signinform), [`SignUpForm`](#signupform) and [`TwoStepVerificationForm`](#twostepverificationform).

[Examples/Auth/Auth Layout in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-auth-layout--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `logo` | `ComponentType<{ className?: string; }>` | – | Brand icon component (lucide). Renders inside a brand-colored square above the title. |
| `title` | `string` | – | Brand name shown below the logo. |
| `subtitle` | `string` | – | Tagline shown below the title. |
| `brand` | `ReactNode` | – | Override the entire brand block (logo + title + subtitle). Pass `null` to render no brand block. |
| `variant` | `'card'`, `'split'`, `'cover'` | `'card'` | Page structure: `card` (default) is a centered card, `split` puts the form beside a brand panel (`aside`), `cover` centers the card over a full-bleed image or gradient (`cover`). In every variant the built-in title is a paragraph, not a heading: the form brings its own `h1`. A `brand` node of your own is rendered as written. |
| `size` | `'md'`, `'lg'`, `'xl'` | `'md'` | Width of the card, or of the form column in `split`: `md` (448px, default), `lg` (512px) or `xl` (672px), the widths of `Modal`'s sizes. `lg` and `xl` pad the card by 24px below `sm` and 32px from there, `md` keeps its 32px. A wide card suits a step of an onboarding wizard. |
| `aside` | `ReactNode` | – | `split` only: the panel beside the form, from `lg` up (hidden below, where the brand block shows above the form instead). Without it, a panel on the brand accent with the `logo`, `title` and `subtitle`. Pass `null` for no panel. Rendered in an `<aside>`. |
| `asidePosition` | `'start'`, `'end'` | `'end'` | `split` only: which side the panel takes. Default `end`. |
| `cover` | `{ src: string; alt?: string; }` | – | `cover` only: the image behind the card, drawn under a dark scrim (`alt` is empty unless given). Without it, a gradient of the accent's own shades. |
| `children` | `ReactNode` | **required** | Form content rendered inside the card, below the brand block. |
| `className` | `string` | – | Classes added to the root element. |

## ErrorPage

Generic full-page error layout reusable for 4xx / 5xx /
maintenance screens. Provide your own `illustration`, `actions`, and
`code`/`title` per scenario.

Example (404):

    <ErrorPage
      code={404}
      title="Page not found"
      description="Sorry, the page you're looking for doesn't exist."
      actions={
        <>
          <a href="/" className={buttonClass()}>Go home</a>
          <Button variant="secondary" onClick={() => history.back()}>Back</Button>
        </>
      }
    />

A page for an address that does not exist. A link takes the look of a button with `buttonClass`.

```tsx
import { Button, buttonClass, ErrorPage } from '@sckyzo/cosmos-react';

export const NotFound = () => (
  <ErrorPage
    code={404}
    title="Page not found"
    description="The page you are looking for does not exist."
    actions={
      <>
        <a href="/" className={buttonClass()}>
          Go home
        </a>
        <Button variant="secondary" onClick={() => history.back()}>
          Back
        </Button>
      </>
    }
  />
);
```

[Examples/Error Page in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-error-page--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `ReactNode` | **required** | Big numeric code displayed prominently — e.g. `404`, `500`, `503`. A string or a number is drawn by CSS, a decoration outside the accessibility tree; the heading reads it once to assistive technology. |
| `title` | `ReactNode` | **required** | What happened: the `h1` of the page. |
| `description` | `ReactNode` | – | A few words under the title. None when omitted. |
| `illustration` | `ReactNode` | – | Optional illustration (image, SVG, or animated component) shown above the code. |
| `actions` | `ReactNode` | – | Action buttons (typically two: primary + secondary). |
| `className` | `string` | – | Classes added to the root element. |

## NewPasswordForm

The page the e-mail link of `ResetPasswordForm` opens: a new password and its confirmation, then
a confirmation screen, or an offer to ask for another link when this one has expired. Each
screen is its own `h1`. When the host switches `view`, the focus goes to the new heading, since
the button that was pressed is gone with its screen; focus the person had moved elsewhere on
the page stays there, and the first screen takes none when it mounts.

The page the email of a forgotten password opens. `view` says where it is: the form, a link that is too old, or done.

```tsx
import { useState } from 'react';
import { AuthLayout, NewPasswordForm } from '@sckyzo/cosmos-react';

export function NewPasswordPage({ token = '' }: { token?: string }) {
  const [view, setView] = useState<'form' | 'expired' | 'done'>('form');
  return (
    <AuthLayout subtitle="Choose a new password">
      <NewPasswordForm
        view={view}
        onSubmit={async (password) => {
          const response = await fetch('/api/password', {
            method: 'PUT',
            body: JSON.stringify({ token, password }),
          });
          setView(response.ok ? 'done' : 'expired');
        }}
        requestHref="/reset-password"
        signInHref="/sign-in"
      />
    </AuthLayout>
  );
}
```

[Examples/Auth/New Password Form in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-new-password-form--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(password: string) => void \| Promise<void>` | **required** | Called with the new password once it follows the `rules` and the confirmation matches. |
| `view` | `'form'`, `'expired'`, `'done'` | `'form'` | Which screen to show. Default `form`. |
| `requestHref` | `string` | – | `expired`: where to ask for another link. Without it, the view has no link to follow. |
| `signInHref` | `string` | – | `form` and `expired`: where "Back to sign in" goes; `done`: where "Continue to sign in" goes. |
| `rules` | `(password: string) => PasswordRule[]` | `defaultPasswordRules`\* | The password policy: what the rules say of a password, listed live under the field. Default `defaultPasswordRules`. The form stays closed until they all hold; a list that comes back empty shows none and asks for a non-empty password only. |
| `strength` | `(password: string) => number` | – | Scores a password from 0 to 4 (zxcvbn's scale). Given, a `PasswordStrengthMeter` shows under the field once something is typed. Cosmos bundles no estimator: see the docs. |
| `loading` | `boolean` | `false` | Shows a spinner in the button and disables the fields, while the password is being saved. |
| `error` | `string` | – | What went wrong, in a banner above the fields. The `form` view alone shows it. |
| `title` | `string` | `labels.title`\* | The title of the form. Default `labels.title`. |
| `description` | `string` | `labels.description`\* | The line under the title. Default `labels.description`. |
| `labels` | `Partial<NewPasswordFormLabels>` | – | The texts it writes, over `LabelsProvider`'s `newPasswordForm` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`NewPasswordFormLabels`](#newpasswordformlabels-type), [`PasswordRule`](forms.md#passwordrule-type).

### NewPasswordFormLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Choose a new password'` | The title of the form when the host gives no `title`. Default `Choose a new password`. |
| `description` | `string` | `'Use a password you don’t use anywhere else. A reset link works once.'` | The line under it when the host gives no `description`. Default `Use a password you don’t use anywhere else. A reset link works once.` |
| `newPassword` | `string` | `'New password'` | Label of the new password field. Default `New password`. |
| `confirmPassword` | `string` | `'Confirm password'` | Label of the confirmation field. Default `Confirm password`. |
| `confirmPlaceholder` | `string` | `'Repeat the password'` | Placeholder of the confirmation field. Default `Repeat the password`. |
| `mismatch` | `string` | `'Passwords don’t match'` | The error under the confirmation when it differs. Default `Passwords don’t match`. |
| `match` | `string` | `'Passwords match'` | The line under the confirmation when it matches. Default `Passwords match`. |
| `submit` | `string` | `'Update password'` | The submit button. Default `Update password`. |
| `signIn` | `string` | `'Back to sign in'` | The link back to the sign-in page, on the form and the `expired` view. Default `Back to sign in`. |
| `expiredTitle` | `string` | `'This link is no longer valid'` | `expired`: the title. Default `This link is no longer valid`. |
| `expiredDescription` | `string` | `'Reset links work once and expire after 1 hour. Ask for a new one to continue.'` | `expired`: the line under it. Default `Reset links work once and expire after 1 hour. Ask for a new one to continue.` |
| `request` | `string` | `'Send me a new link'` | `expired`: the link that asks for another one, shown with `requestHref`. Default `Send me a new link`. |
| `doneTitle` | `string` | `'Password updated'` | `done`: the title. Default `Password updated`. |
| `doneDescription` | `string` | `'You can now sign in with your new password.'` | `done`: the line under it. Default `You can now sign in with your new password.` |
| `continue` | `string` | `'Continue to sign in'` | `done`: the link to the sign-in page. Default `Continue to sign in`. |

## ResetPasswordForm

A forgotten password: the address first, then `sent` says to look at the email. Answer the same way for an address you don't know.

```tsx
import { useState } from 'react';
import { AuthLayout, ResetPasswordForm } from '@sckyzo/cosmos-react';

export function ResetPasswordPage() {
  const [email, setEmail] = useState<string>();
  const send = (address: string) =>
    fetch('/api/password-reset', { method: 'POST', body: JSON.stringify({ email: address }) });
  return (
    <AuthLayout subtitle="Reset your password">
      <ResetPasswordForm
        onSubmit={async (address) => {
          await send(address);
          setEmail(address);
        }}
        sent={email !== undefined}
        sentEmail={email}
        onResend={() => email && send(email)}
        signInHref="/sign-in"
      />
    </AuthLayout>
  );
}
```

[Examples/Auth/Reset Password Form in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-reset-password-form--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(email: string) => void \| Promise<void>` | **required** | Called with the e-mail typed when the form is sent. The confirmation shows once the app sets `sent`. |
| `signInHref` | `string` | – | Where the "Back to sign in" link goes, in both views. No link when omitted. |
| `sent` | `boolean` | `false` | Switch to the post-submit confirmation view. Default `false`. When it changes, the focus goes to the heading of the new view, since the button that was pressed is gone with the old one; focus the person had moved elsewhere on the page stays there. |
| `sentEmail` | `string` | – | Email displayed in the `sent` view. Falls back to the form's last value. |
| `loading` | `boolean` | `false` | Shows a spinner in the button and disables the field, while the request runs. In the `sent` view, the resend button. |
| `error` | `string` | – | What went wrong, in a banner above the field. The `sent` view does not show it. |
| `title` | `string` | `labels.title`\* | The title. Default `labels.title`. |
| `description` | `string` | `labels.description`\* | The line under the title. Default `labels.description`. |
| `onResend` | `() => void` | – | Resend handler in the `sent` view. Hidden if not provided. |
| `resendCooldown` | `number` | `0` | Seconds the resend button waits before it can be pressed again, from the moment the `sent` view shows (the e-mail was just sent) and from each press. Default `0`: no wait. While it waits the button is `aria-disabled` and keeps focus, the countdown is its description, and a polite status says when a new link went out and when the wait is over. The server stays the authority: this view does not show `error`, so say its refusal (a 429) beside the form. |
| `labels` | `Partial<ResetPasswordFormLabels>` | – | The texts it writes, over `LabelsProvider`'s `resetPasswordForm` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ResetPasswordFormLabels`](#resetpasswordformlabels-type).

### ResetPasswordFormLabels (type)

The words of the form, of the `sent` view and of its resend wait.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `resent` | `string` | `'We sent you a new link.'` | Said when a press sends again, and shown until the wait ends. Default `We sent you a new link.` |
| `ready` | `string` | `'You can request a new link.'` | Said once, when the wait ends and the button works again. Default `You can request a new link.` |
| `availableIn` | `(seconds: number) => string` | `available in 0:30` | What the button is waiting for, as its description. Default `available in 0:30`. |
| `title` | `string` | `'Reset your password'` | The title of the form when the host gives no `title`. Default `Reset your password`. |
| `description` | `string` | `'Enter your email and we’ll send you a link to reset your password.'` | The line under it when the host gives no `description`. Default `Enter your email and we’ll send you a link to reset your password.` |
| `email` | `string` | `'Email'` | Label of the email field. Default `Email`. |
| `emailPlaceholder` | `string` | `'john@example.com'` | Placeholder of the email field. Default `john@example.com`. |
| `submit` | `string` | `'Send reset link'` | The submit button. Default `Send reset link`. |
| `signIn` | `string` | `'Back to sign in'` | The link back to the sign-in page. Default `Back to sign in`. |
| `sentTitle` | `string` | `'Check your inbox'` | `sent`: the title. Default `Check your inbox`. |
| `sentDescription` | `(email: ReactNode) => ReactNode` | `We've sent a reset link to a@b.co. The link expires in 1 hour.` | `sent`: the line under it; `email` is the address, already isolated for right to left. Default `We've sent a reset link to a@b.co. The link expires in 1 hour.` |
| `resend` | `string` | `'Resend'` | `sent`: the resend button, shown with `onResend`. Default `Resend`. |

## SignInForm

A sign-in page. `onSubmit` may return a promise: the button waits for it. Say what went wrong in `error`.

```tsx
import { useState } from 'react';
import { AuthLayout, SignInForm } from '@sckyzo/cosmos-react';

export function SignInPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Sign in to your cluster">
      <SignInForm
        onSubmit={async ({ email, password, remember }) => {
          const response = await fetch('/api/session', {
            method: 'POST',
            body: JSON.stringify({ email, password, remember }),
          });
          if (response.ok) location.assign('/');
          else setError('The email or the password is not right.');
        }}
        error={error}
        onForgotPassword={() => location.assign('/reset-password')}
        signUpHref="/sign-up"
      />
    </AuthLayout>
  );
}
```

[Examples/Auth/Sign In Form in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-sign-in-form--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(values: SignInFormValues) => void \| Promise<void>` | **required** | Called with the values when the form is sent. The browser checks them first: no field left empty, an e-mail that looks like one. |
| `onForgotPassword` | `() => void` | – | Called by the "Forgot password?" button, which is only there when this is given. |
| `signUpHref` | `string` | – | Sign-up CTA target (router link href). Hidden if not provided. |
| `showEmail` | `boolean` | `true` | Show the e-mail field. Default `true`. Without it, `onSubmit` gets an empty `email`. |
| `showRemember` | `boolean` | `true` | Show the "Keep me signed in" box. Default `true`. Without it, `remember` is `false`. |
| `title` | `string` | `labels.title`\* | The title. Default `labels.title`. |
| `description` | `string` | `labels.description`\* | The line under the title. Default `labels.description`. |
| `labels` | `Partial<SignInFormLabels>` | – | The texts it writes, over `LabelsProvider`'s `signInForm` and the English defaults. |
| `loading` | `boolean` | `false` | Shows a spinner in the button and disables the fields, while the request runs. |
| `error` | `string` | – | What went wrong, in a banner above the fields. |
| `extraTop` | `ReactNode` | – | Slot rendered above the form (e.g. social provider buttons). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`SignInFormValues`](#signinformvalues-type), [`SignInFormLabels`](#signinformlabels-type).

### SignInFormValues (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `email` | `string` | **required** | The e-mail typed, `''` with `showEmail={false}`. |
| `password` | `string` | **required** | The password typed. |
| `remember` | `boolean` | **required** | Whether "Keep me signed in" is checked, `false` with `showRemember={false}`. |

### SignInFormLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Sign in'` | The title when the host gives no `title`. Default `Sign in`. |
| `description` | `string` | `'Welcome back — enter your credentials below.'` | The line under it when the host gives no `description`. Default `Welcome back — enter your credentials below.` |
| `email` | `string` | `'Email'` | Label of the email field. Default `Email`. |
| `emailPlaceholder` | `string` | `'john@example.com'` | Placeholder of the email field. Default `john@example.com`. |
| `password` | `string` | `'Password'` | Label of the password field. Default `Password`. |
| `remember` | `string` | `'Keep me signed in'` | Label of the checkbox. Default `Keep me signed in`. |
| `forgot` | `string` | `'Forgot password?'` | The link that asks for a new password, shown with `onForgotPassword`. Default `Forgot password?` |
| `submit` | `string` | `'Sign in'` | The submit button. Default `Sign in`. |
| `noAccount` | `string` | `'No account?'` | The words before the sign-up link, shown with `signUpHref`. Default `No account?` |
| `signUp` | `string` | `'Create one'` | The sign-up link. Default `Create one`. |

## SignUpForm

An account page, with the rules of the password under its field.

```tsx
import { useState } from 'react';
import { AuthLayout, SignUpForm } from '@sckyzo/cosmos-react';

export function SignUpPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Create your account">
      <SignUpForm
        onSubmit={async (values) => {
          const response = await fetch('/api/accounts', {
            method: 'POST',
            body: JSON.stringify(values),
          });
          if (!response.ok) setError('This email already has an account.');
        }}
        error={error}
        rules={(password) => [
          { id: 'length', label: '12 characters at least', ok: password.length >= 12 },
          { id: 'digit', label: 'A digit', ok: /\d/.test(password) },
        ]}
        signInHref="/sign-in"
        termsHref="/terms"
        privacyHref="/privacy"
      />
    </AuthLayout>
  );
}
```

[Examples/Auth/Sign Up Form in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-sign-up-form--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(values: SignUpFormValues) => void \| Promise<void>` | **required** | Called with the values when the form is sent: every field filled, the terms accepted and, with `showPolicy`, the `rules` met. |
| `signInHref` | `string` | – | Where the "Sign in" link under the form goes. No link when omitted. |
| `termsHref` | `string` | `'#'` | Where the link to the terms goes. Give it: the default leads nowhere. |
| `privacyHref` | `string` | `'#'` | Where the link to the privacy policy goes. Give it: the default leads nowhere. |
| `showPolicy` | `boolean` | `true` | Show PasswordPolicyChecker live below the password field. Default `true`. |
| `rules` | `(password: string) => PasswordRule[]` | `defaultPasswordRules`\* | The password policy: what the rules say of a password. Default `defaultPasswordRules`. They are listed once something is typed and keep the form closed until they all hold, unless `showPolicy` is `false`. |
| `strength` | `(password: string) => number` | – | Scores a password from 0 to 4 (zxcvbn's scale). Given, a `PasswordStrengthMeter` shows under the field once something is typed. Cosmos bundles no estimator: see the docs. |
| `loading` | `boolean` | `false` | Shows a spinner in the button and disables the fields, while the request runs. |
| `error` | `string` | – | What went wrong, in a banner above the fields. |
| `title` | `string` | `labels.title`\* | The title. Default `labels.title`. |
| `description` | `string` | `labels.description`\* | The line under the title. Default `labels.description`. |
| `labels` | `Partial<SignUpFormLabels>` | – | The texts it writes, over `LabelsProvider`'s `signUpForm` and the English defaults. |
| `extraTop` | `ReactNode` | – | Slot rendered above the form (e.g. social provider buttons). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`SignUpFormValues`](#signupformvalues-type), [`SignUpFormLabels`](#signupformlabels-type), [`PasswordRule`](forms.md#passwordrule-type).

### SignUpFormValues (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `firstName` | `string` | **required** | The first name typed. |
| `lastName` | `string` | **required** | The last name typed. |
| `email` | `string` | **required** | The e-mail typed. |
| `password` | `string` | **required** | The password typed. |
| `agreedToTerms` | `boolean` | **required** | Whether the terms are accepted. Always `true`: the form is not sent without it. |

### SignUpFormLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Create your account'` | The title when the host gives no `title`. Default `Create your account`. |
| `description` | `string` | `'A few details to get you started.'` | The line under it when the host gives no `description`. Default `A few details to get you started.` |
| `firstName` | `string` | `'First name'` | Label of the first name field. Default `First name`. |
| `firstNamePlaceholder` | `string` | `'John'` | Placeholder of the first name field. Default `John`. |
| `lastName` | `string` | `'Last name'` | Label of the last name field. Default `Last name`. |
| `lastNamePlaceholder` | `string` | `'Doe'` | Placeholder of the last name field. Default `Doe`. |
| `email` | `string` | `'Email'` | Label of the email field. Default `Email`. |
| `emailPlaceholder` | `string` | `'john@example.com'` | Placeholder of the email field. Default `john@example.com`. |
| `password` | `string` | `'Password'` | Label of the password field. Default `Password`. |
| `terms` | `string` | `'terms'` | The text of the link to the terms. Default `terms`. |
| `privacy` | `string` | `'privacy policy'` | The text of the link to the privacy policy. Default `privacy policy`. |
| `agree` | `(terms: ReactNode, privacy: ReactNode) => ReactNode` | `I agree to the terms and privacy policy.` | The checkbox's sentence, round the two links, already drawn. Default `I agree to the terms and privacy policy.` |
| `submit` | `string` | `'Create account'` | The submit button. Default `Create account`. |
| `haveAccount` | `string` | `'Already have an account?'` | The words before the sign-in link, shown with `signInHref`. Default `Already have an account?` |
| `signIn` | `string` | `'Sign in'` | The sign-in link. Default `Sign in`. |

## SocialAuthButtons

Sign in through another account, above the form with a password. `loading` names the one waiting.

```tsx
import { useState } from 'react';
import { SocialAuthButtons, type SocialProvider } from '@sckyzo/cosmos-react';

export function SignInWith({ signIn }: { signIn?: (provider: SocialProvider) => void }) {
  const [waiting, setWaiting] = useState<SocialProvider | null>(null);
  return (
    <SocialAuthButtons
      providers={['google', 'github']}
      loading={waiting}
      onProviderClick={(provider) => {
        setWaiting(provider);
        signIn?.(provider);
      }}
    />
  );
}
```

[Examples/Auth/Social Auth Buttons in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-social-auth-buttons--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `providers` | `SocialProvider[]` | **required** | The providers offered, one button each, in this order. Nothing is drawn for an empty list. |
| `onProviderClick` | `(provider: SocialProvider) => void` | **required** | Called with the provider of the button clicked, to start its sign-in. |
| `loading` | `'google'`, `'github'`, `'x'`, `'facebook'`, `'apple'`, `'microsoft'`, `null` | – | Provider currently loading (shows spinner + disables all buttons). |
| `divider` | `boolean` | `true` | Draws a divider between the buttons and the form: `labels.divider`. Default `true`. |
| `layout` | `'stacked'`, `'grid'` | `'stacked'` | `stacked` (1 per row) or `grid` (2 cols). Default `stacked`. |
| `labels` | `Partial<SocialAuthButtonsLabels>` | – | The texts it writes, over `LabelsProvider`'s `socialAuthButtons` and the English defaults. |
| `position` | `'above'`, `'below'` | `'above'` | Where the buttons are around the form, for the side of the divider: `above` puts it under them, `below` over them. Put the component itself above or below the form. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`SocialProvider`](#socialprovider-type), [`SocialAuthButtonsLabels`](#socialauthbuttonslabels-type).

### SocialProvider (type)

```ts
type SocialProvider = 'google' | 'github' | 'x' | 'facebook' | 'apple' | 'microsoft';
```

### SocialAuthButtonsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `continueWith` | `(name: string) => string` | `Continue with Google` | The name and text of a provider's button; `name` is the provider's, `Google`. Default `Continue with Google`. |
| `divider` | `string` | `'OR continue with'` | The line of the divider. Default `OR continue with`. |

## TwoStepVerificationForm

The second step of a sign-in: a code from an app or a message, or a backup code.

```tsx
import { useState } from 'react';
import { AuthLayout, TwoStepVerificationForm } from '@sckyzo/cosmos-react';

export function VerificationPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Two-step verification">
      <TwoStepVerificationForm
        sentTo="+33 6 •• •• •• 42"
        backupCode
        onSubmit={async (code, method) => {
          const response = await fetch('/api/session/verify', {
            method: 'POST',
            body: JSON.stringify({ code, method }),
          });
          if (response.ok) location.assign('/');
          else setError('This code is not valid.');
        }}
        error={error}
        onResend={() => fetch('/api/session/code', { method: 'POST' })}
        cancelHref="/sign-in"
      />
    </AuthLayout>
  );
}
```

[Examples/Auth/Two Step Verification Form in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-two-step-verification-form--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(code: string, method: TwoStepMethod) => void \| Promise<void>` | **required** | Called with the code and the method it was typed for. The `backup` code is passed as typed, trimmed: no length or format is checked, the host's server says if it is good. |
| `onResend` | `() => void` | – | Called by the resend button of the code entry, which is only there when this is given. |
| `resendCooldown` | `number` | `0` | Seconds the resend button waits before it can be pressed again, from the moment the form shows (a code was just sent) and from each press. Default `0`: no wait. While it waits the button is `aria-disabled` and keeps focus, the countdown is its description, and a polite status says when a new code went out and when the wait is over. The server stays the authority: show its refusal (a 429) through `error`. |
| `backupCode` | `boolean` | `false` | Offer the link that switches to the backup-code entry, and back. Default `false`. |
| `method` | `'code'`, `'backup'` | `'code'`\* | The entry shown: the verification `code` (default) or a `backup` code. Set it, with `onMethodChange`, to own it; the link asks, the host answers. |
| `defaultMethod` | `'code'`, `'backup'` | `'code'` | The entry shown first, while uncontrolled. Default `code`. |
| `onMethodChange` | `(method: TwoStepMethod) => void` | – | Called with the entry to move to, when the link of `backupCode` is pressed. |
| `labels` | `Partial<TwoStepVerificationLabels>` | – | The texts it writes (the backup entry, the resend wait, the lines of the form), over `LabelsProvider`'s `twoStepVerificationForm` and the English defaults. |
| `sentTo` | `string` | – | Email/phone where the code was sent — shown in the description. |
| `length` | `number` | `6` | How many characters the verification code has, one cell each. |
| `loading` | `boolean` | `false` | Shows a spinner in the button and disables the entry, while the code is being checked. |
| `error` | `string` | – | What went wrong: a banner above the cells, or under the field on the backup entry, where it should not say if the code was already used. |
| `autoSubmit` | `boolean` | `true` | `code` only: trigger onSubmit automatically when the user fills the last cell. Default `true`. |
| `cancelHref` | `string` | – | Where the "Back to sign in" link goes. No link when omitted. |
| `title` | `string` | `labels.title`\* | The title of the code entry. Default `labels.title`. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`TwoStepMethod`](#twostepmethod-type), [`TwoStepVerificationLabels`](#twostepverificationlabels-type).

### TwoStepMethod (type)

How the person proves who they are: the verification `code`, or a `backup` code they saved.

```ts
type TwoStepMethod = 'code' | 'backup';
```

### TwoStepVerificationLabels (type)

The words of the form, of the backup entry and of the resend wait.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `resent` | `string` | `'We sent you a new code.'` | Said when a press sends again, and shown until the wait ends. Default `We sent you a new link.` |
| `ready` | `string` | `'You can request a new code.'` | Said once, when the wait ends and the button works again. Default `You can request a new link.` |
| `availableIn` | `(seconds: number) => string` | `available in 0:30` | What the button is waiting for, as its description. Default `available in 0:30`. |
| `title` | `string` | `'Two-step verification'` | The title of the code entry when the host gives no `title`. Default `Two-step verification`. |
| `sentTo` | `(length: number, to: ReactNode) => ReactNode` | `Enter the 6-digit code we sent to a@b.co.` | The line under it; `to` is where the code was sent, already isolated for right to left. Default `Enter the 6-digit code we sent to a@b.co.` |
| `authenticator` | `(length: number) => string` | `Enter the 6-digit verification code from your authenticator app.` | The line under it when the host gives no `sentTo`. Default `Enter the 6-digit verification code from your authenticator app.` |
| `submit` | `string` | `'Verify my account'` | The submit button. Default `Verify my account`. |
| `noCode` | `string` | `'Didn't get a code?'` | The words before the resend button, shown with `onResend`. Default `Didn't get a code?` |
| `resend` | `string` | `'Resend code'` | The resend button. Default `Resend code`. |
| `useBackupCode` | `string` | `'Use a backup code'` | The link to the backup entry. Default `Use a backup code`. |
| `useVerificationCode` | `string` | `'Use a verification code instead'` | The link back to the verification code. Default `Use a verification code instead`. |
| `backupTitle` | `string` | `'Use a backup code'` | Title of the backup entry. Default `Use a backup code`. |
| `backupDescription` | `string` | `'Enter one of the codes you saved when you turned on two-step verification. Each code works once.'` | Description of the backup entry. Default `Enter one of the codes you saved when you turned on two-step verification. Each code works once.` |
| `backupField` | `string` | `'Backup code'` | Label of the backup field. Default `Backup code`. |
| `cancel` | `string` | `'Back to sign in'` | The link back to the sign-in page, shown with `cancelHref`. Default `Back to sign in`. |
