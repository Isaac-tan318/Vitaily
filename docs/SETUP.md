# Vitaily Full Setup Runbook

This is the single setup document for the project.

Official deployment model:

- local: only the mobile app build on your Mac
- Azure: API, worker, database, queue, telemetry
- Cloudflare R2: media object storage

No local backend is part of the official flow.

Use this document from start to finish if you want:

- the mobile app running on your Mac
- the backend, database, storage, queue, and telemetry running in Azure
- real Google sign-in
- real Apple sign-in
- real OpenCV / MediaPipe / audio ML processing
- real OpenRouter LLM advisories

Everything below is the end-to-end setup path.

## 0. What You Are Setting Up

Local on your Mac:
- Expo React Native app
- iOS simulator and/or Android emulator
- Xcode native iOS build pipeline

Azure:
- Azure Container Registry
- Azure Container Apps environment
- Azure Container App for the API
- Azure Container Apps Job for the ML worker
- Azure Storage Account for queueing
- Queue for processing jobs
- Azure PostgreSQL Flexible Server
- Log Analytics
- Application Insights

External providers:
- Google OAuth
- Apple Sign In
- OpenRouter
- Cloudflare R2

Code paths:
- Mobile config: [/Users/jafanz/Documents/swyft/Vitaily/app.config.ts](/Users/jafanz/Documents/swyft/Vitaily/app.config.ts#L1)
- Google auth client: [/Users/jafanz/Documents/swyft/Vitaily/src/providers/SessionProvider.tsx](/Users/jafanz/Documents/swyft/Vitaily/src/providers/SessionProvider.tsx#L1)
- Azure infra: [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/main.bicep](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/main.bicep#L1)
- Azure parameters: [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1)

## 1. Decide These Values Once

Pick these values first and keep them identical everywhere:

- Bundle ID: `com.yourteam.vitaily`
- Android package: `com.yourteam.vitaily`
- Azure resource group: `vitaily-rg`
- Azure location: use a region your subscription allows
- Azure prefix: `vitaily`
- Postgres admin username: `vitailyadmin`
- Postgres admin password: choose your own
- JWT secret: a long random string
- Cloudflare account ID
- Cloudflare R2 access key ID
- Cloudflare R2 secret access key
- Cloudflare R2 bucket: `vitaily`

Recommended:
- use the same string for bundle ID and Android package
- do not use `com.vitaily.app` unless you actually own that identifier
- for Azure for Students, do not assume `southeastasia` will work; set `AZURE_LOCATION` to an allowed student-subscription region

## 2. Install the Required Tools on Your Mac

You need:

- Node.js and npm
- Xcode
- Azure CLI
- Java JDK for Android SHA-1 tooling
- Android Studio if you want Android emulator testing
- Expo / EAS CLI when needed

Install or verify:

```bash
node -v
npm -v
az version
```

If Azure CLI is missing:

```bash
brew install azure-cli
```

If EAS CLI is missing:

```bash
npm install -g eas-cli
```

## 3. Finish Xcode Setup

Make sure full Xcode is installed, then run:

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
```

Then:

1. Open Xcode once.
2. Accept any license prompts.
3. In Xcode Settings, install an iOS simulator runtime if none is installed.

Without this, `npm run ios:dev` will fail.

## 4. Install Project Dependencies

From the repo root:

```bash
npm install
```

You already have:

- `npm run dev`
- `npm run ios:dev`
- `npm run android:dev`
- `npm run deploy:azure`

## 5. Configure Google OAuth

Open [Google Cloud Console](https://console.cloud.google.com/).

### 5.1 Create the project

1. Create or select a Google Cloud project.
2. Open `APIs & Services -> OAuth consent screen`.
3. Configure the consent screen.
4. If the app is in testing mode, add your own Google account as a test user.

### 5.2 Create three OAuth clients

Open `APIs & Services -> Credentials`.

Create:

1. `Web application`
2. `iOS`
3. `Android`

### 5.3 Exact values to use

Web client:
- no special app-side identifier beyond the client ID itself

iOS client:
- bundle ID must equal `com.yourteam.vitaily`

Android client:
- package name must equal `com.yourteam.vitaily`
- SHA-1 must be your debug keystore SHA-1 for local emulator/dev builds

Get Android debug SHA-1 with:

```bash
keytool -list -v -alias androiddebugkey -keystore ~/.android/debug.keystore -storepass android -keypass android
```

### 5.4 Callback / redirect values for this app

This app is configured with:

- URL scheme: `vitaily`
- native redirect URI: `vitaily://oauthredirect`

These come from:

- `scheme: 'vitaily'` in [/Users/jafanz/Documents/swyft/Vitaily/app.config.ts](/Users/jafanz/Documents/swyft/Vitaily/app.config.ts#L8)
- `makeRedirectUri({ native: 'vitaily://oauthredirect' })` in [/Users/jafanz/Documents/swyft/Vitaily/src/providers/SessionProvider.tsx](/Users/jafanz/Documents/swyft/Vitaily/src/providers/SessionProvider.tsx#L53)

Important:

- For native Google sign-in, the important registration is the iOS bundle ID and Android package name plus SHA-1.
- You do not need to point Google native OAuth at your backend URL.
- The backend only verifies Google-issued tokens after login.

### 5.5 Put the Google values in the right places

Edit [/Users/jafanz/Documents/swyft/Vitaily/.env](/Users/jafanz/Documents/swyft/Vitaily/.env#L1):

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=YOUR_IOS_CLIENT_ID
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=YOUR_ANDROID_CLIENT_ID
```

Edit [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1):

```json
"googleClientIds": {
  "value": "YOUR_WEB_CLIENT_ID,YOUR_IOS_CLIENT_ID,YOUR_ANDROID_CLIENT_ID"
}
```

## 6. Configure Apple Sign In

Open [Apple Developer](https://developer.apple.com/account/).

### 6.1 Create the App ID

1. Create an App ID.
2. Set the identifier to `com.yourteam.vitaily`.
3. Enable `Sign In with Apple`.

### 6.2 Match the identifier everywhere

These must all be identical:

- `EXPO_PUBLIC_BUNDLE_ID` in [/Users/jafanz/Documents/swyft/Vitaily/.env](/Users/jafanz/Documents/swyft/Vitaily/.env#L1)
- `appleBundleId` in [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1)
- `bundleIdentifier` in [/Users/jafanz/Documents/swyft/Vitaily/app.config.ts](/Users/jafanz/Documents/swyft/Vitaily/app.config.ts#L22)
- the App ID in Apple Developer
- Xcode signing target

### 6.3 Apple callback note

This app uses native Apple auth through `expo-apple-authentication`.

That means:

- no separate browser callback URL needs to be registered for Apple in this code path
- the main requirement is correct native app identity and Apple capability setup

## 7. Create the OpenRouter Key

Open [OpenRouter Keys](https://openrouter.ai/keys).

Create an API key and put it in:

- [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1) as `openrouterApiKey`

Use:

```env
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=openai/gpt-oss-120b:free
OPENROUTER_FALLBACK_MODEL=openrouter/free
```

Never put the OpenRouter key in Expo public env.

## 8. Configure Cloudflare R2

Open the Cloudflare dashboard and create:

1. an R2 bucket named `vitaily`
2. an R2 access key pair with read and write access to that bucket

You need these values:

- `r2AccountId`
- `r2AccessKeyId`
- `r2SecretAccessKey`
- `r2Bucket`

These do not go into the Expo app. They go into the Azure parameter file so the Azure API and worker can talk to R2.

## 9. Fill Your Local App Env

Edit [/Users/jafanz/Documents/swyft/Vitaily/.env](/Users/jafanz/Documents/swyft/Vitaily/.env#L1) so it ends up like this:

```env
EXPO_PUBLIC_API_URL=https://YOUR_API_NAME.azurecontainerapps.io
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_WEB_CLIENT_ID
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=YOUR_IOS_CLIENT_ID
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=YOUR_ANDROID_CLIENT_ID
EXPO_PUBLIC_BUNDLE_ID=com.yourteam.vitaily
EXPO_PUBLIC_ANDROID_PACKAGE=com.yourteam.vitaily
EXPO_PUBLIC_EAS_PROJECT_ID=
```

Notes:

- `EXPO_PUBLIC_API_URL` should point to Azure if you want cloud-native testing on your Mac.
- `EXPO_PUBLIC_EAS_PROJECT_ID` is only needed when you move to EAS cloud builds or TestFlight.

## 10. Fill Your Azure Parameter File

Edit [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1):

```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentParameters.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "prefix": { "value": "vitaily" },
    "postgresAdminUsername": { "value": "vitailyadmin" },
    "postgresAdminPassword": { "value": "YOUR_POSTGRES_PASSWORD" },
    "openrouterApiKey": { "value": "sk-or-v1-..." },
    "googleClientIds": { "value": "WEB_CLIENT_ID,IOS_CLIENT_ID,ANDROID_CLIENT_ID" },
    "appleBundleId": { "value": "com.yourteam.vitaily" },
    "r2AccountId": { "value": "YOUR_CLOUDFLARE_ACCOUNT_ID" },
    "r2AccessKeyId": { "value": "YOUR_R2_ACCESS_KEY_ID" },
    "r2SecretAccessKey": { "value": "YOUR_R2_SECRET_ACCESS_KEY" },
    "r2Bucket": { "value": "vitaily" },
    "developerIp": { "value": "YOUR_PUBLIC_IP_OR_EMPTY" },
    "jwtSecret": { "value": "YOUR_LONG_RANDOM_SECRET" }
  }
}
```

What each field does:

- `prefix`: resource naming prefix
- `postgresAdminUsername`: Postgres admin login
- `postgresAdminPassword`: Postgres admin password
- `openrouterApiKey`: server-side LLM key
- `googleClientIds`: the 3 Google OAuth client IDs, comma-separated
- `appleBundleId`: app bundle identifier for Apple token verification
- `r2AccountId`: your Cloudflare account ID
- `r2AccessKeyId`: Cloudflare R2 access key ID
- `r2SecretAccessKey`: Cloudflare R2 secret access key
- `r2Bucket`: the R2 bucket name for uploaded media
- `developerIp`: optional firewall rule to let your laptop connect directly to Postgres
- `jwtSecret`: used by API and worker for auth/session token signing

This parameter file is the source of truth for the Azure backend deployment.

## 11. Deploy Azure Infrastructure

Log in and create the resource group:

```bash
az login
az group create --name vitaily-rg --location YOUR_ALLOWED_REGION
```

Fast path:

```bash
npm run deploy:azure
```

The deploy script now does this automatically:

1. deploys base Azure infra without runtime workloads
2. builds `vitaily-api:latest` and `vitaily-worker:latest` into ACR
3. redeploys with the API Container App and worker job enabled

Manual path:

```bash
az deployment group create \
  --resource-group vitaily-rg \
  --template-file infra/azure/main.bicep \
  --parameters deployRuntime=false \
  --parameters @infra/azure/parameters.example.json
```

The first phase creates:

- Azure Container Registry
- Azure Container Apps environment
- Azure Storage account for queueing
- Queue `checkins`
- Azure PostgreSQL Flexible Server
- Log Analytics workspace
- Application Insights

Then build both images into ACR and run the deployment again with:

```bash
az deployment group create \
  --resource-group vitaily-rg \
  --template-file infra/azure/main.bicep \
  --parameters deployRuntime=true \
  --parameters @infra/azure/parameters.example.json
```

The second phase creates:

- API Container App
- Worker Container Apps Job

Azure for Students note:

- region availability is subscription-specific
- if deployment says provisioning is restricted in the region, change `AZURE_LOCATION` and recreate the resource group in an allowed region
- cheapest working template defaults:
- PostgreSQL SKU `Standard_B1ms`
- API min replicas `0`
- API max replicas `1`

The deployed API and worker also receive:

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`

## 12. Important Azure Infra Details Already Wired

The Azure template in [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/main.bicep](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/main.bicep#L1) already sets:

- Postgres version: `16`
- Postgres SKU: `Standard_B1ms`
- Postgres storage: `32 GB`
- Postgres backup retention: `7 days`
- Postgres public network access: enabled
- Postgres database name: `vitaily`
- Queue name: `checkins`
- API ingress: enabled on port `8000`
- Worker schedule: every minute
- Media object storage: Cloudflare R2 bucket from deployment parameters

Firewall rules already included:

- `AllowAzureServices`
- optional `AllowDeveloperIp` when `developerIp` is provided

## 13. Build and Push the API and Worker Images

After the first Azure deploy, build the containers into ACR.

Get the registry name from deployment output or Azure Portal.

Build API:

```bash
az acr build \
  --registry YOUR_ACR_NAME \
  --image vitaily-api:latest \
  --file backend/api/Dockerfile \
  .
```

Build worker:

```bash
az acr build \
  --registry YOUR_ACR_NAME \
  --image vitaily-worker:latest \
  --file backend/worker/Dockerfile \
  .
```

Then redeploy the Bicep stack so the Container App and Job cleanly pick up the images:

```bash
az deployment group create \
  --resource-group vitaily-rg \
  --template-file infra/azure/main.bicep \
  --parameters @infra/azure/parameters.example.json
```

## 14. Get the Azure Outputs You Need

The Bicep stack outputs:

- `apiUrl`
- `registryServer`
- `postgresHost`
- `storageAccountName`
- `queueName`

Use `apiUrl` as:

```env
EXPO_PUBLIC_API_URL=https://YOUR_API_NAME.azurecontainerapps.io
```

## 15. Azure Portal Checklist

Check these after deployment.

Container App `api`:
- ingress enabled
- target port `8000`
- external URL exists
- image is `vitaily-api:latest`
- env values are present for database, Google IDs, Apple bundle, queue, and R2
- secrets exist for JWT, OpenRouter, Azure queue connection string, and R2 secret access key

Container Apps Job `worker`:
- image is `vitaily-worker:latest`
- schedule runs every minute
- env values exist for database, queue, and R2
- secrets exist for JWT, OpenRouter, Azure queue connection string, and R2 secret access key

PostgreSQL Flexible Server:
- server exists
- database `vitaily` exists
- `AllowAzureServices` firewall rule exists
- `AllowDeveloperIp` exists if you supplied your IP

Storage account:
- queue `checkins` exists

Cloudflare R2:
- bucket `vitaily` exists
- access key pair is active

Application Insights:
- resource exists

## 16. Local Files That Matter for Cloud-Native Testing

For the Azure-only flow, you need:

- [/Users/jafanz/Documents/swyft/Vitaily/.env](/Users/jafanz/Documents/swyft/Vitaily/.env#L1)
- [/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json#L1)

Important:

- Azure runtime envs are injected from Bicep parameters.
- The mobile app is the only thing running locally in the official setup.

## 17. Run the App on Your Mac Against Azure

You do not need local Docker for the official setup.

Run:

```bash
npm install
npm run ios:dev
```

If you want Android:

```bash
npm run android:dev
```

If `npm run ios:dev` fails, re-run:

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
```

## 18. Full End-to-End Test Checklist

1. Open the app on simulator or device.
2. Sign in with Google or email/password.
3. Complete consent.
4. Complete onboarding survey.
5. Start daily check-in.
6. Record the selfie video.
7. Record the voice sample.
8. Submit self-report.
9. Wait for Azure processing.
10. Open the results screen.
11. Verify HR, RR, fatigue, stress, confidence, trends, and advisory render.
12. Verify dashboard updates after refresh.

## 19. Exact Values Summary

App callback / redirect values:

- URL scheme: `vitaily`
- native redirect: `vitaily://oauthredirect`

Database settings:

- engine: Azure PostgreSQL Flexible Server
- version: `16`
- DB name: `vitaily`
- host pattern: `YOUR_SERVER.postgres.database.azure.com`
- SSL: `sslmode=require`

Storage settings:

- media bucket: `vitaily` on Cloudflare R2
- queue: `checkins` on Azure Storage Queue

Backend API port:

- `8000`

Worker schedule:

- every minute

LLM model:

- `openai/gpt-oss-120b:free`

LLM fallback:

- `openrouter/free`

## 20. The Shortest Working Path

If your goal is just to see the app working on your Mac as fast as possible:

1. Pick `com.yourteam.vitaily`
2. Create Google iOS, Android, and Web OAuth clients
3. Create Apple App ID with Sign In with Apple
4. Create OpenRouter key
5. Create Cloudflare R2 bucket and access keys
6. Fill `infra/azure/parameters.example.json`
7. Run the Azure deployment
8. Run the two `az acr build` commands
9. Redeploy the Bicep stack
10. Copy Azure `apiUrl` into [/Users/jafanz/Documents/swyft/Vitaily/.env](/Users/jafanz/Documents/swyft/Vitaily/.env#L1)
11. Run `npm run ios:dev`

That is the main path.
