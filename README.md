# Resonance Dubbing Lab

## Firebase authentication setup

This project uses Next.js App Router (rather than Vite or React Router). Firebase's web SDK is initialized in `lib/firebase.tsx`; the requested `VITE_FIREBASE_*` public configuration names are made available in the Next.js client bundle by `next.config.mjs`. Set all six values from your Firebase project in `.env.local`, then restart the Next.js server. Enable Google under Firebase Authentication > Sign-in method and add each deployment hostname under Authorized domains. Deploy `firestore.rules` with the Firebase CLI or Firebase Console before using sign-in. These rules let each authenticated user read and update only their own `users/{uid}` profile. Firebase web configuration is public; do not put service-account credentials or server secrets in these variables.

Install the Firebase client SDK with `pnpm add firebase` if it is not already present in your install.

## Studio account isolation

The current Studio does not store project/job data in Firestore. It stores account sessions, credit activity, and dubbing jobs in Prisma/SQLite; Firestore is currently used only for `users/{uid}` profiles. Studio API requests now send the Firebase Auth ID token, which the server verifies, and the verified UID owns one Prisma `Session`. Every Studio API read/write scopes access through that UID. The Admin SDK is server-only and verifies tokens using the Firebase project ID and Google's published signing keys; no service-account key is put in the browser.

After pulling this change, run `pnpm db:generate` and `pnpm db:deploy` to add the nullable, unique `Session.userId` field. Apply the migration to the same SQLite database configured by `DATABASE_URL`. Existing sessions/jobs have no verified owner, so remain unassigned and are not shown to any account; only manually verified ownership should be migrated. New signed-in users receive an isolated session. Do not add `userId` to a client form as an ownership mechanism; the server derives it from the verified Firebase token.

Studio uploads are submitted through the existing server endpoint and sent to Sarvam using its signed upload URL; there is no Firebase Storage bucket path to change. The Firestore rules permit users to access only their own profile and deny other direct client Firestore access. If Studio records are moved to Firestore later, create owner-scoped rules for those collections before enabling client reads/writes.

Resonance Dubbing Lab is a video dubbing SaaS built with Next.js 14, TypeScript, Tailwind CSS, Prisma, SQLite, FFmpeg, and Sarvam AI.

It provides an enterprise landing page and an authenticated studio where each Firebase account receives its own session and initial credits, uploads a video, configures the language and voice, follows live dubbing progress, compares the source and localized result, and downloads the Sarvam export.

## Important security step

An API key was pasted into the original chat. Treat that key as compromised: delete it in the Sarvam dashboard and generate a new one before running this project. Never reuse the pasted key. The application reads only `SARVAM_API_KEY` from the server environment and never exposes it to browser code.

## Sarvam integration

The implementation follows the current dedicated Content Studio Dubbing API:

1. `POST https://api.sarvam.ai/dubbing/jobs`
2. `PUT` the raw video to the returned signed `upload_url`
3. `POST /dubbing/jobs/{job_id}/start`
4. Poll `GET /dubbing/jobs/{job_id}/live-status`
5. Poll `GET /dubbing/jobs/{job_id}/export-status?limit=100` and use the completed, non-stale video export

Authentication uses the documented `api-subscription-key` header. The signed upload request deliberately does not include the API key.

When the user selects source-language auto-detection, Resonance uses FFmpeg to extract a maximum 25-second mono sample and calls the current `POST /speech-to-text` endpoint with `saaras:v3` and `language_code=unknown`. The detected BCP-47 code is then supplied to the dedicated dubbing job. All actual dubbing remains in Sarvam’s dedicated job pipeline.

## Requirements

- Node.js 18.17 or newer
- pnpm (recommended), npm, or yarn
- FFmpeg and ffprobe available on `PATH`
- yt-dlp available on `PATH` for YouTube links
- A Sarvam AI API key with access to the Dubbing API

On macOS with Homebrew:

```bash
brew install ffmpeg
```

## Local setup

```bash
cp .env.example .env
```

Open `.env` and set a newly rotated Sarvam key plus the Firebase web configuration values from Firebase Console > Project settings > Your apps:

```dotenv
SARVAM_API_KEY="your-new-key"
DATABASE_URL="file:./dev.db"
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_STORAGE_BUCKET="..."
VITE_FIREBASE_MESSAGING_SENDER_ID="..."
VITE_FIREBASE_APP_ID="..."
```

Then install, create the SQLite database, and start the app:

```bash
pnpm install
pnpm db:generate
pnpm db:deploy
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The studio is at [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

## Docker and GitHub Actions deployment to Cloud Run

The Dockerfile builds the Next.js app and Prisma Client on Node 22/Debian, includes FFmpeg, ffprobe, and yt-dlp, runs the checked-in Prisma migrations on container startup, and listens on Cloud Run's injected `PORT`. Firebase web config is passed as Docker build args because this project inlines those public values into its Next.js client bundle. The Sarvam API key is read at runtime from Secret Manager, never passed as a build argument.

The workflow `.github/workflows/deploy-cloud-run.yml` builds and pushes an amd64 image to Artifact Registry when `main` is updated, then deploys it to Cloud Run. Before enabling it:

1. Enable Cloud Run, Artifact Registry, Secret Manager, and IAM Credentials APIs; create an Artifact Registry Docker repository.
2. Configure GitHub Workload Identity Federation restricted to this repository and the deploy workflow. Grant its deploy service account Artifact Registry Writer, Cloud Run Admin, and Service Account User on the runtime service account.
3. Create a Cloud Run runtime service account. Grant it Secret Manager Secret Accessor on a Secret Manager secret named `sarvam-api-key` containing the Sarvam key.
4. Add GitHub repository variable `GCP_PROJECT_ID`, `GCP_DEPLOY_SERVICE_ACCOUNT`, `CLOUD_RUN_RUNTIME_SERVICE_ACCOUNT`, `NEXT_PUBLIC_SITE_URL`, and the six `VITE_FIREBASE_*` values. Optionally set `GCP_REGION` (defaults to `asia-south1`), `GAR_REPOSITORY` (defaults to `cloud-run`), and `CLOUD_RUN_SERVICE` (defaults to `resonance-dubbing-lab`). Add repository secret `GCP_WORKLOAD_IDENTITY_PROVIDER` with the full provider resource name.
5. Push to `main` or run the workflow manually.

**SQLite on Cloud Run is suitable only for a temporary demo.** The workflow sets `DATABASE_URL=file:/tmp/resonance/dev.db` and caps the service at one instance, but Cloud Run's writable filesystem is memory-backed and is discarded when an instance stops. A restart or revision change can lose sessions, credits, and jobs. For durable production deployment, move Prisma to PostgreSQL (for example Cloud SQL) before using this workflow for real user data; do not mount a shared SQLite database from Cloud Storage. Cloud Run's [container contract](https://docs.cloud.google.com/run/docs/container-contract) documents the injected port and ephemeral filesystem behavior.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `SARVAM_API_KEY` | none | Server-only Sarvam API subscription key |
| `SARVAM_DUBBING_BASE_URL` | `https://api.sarvam.ai/dubbing` | Current dedicated dubbing base URL |
| `DATABASE_URL` | `file:./dev.db` | Prisma SQLite connection |
| `INITIAL_GUEST_CREDITS` | `100` | Credit grant for a new guest session |
| `DEMO_UPLOAD_LIMIT_MB` | `50` | Local upload cap |
| `SARVAM_DISABLE_WATERMARK` | `false` | Requests watermark-free export when enabled for the Sarvam account |
| `FFMPEG_PATH` | `ffmpeg` | FFmpeg binary or absolute path |
| `FFPROBE_PATH` | `ffprobe` | ffprobe binary or absolute path |
| `YTDLP_PATH` | `yt-dlp` | yt-dlp binary or absolute path used to inspect and fetch YouTube videos |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Public origin used for canonical SEO links |

## Product billing vs. Sarvam billing

Resonance uses the requested product price of 100 credits per started minute, where 1 credit = ₹1. This is independent of Sarvam’s upstream API billing, which its current docs describe as per whole second and per target language. Update `PRODUCT_CREDITS_PER_MINUTE` in `lib/config.ts` if your retail pricing changes.

Credits are reserved atomically when a job starts. If job creation, upload, start, or export fails, the status flow returns the credits exactly once and records the refund in the ledger.

## Useful commands

```bash
pnpm dev          # localhost:3000
pnpm build        # production build
pnpm start        # serve the production build
pnpm db:studio    # inspect local sessions, jobs, and credits
pnpm db:migrate   # create a new development migration
```

## Local-demo boundaries

- Mock top-ups do not collect payment.
- Authenticated sessions, credits, and dubbing jobs are stored in SQLite and scoped to the verified Firebase Auth UID.
- Video bytes are kept only in a temporary directory during validation and upload, then deleted.
- Public YouTube video links can be used when you have permission to process the content. The app fetches the video through yt-dlp into a temporary directory, applies the same 50 MB local limit, and deletes it after upload.
- Sarvam export links are signed and time-limited; the app refreshes them through `export-status` while polling rather than treating them as permanent assets.
- The included SQLite setup is appropriate for a single local server. A horizontally scaled deployment should use a transactional production database, object storage, background workers, and authenticated accounts.
