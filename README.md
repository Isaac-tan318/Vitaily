# Vitaily

Vitaily is a cloud-native hackathon app for daily phone-based wellness check-ins. The repo contains:

- Expo React Native mobile app
- FastAPI backend
- Python ML worker
- Azure Bicep deployment assets
- Judge delivery page template

## Repo Layout

```text
.
├── App.tsx
├── backend
│   ├── api
│   └── worker
├── infra/azure
├── judge
└── src
```

## Azure-First Run

1. Fill the Azure parameters file:

```bash
nano infra/azure/parameters.example.json
```

2. Deploy Azure and build the backend images:

```bash
npm run deploy:azure
```

If you are on Azure for Students, set an allowed region first. Example:

```bash
AZURE_LOCATION=westcentralus npm run deploy:azure
```

3. Put the printed Azure API URL into `.env`:

```env
EXPO_PUBLIC_API_URL=https://YOUR_API_FQDN.azurecontainerapps.io
```

4. Install mobile dependencies and run the app locally:

```bash
npm install
npm run ios:dev
```

Full setup instructions live in:

- [`docs/SETUP.md`](/Users/jafanz/Documents/swyft/Vitaily/docs/SETUP.md)

## Required Credentials

- Expo app vars in [`/.env.example`](/Users/jafanz/Documents/swyft/Vitaily/.env.example)
- Azure deployment params in [`infra/azure/parameters.example.json`](/Users/jafanz/Documents/swyft/Vitaily/infra/azure/parameters.example.json)

The full-stack credentials you will actually source are:

- Google OAuth client IDs
- Apple bundle ID / Sign In with Apple capability
- OpenRouter API key
- Cloudflare account ID
- Cloudflare R2 access key ID
- Cloudflare R2 secret access key
- Cloudflare R2 bucket name
- Azure subscription + resource group
- PostgreSQL admin username/password
- JWT secret

## Mac App Run

- iOS simulator: `npm run ios:dev`
- Android emulator: `npm run android:dev`

## Judge Delivery

- Android APK: host it from any public HTTPS URL and put the link into [`judge/index.html`](/Users/jafanz/Documents/swyft/Vitaily/judge/index.html)
- iOS: distribute via TestFlight

## Notes

- Official flow: app local, backend Azure.
- The worker runs on Python 3.12 because `mediapipe` support currently tops out below the host Python version.
- OpenRouter is used for the hackathon advisory engine, with Azure used for runtime, telemetry, queueing, and data, and Cloudflare R2 used for media object storage.
