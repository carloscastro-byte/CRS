# Employee onboarding portal

- New hires: `/onboarding` (by invitation link only)
- HR and admin: `/onboarding/admin`

This repository is public. Never commit CRS documents, the library pack, or any key here. Documents, signed forms, and uploads are stored in the database, encrypted with AES-256-GCM.

## Environment variables (Vercel, Settings, Environment Variables)

| Name | Needed | Purpose |
| --- | --- | --- |
| `ONBOARDING_ENCRYPTION_KEY` | Yes | 32 random bytes, base64. `/onboarding/admin` can create one. Losing or changing it makes stored files unreadable. |
| `OWNER_SETUP_CODE` | Yes, once | At least 12 characters. The owner enters it at `/onboarding/admin` to get the admin role. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Drive | OAuth web client in the CRS Google Workspace, internal app, Drive API on, scope `drive.file`. |

Google redirect address: `https://<site>/api/onboarding/drive/callback`

Database tables are created automatically on first use.

## Changing content

Steps are defined in `lib/onboarding/catalog.ts`. An admin replaces any PDF under Document library; older versions are kept so signatures can be traced to the exact file signed.
