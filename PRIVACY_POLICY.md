# Santa Call Privacy Policy

**Effective date: December 18, 2026**

Santa Call is a novelty app for parents and caregivers who want to stage a playful, clearly fictional Santa experience. This policy explains what the app does with information when it is installed and used on a device.

## The short version

Santa Call is offline-first. It does not require an account, does not operate a server, and does not send your information to us. Wish notes, optional kid names, call history, settings, and local audio stay on the device where the app is installed.

We do not sell, rent, share, or use your information for advertising or tracking.

## Information stored on your device

The app may store the following locally so its features work:

- An optional kid name used to personalize a pretend call.
- Pretend call scenarios, timestamps, duration, status, and local reminder IDs.
- Wish-list entries, including item names, notes, categories, and whether a wish is fulfilled.
- Settings such as the selected parent-lock method.
- A salted one-way hash of a parent PIN in the operating system's secure storage, if you choose to enable a PIN.

This information is stored in the app's local SQLite database or secure device storage. Santa Call has no cloud sync, account system, remote database, analytics SDK, advertising SDK, or AI service.

## Notifications

If you schedule a pretend call, Santa Call can request permission to create a local notification. The notification is generated and scheduled by the operating system on your device. The reminder contains only the local scenario and optional kid name that you entered. No notification data is sent to a Santa Call server. You can disable notifications in device Settings at any time.

## Face ID and biometrics

If you choose a biometric parent lock, Santa Call asks the operating system to authenticate you through Face ID, Touch ID, or the available device biometric method. Santa Call receives only a success or failure result. It cannot read, copy, or store your face, fingerprint, or biometric template. Biometric data remains protected by the device operating system.

On iOS, Santa Call uses this purpose description: “Santa Call uses Face ID to protect your private wish list on this device. Your biometric data never leaves your device.”

## Audio, haptics, and permissions

Santa Call plays bundled audio clips and a bundled pretend ringtone. It does not record calls, use the microphone, access contacts, access the phone line, use CallKit, or imitate an emergency or carrier lock-screen call. Haptic feedback is used for the ringing experience when the operating system permits it.

## Children

Santa Call is designed for a parent or caregiver to operate. It does not knowingly collect personal information from children and does not transmit information from the device. Parents and caregivers should decide what, if anything, to enter in the local wish list and should not enter sensitive information.

## Data deletion and retention

Local records remain on the device until you edit or delete them, clear the app's local data, or uninstall Santa Call. Uninstalling the app removes its local database and secure-store entries according to the operating system's behavior. There is no server-side copy for us to delete.

## Third-party services

Santa Call uses Expo and React Native libraries that run as part of the app. It does not include a third-party advertising, analytics, login, payment, or cloud-storage service. Apple and Google may process device and purchase information under their own policies when you download the app or use their operating systems.

## Security

We use the platform's secure storage for a parent PIN hash and avoid transmitting app data. No method of storage is guaranteed to be completely secure. Keep your device protected with its own passcode and use a PIN that you do not reuse for important accounts.

## Changes to this policy

If the app's data practices change, this policy will be updated before those changes are released. The effective date at the top will change with any revision.

## Contact

Questions or support requests can be sent to **textitbetatesters@gmail.com**. A public support page should be published at the support URL configured in `app.json` before App Store submission.
