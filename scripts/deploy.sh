#!/usr/bin/env bash
# Puts Haq online on Google Cloud Run. It creates a public website and can cost money.
# Usage: npm run deploy -- YOUR_PROJECT_ID
set -euo pipefail
cd "$(dirname "$0")/.."

REGION=asia-south1
SECRET=haq-gemini-key
FORBIDDEN_PROJECT=app-911-ut-bo54
PROJECT=${1:-}
IDENTITY="haq-run@$PROJECT.iam.gserviceaccount.com"

stop() { printf '\nStopped: %s\n' "$1" >&2; exit 1; }
# Haq has its own gcloud settings, so the computer's usual account and project are never used.
cloud() { env -u CLOUDSDK_CORE_ACCOUNT -u CLOUDSDK_CORE_PROJECT gcloud "$@" --configuration haq --project "$PROJECT" --quiet; }

[ -n "$PROJECT" ] || stop "add your project ID, for example: npm run deploy -- my-haq-project"
[ "$PROJECT" != "$FORBIDDEN_PROJECT" ] || stop "Haq must never use the project $FORBIDDEN_PROJECT."
ACCOUNT=$(gcloud config get-value account --configuration haq 2>/dev/null) || true
[ -n "$ACCOUNT" ] || stop "sign in for Haq first. See 'Deploy to Cloud Run' in README.md."
[ -z "$(git status --porcelain)" ] || stop "some changes are not committed. Commit them first."
node --no-warnings --env-file-if-exists=.env.local -e 'process.exit(process.env.GEMINI_API_KEY ? 0 : 1)' 2>/dev/null || stop "no Gemini key in .env.local."

cat <<TEXT

This puts Haq on the public internet.
  Google account: $ACCOUNT
  Project:        $PROJECT
  Place:          Mumbai ($REGION)
  Limits:         at most 2 running copies, and none while nobody uses it
It stores the Gemini key from .env.local in Google Secret Manager.

The key must have billing turned on. On the free tier, Google may use people's papers to
improve its products, and the privacy notice in Haq would not be true.

TEXT
read -r -p "Is billing turned on for the Gemini key? Type yes: " PAID
[ "$PAID" = yes ] || stop "nothing was changed."
read -r -p "Type the project ID again to go online: " CONFIRMED
[ "$CONFIRMED" = "$PROJECT" ] || stop "nothing was changed."

echo "1/4 Checking the code"
# One per line, because "set -e" ignores a failure inside a line joined with &&.
npm run -s lint
npm run -s typecheck
npm test -- --reporter=dot

echo "2/4 Preparing the project"
cloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
NUMBER=$(cloud projects describe "$PROJECT" --format 'value(projectNumber)')
cloud projects add-iam-policy-binding "$PROJECT" --member "serviceAccount:$NUMBER-compute@developer.gserviceaccount.com" --role roles/run.builder --condition None >/dev/null
IS_NEW=
if ! cloud iam service-accounts describe "$IDENTITY" >/dev/null 2>&1; then
  cloud iam service-accounts create haq-run --display-name "Haq service"
  IS_NEW=yes
fi
if ! cloud secrets describe "$SECRET" >/dev/null 2>&1; then
  node --no-warnings --env-file=.env.local -e 'process.stdout.write(process.env.GEMINI_API_KEY)' |
    cloud secrets create "$SECRET" --replication-policy automatic --data-file=-
  IS_NEW=yes
fi
# Google needs a few minutes before new accounts and permissions work everywhere.
[ -z "$IS_NEW" ] || sleep "${HAQ_WAIT_SECONDS:-120}"
cloud secrets add-iam-policy-binding "$SECRET" --member "serviceAccount:$IDENTITY" --role roles/secretmanager.secretAccessor >/dev/null
VERSION=$(cloud secrets versions list "$SECRET" --filter 'state:enabled' --sort-by '~createTime' --limit 1 --format 'value(name)')
[ -n "$VERSION" ] || stop "the stored Gemini key has no working version."

echo "3/4 Building and going online. This takes a few minutes"
cloud run deploy haq --source . --region "$REGION" --service-account "$IDENTITY" \
  --set-secrets "GEMINI_API_KEY=$SECRET:${VERSION##*/}" --memory 1Gi --concurrency 20 \
  --min-instances 0 --max-instances 2 --timeout 90 --allow-unauthenticated

echo "4/4 Checking the website"
URL=$(cloud run services describe haq --region "$REGION" --format 'value(status.url)')
curl --fail --silent --show-error --max-time 60 "$URL/api/health" || stop "Haq is online at $URL, but its health check failed. See 'Roll back' in README.md."
printf '\n\nHaq is online. Open this on your phone:\n%s\n' "$URL"
