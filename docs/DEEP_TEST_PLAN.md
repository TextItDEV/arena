# Santa Call deep test plan

Run automated checks first:

```bash
npm run typecheck
npm test -- --coverage
npx expo-doctor
```

## Automated coverage targets

- `data/db.ts`: schema initialization, setting defaults, row mapping, insert/update/delete, fulfilled integer conversion, foreign-key nulling.
- `services/notifications.ts`: permission granted/denied, Android channel, delay trigger, session data payload, cancellation, tap response mapping.
- `services/security.ts`: salted PIN hash is not the plaintext, matching/mismatching PIN, secure-store cleanup, biometric success/failure/no hardware.
- `theme.ts`: duration and date formatting edge cases.
- Components: scenario selection, delay controls, wish validation/category selection, fulfilled toggle, lock fallback, accessibility labels.

## Fresh install matrix

| Case | Steps | Expected |
| --- | --- | --- |
| First launch | Install, open, wait for loading | Home opens with SQLite-backed empty state; no login or network prompt |
| Immediate call | Choose each scenario, leave delay at Now, tap Ring Santa now | Full-screen screen says PRETEND CALL; ringtone loops; haptics pulse; Decline exits; Accept opens active call |
| Kid name | Enter a name, blur field, relaunch | Name is prefilled locally; no name appears in any network request |
| 10/30/60 sec | Schedule each delay | Permission is requested once; local notification appears at the chosen interval; scheduled card can cancel it |
| Notification denied | Deny permission, schedule a delay | App does not claim it scheduled; it falls back to an immediate pretend ringing screen |
| Notification tap, warm | Background the app, tap local reminder | App opens ringing screen for the correct session |
| Notification tap, cold | Force quit, tap local reminder | App opens, SQLite loads, then routes to ringing screen for the correct session |
| Decline | Decline from ringing | Session is declined; no orphan scheduled reminder remains |
| Active call | Accept, wait, tap each local audio clip | Timer increments; selected bundled clip plays; no microphone permission appears |
| Controls | Toggle Mute, Speaker, Add wish | Visual states are clear; clip playback is muted when appropriate; wish form links to the active session |
| End call | End after 5+ seconds | Session is completed with duration; wish capture form opens; canceling the form returns home |

## Wish-list matrix

- Add from Home quick-add, active call, after call, and Wish list.
- Empty name is rejected with a visible error.
- Notes and every category save and survive relaunch.
- Search matches item, notes, and category.
- Open, All, and Fulfilled filters show correct counts.
- Fulfill/unfulfill persists and reorders correctly.
- Edit updates the same row and timestamp; it does not duplicate.
- Delete from edit sheet removes the row and updates stats.
- Link to a call session remains correct after the call is completed.
- Clear app data/uninstall removes local records.

## Parent-lock matrix

- Lock is off on a fresh install and wishes open without a prompt.
- Create PIN requires four digits and matching confirmation.
- Incorrect PIN clears the entry and does not unlock.
- Correct PIN unlocks; leave and return to Wishes to verify it re-locks.
- Face ID success unlocks; cancel/failure does not.
- Face ID failure with a saved PIN shows Use PIN instead.
- Device without hardware or enrollment can still choose a PIN.
- Turn lock off removes the gate; the secure PIN material is deleted.
- Verify Settings includes the exact Face ID explanation shown in the product policy.

## iOS device checks

Test with a physical iPhone in an EAS development build and a TestFlight build:

- iOS permission prompt allowed, denied, and later re-enabled in Settings.
- Silent mode, ringer volume 0, Focus mode, Low Power Mode, locked screen, foreground, background, and force-quit.
- Face ID enrolled, not enrolled, temporarily unavailable, canceled, and failed.
- Dynamic Type at the largest accessibility sizes; VoiceOver labels for buttons and checkboxes.
- iPhone SE-sized screen, standard iPhone, and iPad if `supportsTablet` remains enabled.
- Dark Mode behavior. The app intentionally uses a light festive canvas; verify text contrast remains accessible.
- Privacy policy and support HTTPS links open in Safari; mail support opens a compose sheet.
- App does not show a real incoming phone UI, CallKit sheet, emergency action, or carrier branding.

## Android device checks

- Android 13+ notification permission and channel controls.
- Vibration pattern, notification sound, back button from sheets and call screens.
- Android adaptive icon and monochrome notification icon.
- Audio focus, Bluetooth route, app backgrounding, and process recreation.
- Hardware back from lock screen returns to Home rather than exposing wish data.

## Release gates

- `npm run typecheck` passes.
- `npm test -- --coverage` passes with no unmocked network calls.
- `npx expo-doctor` reports no dependency/config problems.
- `npx expo config --type public` shows the final bundle ID, Face ID string, notification plugin, and real public policy/support URLs.
- Production EAS iOS and Android builds install on fresh devices.
- App Store privacy answers match `PRIVACY_POLICY.md` and the shipped binary.
