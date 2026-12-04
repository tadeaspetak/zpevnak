#!/usr/bin/env bash
# Builds the current commit on Cloud Build and deploys it to Cloud Run:
#   yarn deploy
# Runs under the repo's own gcloud configuration, never the machine's default.
set -euo pipefail
export CLOUDSDK_ACTIVE_CONFIG_NAME=zpevnak

PROJECT=zpevnak
REGION=europe-west4 # Cloud Run custom domains aren't offered in europe-west3
SERVICE=zpevnak
# The app's one address, as the app itself has it (src/shared/urls.ts, D140): emails link there.
URL=$(node --input-type=module -e "import { PRODUCTION_ORIGIN } from './src/shared/urls.ts'; console.log(PRODUCTION_ORIGIN)")

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit first: a deploy is always one commit, so it can be found again." >&2
  exit 1
fi
SHA=$(git rev-parse --short HEAD)
IMAGE="$REGION-docker.pkg.dev/$PROJECT/zpevnak/app:$SHA"

if ! gcloud artifacts docker images describe "$IMAGE" >/dev/null 2>&1; then
  gcloud builds submit --region="$REGION" --tag "$IMAGE" .
fi

# At most 2 instances: the hard cap on what this can cost (the budget only warns).
gcloud run deploy "$SERVICE" \
  --image "$IMAGE" \
  --region "$REGION" \
  --service-account "zpevnak-run@$PROJECT.iam.gserviceaccount.com" \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 2 \
  --cpu 1 \
  --memory 512Mi \
  --cpu-boost \
  --set-secrets "DATABASE_URL=database-url:latest,RESEND_API_KEY=resend-api-key:latest" \
  --set-env-vars "^|^APP_URL=$URL|EMAIL_FROM=Zpěvňák <noreply@${URL#https://}>"

# Keeps an instance warm between visits: a cold start is ~3 s, a ping costs nothing (D164).
# Cloud Scheduler's 3 free jobs are per billing account, shared with lafanka. /health never
# touches the database, so Neon still sleeps.
if ! gcloud scheduler jobs describe zpevnak-keep-warm --location="$REGION" >/dev/null 2>&1; then
  gcloud scheduler jobs create http zpevnak-keep-warm \
    --location="$REGION" --schedule='*/5 * * * *' --time-zone=Europe/Prague \
    --uri="$URL/health" --http-method=GET --attempt-deadline=30s
fi

echo "Deployed $SHA. $URL"
