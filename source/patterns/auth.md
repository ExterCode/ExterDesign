---
id: pattern/auth
title: Auth pattern
status: stable
version: 1.0.0
summary_en: Sign in, sign up, and account recovery with short, clear forms.
---

# Auth pattern
## Layout

```text
+--------------------------------------+
| externa.li/share                     |
|                                      |
| SIGN IN                              |
|                                      |
| EMAIL                                |
| [                                ]   |
| PASSWORD                             |
| [                                ]   |
|                                      |
| [ SIGN IN ]                          |
|                                      |
| [ forgot password? ]                 |
| [ create account ]                   |
+--------------------------------------+
```

## Components

- `form-field.md`
- `input.md`
- `button.md`
- `alert.md`
- `link.md`

## Rules

- One column, max `--ext-container-sm`.
- No social login unless the product supports it.
- No marketing panel next to the form.
- The form is usable with a password manager.
- The submit button is the primary action.
- Show password is a real toggle button.
- Do not disable paste.
- Do not prefill the password.

## Errors

```text
[!] SIGN IN FAILED
Email or password is incorrect.
```

- Use the same message for unknown email and wrong password.
- Rate limit with a generic message.
- Link the error to the fields with `aria-describedby`.
- Keep the email value after an error; clear the password.

## Accessibility

- Labels are visible.
- `autocomplete="email"` and `autocomplete="current-password"` or
  `new-password`.
- Error summary at the top for multiple errors.
- Focus the error summary after submit.
- Touch targets at least 44px.
- The page has a single `h1`.

## Security

- Always use HTTPS.
- Do not log credentials.
- Do not put secrets in the URL.
- Use a generic error for account enumeration.
- Set appropriate `autocomplete` and `inputmode`.
