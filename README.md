# Santa Call

Santa Call is a polished, offline-first novelty fake-call app built with Expo, React Native, and TypeScript. It lets a parent stage a clearly fictional Santa call, play bundled local audio, and capture a child's wishes without accounts, servers, AI, tracking, cloud sync, billing, or CallKit.

> **Store positioning:** Santa Call is a playful in-app pretend call. It does not imitate a carrier call screen, emergency UI, lock screen, or a real phone service. It never uses CallKit, the microphone, contacts, phone state, or a network backend.

## Run it on Windows

This checkout targets Expo SDK 58 (`expo ~58.1.4`) with React Native 0.88.2. Use Node 22.13 or newer in the Node 22 LTS line; Node 22.22.3 was used for the validation in this repository. No Mac, Xcode, or local iOS toolchain is required.

```bash
npm install
npm run start
```

Then scan the QR code with Expo Go for the UI and basic flow. For the native behavior listed below, make an EAS development build.

```bash
npx eas login
npx eas build:configure
npx eas build --profile development --platform android
npx eas build --profile development --platform ios
```

The iOS build is cloud-built by EAS; no Mac or Xcode is required. A physical iPhone needs an Apple Developer account and the normal EAS signing setup. Android can be run on a Windows emulator or device. Replace the `extra.eas.projectId` placeholder in `app.json` after `eas build:configure` creates or links the EAS project.

### Supported development modes

| Feature | Expo Go | EAS development / production build |
| --- | --- | --- |
| Setup screen, scenario selection, wish CRUD UI | Yes | Yes |
| SQLite persistence | Yes on supported Expo Go clients | Yes |
| Local audio playback | Basic testing | Recommended for reliable audio focus, silent-mode, and device behavior |
| Haptics | Basic testing | Recommended for reliable vibration timing |
| Scheduled local notifications and Android channel | Limited / device dependent | Required for reliable notification routing and custom sound |
| Face ID / biometric lock | Not reliable in Expo Go | Required; use a development or production build |
| App Store metadata and signing | No | Production build / EAS Submit |

Expo Go is useful for layout iteration, but test the full Santa flow on real iOS and Android devices using a development build before submission.

## Project structure

```text
.
├── App.tsx                         # Root state machine and lightweight tab navigation
├── app.json                        # Bundle IDs, permissions, config plugins, usage strings
├── eas.json                        # Development, preview, and production cloud profiles
├── assets/
│   ├── icon.png                    # App icon
│   ├── adaptive-icon.png           # Android adaptive foreground
│   ├── notification-icon.png       # Android monochrome notification icon
│   ├── splash.png
│   └── audio/
│       ├── ringtone.wav
│       ├── santa-hello.wav
│       ├── santa-wish.wav
│       └── santa-goodbye.wav
├── src/
│   ├── components/
│   │   ├── AudioControllers.tsx    # expo-audio ringtone and clip playback
│   │   ├── ParentLock.tsx           # biometric/PIN gate and setup sheets
│   │   ├── UI.tsx                   # visual system, cards, tabs, buttons
│   │   └── WishFormModal.tsx
│   ├── context/AppDataContext.tsx  # SQLite-backed app state
│   ├── data/
│   │   ├── db.ts                    # schema, queries, and row mapping
│   │   └── types.ts                 # scenarios, sessions, wishes
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── RingingScreen.tsx
│   │   ├── ActiveCallScreen.tsx
│   │   ├── WishesScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/
│   │   ├── notifications.ts         # local reminders and tap routing
│   │   ├── security.ts               # SecureStore PIN hash + biometrics
│   │   └── urls.ts                   # configurable policy/support links
│   └── theme.ts                      # colors, type, spacing, shadows
├── PRIVACY_POLICY.md                 # publish this at the configured HTTPS URL
├── SUPPORT.md                        # publish this at the configured HTTPS URL
├── docs/APP_STORE_METADATA.md        # listing copy, review notes, privacy answers
├── docs/APP_STORE_DEPLOYMENT_GUIDE.md# Windows-to-App-Store button-by-button guide
└── __tests__/                        # unit/component test coverage
```

## SQLite schema

`expo-sqlite` creates `santa-call.db` on the device and enables WAL mode and foreign keys. There is no remote database.

- `call_sessions`: `id`, scenario, kid name, delay, lifecycle status, timestamps, duration, and local notification ID.
- `wishes`: `id`, item name, notes, category, fulfilled flag, timestamps, and an optional foreign key to `call_sessions` with `ON DELETE SET NULL`.
- `settings`: small local preferences such as preferred kid name, lock mode, and whether notification education has been shown.

PIN material is intentionally not in SQLite. A random salt and SHA-256 PIN hash are stored in `expo-secure-store`; the original PIN is never persisted. Face ID is requested through `expo-local-authentication`, which receives only the OS authentication result. The app does not access or store biometric data.

## Audio assets

The repository includes short WAV chimes so a fresh checkout works without network access. They are intentionally non-verbal placeholder production assets. To ship a recorded Santa voice, replace the four files in `assets/audio/` with owned/licensed `.wav` or `.mp3` files and update the static `require()` calls in `src/data/types.ts` if names change. Keep the ringtone short and suitable for notification playback. Do not add copyrighted recordings without permission.

The active call has three bundled clips per scenario: a hello, a wish/listening moment, and a goodbye. `RingtoneController` loops the bundled ringtone only on the clearly labeled pretend ringing screen. No microphone permission is requested and no audio is recorded.

## Notification flow

1. A parent chooses `10 sec`, `30 sec`, or `1 min`.
2. The app requests local notification permission and schedules an on-device `TIME_INTERVAL` notification with `{ route: 'ringing', sessionId }` data.
3. The app stores the notification ID locally so the scheduled call can be canceled.
4. Tapping the notification is handled by `addNotificationResponseListener`; a cold launch is handled by `getLastNotificationResponseAsync`; both load the SQLite session and show the Santa ringing screen.
5. If permission is denied or scheduling fails, Santa Call clearly falls back to the in-app ringing experience immediately rather than pretending a reminder exists.

Local notifications cannot force-open a full-screen activity while the phone is locked. That is intentional: Santa Call must not mimic a carrier or emergency incoming-call UI. The user taps the notification to enter the novelty call.

## Parent lock

The lock is off by default and protects the wish-list tab, not the pretend call. Settings offers:

- Face ID / biometrics when the device has enrolled biometrics.
- A four-digit local PIN stored as a salted hash in the OS secure store.
- A graceful “Use PIN instead” fallback after a failed biometric check when a PIN exists.
- An explicit off state.

`NSFaceIDUsageDescription` is present in `app.json` and says exactly what Face ID protects. Update the wording only if the product behavior changes.

## App Store setup checklist

Before the production build:

1. Run `npx eas build:configure` and replace the `extra.eas.projectId` placeholder.
2. Set a final unique iOS bundle ID and Android package in `app.json`; the sample is `com.patrick.santacall`.
3. Deploy `PRIVACY_POLICY.md` as a public HTTPS page and set `extra.privacyPolicyUrl` (or `EXPO_PUBLIC_PRIVACY_URL` in a future config layer) to that URL.
4. Deploy `SUPPORT.md` as a public HTTPS page and set `extra.supportUrl`. The in-app support email is `textitbetatesters@gmail.com`.
5. Create App Store Connect privacy answers: the app does not collect data, track users, or transmit wish names, kid names, audio, PINs, or biometrics. Local-only records are used for app functionality and never leave the device.
6. Use the Face ID purpose string already in `app.json`. It explains that Face ID protects the private wish list and that biometric data never leaves the device.
7. Submit screenshots that show the clear `PRETEND CALL` and `NOVELTY EXPERIENCE` labels. Do not market the app as a real incoming phone call or use emergency/carrier wording.
8. Test on a real iPhone with notification permission both allowed and denied, Face ID enrolled and unavailable, silent mode, Low Power Mode, background/terminated states, and a fresh install.
9. Replace the sample chimes with final owned/licensed audio before submission, and confirm that the final audio has no unexpected claims or copyrighted material.
10. Build and submit with `npx eas build --profile production --platform ios` and `npx eas submit --platform ios --profile production`.

## Deep test commands

```bash
npm run typecheck
npm test -- --coverage
npx expo-doctor
```

The test plan should cover: fresh database initialization, wish add/edit/fulfill/delete, session lifecycle, all delay options, notification permission denied fallback, notification cold-start routing, ringtone cleanup, audio clip selection, PIN hash verification, biometric fallback, and every store URL. Run the manual matrix in `docs/DEEP_TEST_PLAN.md` on physical devices before release.
