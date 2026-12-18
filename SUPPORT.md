# Santa Call Support

Santa Call is a novelty fake-call experience. It works offline and does not place a real call.

## Contact

Email **textitbetatesters@gmail.com** with:

- Device model and iOS/Android version.
- Santa Call version.
- Whether the app was opened in Expo Go, an EAS development build, or the App Store build.
- The steps that reproduced the issue.
- A screenshot or screen recording if it does not include private wish details.

Please do not email PINs, passwords, Face ID information, or sensitive information about a child.

## Common fixes

### The delayed reminder did not appear

Open the device's notification settings and allow Santa Call notifications. Android users should also check that the “Santa calls” channel is enabled and not silenced. A delayed call requires an EAS development or production build for reliable native notification behavior; Expo Go is for layout and basic flow testing.

If notification permission is denied or a reminder cannot be scheduled, Santa Call falls back to an immediate in-app pretend ringing screen.

### Face ID is not available

Face ID or biometrics requires a real device with an enrolled biometric method and an EAS development or production build. In Santa Call Settings, choose a local four-digit PIN instead. The lock can also be turned off.

### Audio or haptics are quiet

Check the device's silent mode, volume, Focus modes, and Bluetooth output. Audio and haptics can behave differently in Expo Go; verify them in an EAS build on a physical device. Santa Call does not use the microphone.

### I want to remove all wish data

Delete individual wishes in the wish list. To remove everything, uninstall Santa Call or clear the app's local storage from the operating system. There is no cloud copy or account to delete.

## Safety and clarity

Santa Call intentionally shows “PRETEND CALL” and “NOVELTY EXPERIENCE.” It does not use CallKit, the real phone line, contacts, emergency services, or a lock-screen incoming-call interface. If an app store or device behavior ever makes the experience look like a real call, please report it to **textitbetatesters@gmail.com** so it can be corrected.
