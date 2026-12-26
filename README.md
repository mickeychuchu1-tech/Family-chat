# Family Chat

A warm, family-first chat app. This first milestone contains the complete
authentication flow, built with **React 19**, **Vite**, **React Router** and
**Tailwind CSS v4**.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

> Windows tip: if PowerShell blocks `npm`, run `npm.cmd run dev` instead.

## Screens

| Route              | What it does                                                        |
| ------------------ | ------------------------------------------------------------------- |
| `/signup`          | First/last name, email, phone, optional country, password + terms   |
| `/login`           | Email and password                                                  |
| `/forgot-password` | Enter your email, then get a "check your email" confirmation        |
| `/reset-password`  | Choose a new password (reached from the reset link)                 |
| `/chat`            | Protected placeholder shown after signing in                        |

## Try the flow

1. Open `/signup` and create an account — you are signed in automatically and
   land on `/chat`.
2. Sign out, then open **Forgot password?** on the login screen.
3. Enter the same email. Since this is a demo, no email is sent — click
   **Continue to reset password** to follow the simulated link.
4. Set a new password, log in with it, and refresh the page to confirm the
   session persists.

## Project structure

```
src/
├── api/auth.js              # Mock auth service (sign up, login, resets)
├── context/AuthContext.jsx  # Session state + auth actions
├── components/              # AuthLayout, fields, buttons, password tools
├── pages/                   # SignUp, Login, ForgotPassword, ResetPassword, Chat
├── routes/ProtectedRoute.jsx
└── utils/                   # Validation rules + country data
```

## Important demo notes

- **This is not production auth.** Accounts and sessions are stored in
  `localStorage`, and passwords are stored in plain text. Replace
  `src/api/auth.js` with a real backend (Supabase, Firebase, Express, etc.)
  before shipping — the screens only depend on its function signatures.
- No emails are actually sent. The reset token is returned to the UI so you
  can continue the flow locally.
- Reset tokens expire after 15 minutes and are single-use.
- Sessions survive a page refresh and last until you sign out or clear
  browser storage.

## Next steps

- Real authentication backend + email verification
- Phone OTP verification
- Chat list and conversation UI
- Real-time messaging and presence
- Profile settings and avatars

## Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build
npm run preview  # preview the production build
```
