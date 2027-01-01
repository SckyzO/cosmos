# Examples: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Examples group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../examples.md).

## NewPasswordFormLabels (type)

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

## ResetPasswordFormLabels (type)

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

## SignInFormLabels (type)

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

## SignUpFormLabels (type)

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

## SocialAuthButtonsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `continueWith` | `(name: string) => string` | `Continue with Google` | The name and text of a provider's button; `name` is the provider's, `Google`. Default `Continue with Google`. |
| `divider` | `string` | `'OR continue with'` | The line of the divider. Default `OR continue with`. |

## TwoStepVerificationLabels (type)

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
