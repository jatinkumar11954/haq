---
name: release-haq
description: Deploys Haq to Cloud Run or rolls it back. Use only when the owner has asked for a deployment or rollback.
---

# Release Haq

Nothing has been deployed yet, so the first release will need care.

1. Run the `check-haq` skill. Stop if anything fails.
2. If a container engine is running, build and run the container as shown in README.md, and check `/api/health`. Otherwise Cloud Build makes the first real container build.
3. Ask the owner for the Google Cloud project. Never use `app-911-ut-bo54`.
4. Check with the owner that the Gemini key has billing turned on, and that `gcloud` has its own `haq` configuration signed in with their own account. This computer's usual account belongs to an employer and must not be used.
5. The owner runs `npm run deploy -- PROJECT_ID`. Do not answer its two questions for them. Say first what it creates and that it can cost money.
6. After the release, do the four checks in the README on a real phone.
7. To roll back, follow "Roll back" in README.md, after the owner agrees.

Report the web address, what you checked and what you could not check.
