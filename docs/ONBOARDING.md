# Employee onboarding portal

- New hires: `/onboarding` (by invitation link only)
- HR and admin: `/onboarding/admin`

This repository is public. Never commit CRS documents, the library pack, or any key here. Documents, signed forms, and uploads are stored in the database, encrypted with AES-256-GCM.

## Environment variables (Vercel, Settings, Environment Variables)

| Name | Needed | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes, already set | File encryption keys are derived from it. Changing it makes stored files unreadable. |
| `ONBOARDING_ENCRYPTION_KEY` | Optional | A separate key, 32 random bytes in base64. New files use it; older files still open. Never remove it once used. |
| `OWNER_SETUP_CODE` | Optional | At least 12 characters. Backup way for the owner to get admin access if email is not working. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Drive | OAuth web client in the CRS Google Workspace, internal app, Drive API on, scope `drive.file`. |
| `RESEND_API_KEY`, `RESEND_EMAIL_DOMAIN` | For email | Password resets, owner sign-in code, and alerts when onboarding is complete or an item is sent back. |

Google redirect address: `https://<site>/api/onboarding/drive/callback`

Database tables are created automatically on first use.


Packets from the first version of the portal are read-only at `/admin/onboarding` (`lib/onboarding-v1`). They stay encrypted with a key derived from `BETTER_AUTH_SECRET` in Vercel Blob.

## Changing content

Steps are defined in `lib/onboarding/catalog.ts`, and courses with their quizzes in `lib/onboarding/training.ts`. An admin replaces any PDF under Document library; older versions are kept so signatures can be traced to the exact file signed.
