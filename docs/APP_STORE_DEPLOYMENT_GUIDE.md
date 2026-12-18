# Santa Call — Windows to iOS App Store deployment guide

This guide deploys the current Santa Call branch to TestFlight and then the App Store using Expo Application Services (EAS). The iOS build happens in the cloud; Windows, Xcode, and a Mac are not required.

## Important values in this repository

- App name: `Santa Call`
- iOS bundle identifier: `com.patrick.santacall`
- Expo SDK: 58
- Node: 22.13+ in the Node 22 LTS line
- Support email: `textitbetatesters@gmail.com`
- EAS profile: `production`
- Privacy policy source: `PRIVACY_POLICY.md`
- Support source: `SUPPORT.md`
- Listing copy and review notes: `docs/APP_STORE_METADATA.md`

Do not submit while `app.json` still contains `YOUR-DOMAIN.example` or `REPLACE_WITH_EAS_PROJECT_ID`.

---

## 1. Install the Windows tools

### 1.1 Install Node.js

If `node --version` already prints `v22.13.0` or newer in the Node 22 line, skip this section.

1. Open a browser.
2. Go to `https://nodejs.org`.
3. Click the **LTS** download button.
4. Run the downloaded Windows `.msi` installer.
5. On the setup wizard, click **Next**.
6. Check **I accept the terms in the License Agreement**.
7. Click **Next**.
8. Leave the default install location.
9. Click **Next** through the optional tools screen.
10. Click **Install**.
11. Click **Finish**.
12. Close and reopen PowerShell.
13. Run:

```powershell
node --version
npm --version
```

### 1.2 Install Git for Windows

1. Go to `https://git-scm.com/download/win`.
2. Download the 64-bit installer.
3. Run it.
4. Keep the defaults and click **Next** until **Install**.
5. Click **Finish**.
6. Open **PowerShell** from the Windows Start menu.

### 1.3 Join the Apple Developer Program

A paid Apple Developer Program membership is required for App Store distribution and TestFlight.

1. Go to `https://developer.apple.com`.
2. Click **Account**.
3. Sign in with the Apple ID that will own the app.
4. Click **Join the Apple Developer Program**.
5. Click **Enroll** or **Start Your Enrollment**.
6. Complete the identity, organization, and payment steps.
7. Wait until membership shows **Active**.

You also need access to App Store Connect. If the app belongs to an organization, ask the Account Holder or Admin to give your Apple ID App Manager access.

---

## 2. Download this branch

If the repository is already on the PC, open PowerShell and go to it:

```powershell
cd C:\path\to\arena
```

Otherwise:

```powershell
cd C:\Users\YOUR_WINDOWS_USERNAME\Desktop
git clone https://github.com/TextItDEV/arena.git
cd arena
git checkout arena/6fba303b-arena
git pull origin arena/6fba303b-arena
```

Confirm the branch:

```powershell
git branch --show-current
```

It must print:

```text
arena/6fba303b-arena
```

Install packages:

```powershell
npm install
```

---

## 3. Publish the legal pages before building

The App Store requires a public privacy-policy URL. The app also has a Support URL setting.

### Option A: use your own website

1. Put the contents of `PRIVACY_POLICY.md` on a public HTTPS page such as:
   `https://your-domain.com/santa-call/privacy`
2. Put the contents of `SUPPORT.md` on a public HTTPS page such as:
   `https://your-domain.com/santa-call/support`
3. Open both links in an incognito browser window.
4. Confirm neither page asks for a login and both work on a phone.

### Option B: use a public GitHub repository or GitHub Pages

The repository must be public for App Review to access the pages.

1. Open the repository on GitHub.
2. Click **Settings**.
3. In the left sidebar, click **Pages** under **Code and automation**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Choose the branch containing the published policy.
6. Choose the published folder, usually **/(root)** or **/docs**.
7. Click **Save**.
8. Wait for the green Pages URL banner.
9. Open the URL in an incognito window.
10. Use the resulting public HTTPS URLs in `app.json`.

Do not leave the sample URLs in the binary. A GitHub `blob` page can also be used when the repository is public, but a clean HTTPS page is better for App Review.

### Change the URLs

Open `app.json` in VS Code:

1. Right-click `app.json` in the Explorer.
2. Click **Open with Code** or open it in any text editor.
3. Find:

```json
"privacyPolicyUrl": "https://YOUR-DOMAIN.example/santa-call/privacy",
"supportUrl": "https://YOUR-DOMAIN.example/santa-call/support"
```

4. Replace both values with real public HTTPS URLs.
5. Leave this support email unless you intentionally change it:

```json
"supportEmail": "textitbetatesters@gmail.com"
```

6. Save with **Ctrl+S**.

---

## 4. Register the iOS Bundle ID with Apple

The sample identifier is `com.patrick.santacall`. It must be unique to the Apple Developer Team.

1. Open `https://developer.apple.com/account`.
2. Click **Certificates, Identifiers & Profiles**.
3. Click **Identifiers**.
4. Click the blue **+** button.
5. Select **App IDs**.
6. Click **Continue**.
7. Select **App**.
8. Click **Continue**.
9. In **Description**, enter `Santa Call`.
10. Select **Explicit Bundle ID**.
11. Enter `com.patrick.santacall` in the Bundle ID field.
12. Click **Continue**.
13. Click **Register**.

If that identifier is already used, choose a unique identifier such as `com.yourcompany.santacall`, then edit both `ios.bundleIdentifier` and `android.package` in `app.json` before building. Do not change the iOS identifier after creating the App Store record.

---

## 5. Create the App Store Connect app record

Do this before submitting an EAS build.

1. Go to `https://appstoreconnect.apple.com`.
2. Click **My Apps**.
3. Click the **+** button near the top-left.
4. Click **New App**.
5. Choose **iOS**.
6. Enter **Name**: `Santa Call`.
7. Choose **Primary Language**: `English (U.S.)`.
8. In **Bundle ID**, choose `Santa Call (com.patrick.santacall)`.
9. Enter a unique **SKU**, for example `santa-call-ios-2026`.
10. Set **User Access** to **Full Access** if this is your own app.
11. Click **Create**.

If the Bundle ID is not listed, return to developer.apple.com and finish Section 4.

### Complete the basic App Store fields

In App Store Connect:

1. Open **My Apps** → **Santa Call**.
2. Click **App Information**.
3. Choose a **Category**, for example **Entertainment** or **Lifestyle**.
4. Add the public **Privacy Policy URL**.
5. Add the **Support URL**.
6. Click **Save**.
7. Open **Pricing and Availability**.
8. Set the price to **Free**.
9. Choose the countries or regions where the app will be available.
10. Click **Save**.

Santa Call has no subscriptions, IAPs, or billing SDK. Do not add an in-app purchase product.

---

## 6. Log in to Expo and create the EAS project

Open PowerShell in the project folder.

```powershell
npx eas-cli@latest login
```

When prompted:

1. Choose **Log in with Expo** or the browser login option.
2. A browser window opens.
3. Click **Continue with Expo**.
4. Enter your Expo email and password.
5. Click **Authorize** if asked.
6. Return to PowerShell.

Verify:

```powershell
npx eas-cli@latest whoami
```

It must print the Expo account that should own the Santa Call project.

### Remove the placeholder project ID before initialization

Open `app.json` and delete this placeholder block if it is still present:

```json
"eas": {
  "projectId": "REPLACE_WITH_EAS_PROJECT_ID"
}
```

Keep the other `extra` values. Save the file.

Create or link the EAS project:

```powershell
npx eas-cli@latest init
```

When prompted:

1. For the owner, choose your Expo account or organization.
2. If asked whether to create a new project, press **Y**, then **Enter**.
3. If an existing Santa Call project is shown, choose it only if it is the intended project.
4. Wait for EAS to finish.

EAS writes a real project ID into `app.json`. Open the file and confirm that `REPLACE_WITH_EAS_PROJECT_ID` is gone.

The repository already has `eas.json`, so do not overwrite it unless EAS specifically requires configuration:

```powershell
npx eas-cli@latest build:configure
```

If that command asks which platform, select **iOS** and **Android** with the Space key, then press **Enter**. Keep the existing `development`, `preview`, and `production` profiles.

Save and verify the config:

```powershell
npx expo config --type public
```

Check the output for:

- `bundleIdentifier: com.patrick.santacall`
- the real `privacyPolicyUrl`
- the real `supportUrl`
- a real EAS `projectId`
- the Face ID usage string

If you changed `app.json`, save it in Git:

```powershell
git add app.json
git commit -m "Configure App Store URLs and EAS project"
git push origin arena/6fba303b-arena
```

---

## 7. Run the release checks on Windows

Run each command from the project folder:

```powershell
npm run typecheck
npm test -- --coverage
npx expo export --platform ios --output-dir .expo-export-check
```

Expected results:

- TypeScript completes without errors.
- 5 Jest suites and 14 tests pass.
- Metro prints `iOS Bundled`.

Clean the generated export:

```powershell
Remove-Item -Recurse -Force .expo-export-check
Remove-Item -Recurse -Force coverage -ErrorAction SilentlyContinue
```

Check that the working tree contains only intentional changes:

```powershell
git status
```

---

## 8. Build the iOS production binary in the cloud

This is the step that replaces Xcode on a Windows PC.

```powershell
npx eas-cli@latest build --platform ios --profile production
```

When EAS asks about Apple credentials:

1. Choose **Yes** to log in to Apple if asked.
2. Enter the Apple Developer Apple ID in the terminal or complete the browser sign-in.
3. Approve any Apple two-factor authentication prompt on a trusted device.
4. If EAS asks how to manage credentials, choose **Let EAS handle credentials**.
5. If asked to generate a distribution certificate, choose **Generate a new certificate** unless the correct existing certificate is already shown.
6. If asked to generate a provisioning profile, choose **Generate a new provisioning profile**.
7. Confirm the `com.patrick.santacall` Bundle ID.
8. If EAS shows a list of Apple Teams, choose the team that owns the App Store Connect app.
9. Leave PowerShell open while the build is queued.

The build can take several minutes. The free EAS tier may place it in a queue. Do not start another production build while this one is running.

When the terminal prints the build page URL:

1. Ctrl-click the URL in PowerShell, or copy it into a browser.
2. On the EAS build page, wait for **Build successful**.
3. Copy the build ID and build URL.

Check later from PowerShell:

```powershell
npx eas-cli@latest build:list --platform ios --limit 5
```

Do not download an `.ipa` to upload manually. EAS Submit can submit the cloud build directly.

---

## 9. Create an App Store Connect API key for EAS Submit

This avoids trying to upload from a Mac or using Transporter.

1. Open `https://appstoreconnect.apple.com`.
2. Click **Users and Access**.
3. Click the **Integrations** tab.
4. Click **App Store Connect API**.
5. Click **Team Keys**.
6. Click the **+** button.
7. Enter the key name `EAS Submit`.
8. Set **Access** to **App Manager**.
9. Click **Generate**.
10. Click **Download API Key**.
11. Save the `.p8` file somewhere outside the repository, for example:
    `C:\Users\YOUR_NAME\Documents\AppleKeys\AuthKey_ABC123.p8`
12. Copy the **Key ID** shown on the page.
13. Copy the **Issuer ID** shown near the API key section.

The `.p8` file is downloadable only once. Never commit it, email it, or place it in the project folder. If it is exposed, revoke it immediately from the same Team Keys screen.

---

## 10. Submit the build from Windows

From the project folder:

```powershell
npx eas-cli@latest submit --platform ios --profile production --latest
```

When prompted:

1. Select the latest successful iOS build.
2. Choose the App Store Connect API key option if EAS asks for authentication.
3. Browse to the `.p8` file you downloaded.
4. Enter the Key ID.
5. Enter the Issuer ID.
6. Confirm the Apple Team if asked.
7. Press **Enter** to submit.

EAS uploads the build to App Store Connect. When it reports success, do not expect the build to appear immediately. Apple must process it first.

In App Store Connect:

1. Click **My Apps**.
2. Click **Santa Call**.
3. Click **TestFlight**.
4. Click **iOS**.
5. Wait until the build changes from **Processing** to **Ready to Test**.
6. If a **Missing Compliance** message appears, click the build and complete the Export Compliance questions. Santa Call has no custom non-exempt encryption; it uses OS security and local hashing only. Answer the current Apple questionnaire truthfully for the shipped build.

---

## 11. Test the build with TestFlight

### Internal testing

1. In the Santa Call App Store Connect page, click **TestFlight**.
2. Click **Internal Testing**.
3. Click the **+** button to create a group.
4. Name it `Santa Call Internal`.
5. Click **Create**.
6. Click **Add Build**.
7. Select the processed iOS build.
8. Click **Next** or **Add**.
9. Click **Add Testers**.
10. Select team members or click **+** to add an internal tester.
11. Click **Invite**.
12. On the iPhone, open the invitation email.
13. Tap **View in TestFlight**.
14. Tap **Accept**.
15. Tap **Install**.

### Manual test checklist

On a physical iPhone, test:

1. First launch with notifications denied.
2. Immediate call: Home → choose scenario → delay **Now** → **Ring Santa now**.
3. On ringing screen verify **PRETEND CALL**, haptics, ringtone, **Accept**, and **Decline**.
4. Accept and verify timer, clips, mute, speaker, add wish, and **End pretend call**.
5. Add, edit, fulfill, search, and delete a wish.
6. Schedule 10 seconds, background the app, tap the local reminder, and verify it opens the ringing screen.
7. Force quit, schedule a reminder, tap it, and verify cold-start routing.
8. Settings → **Wish list lock** → create a PIN → leave and reopen Wish list.
9. If the device has Face ID, enable Face ID and test both success and **Use PIN instead**.
10. Open Privacy Policy and Support links.
11. Verify there is no CallKit screen, carrier UI, emergency UI, account prompt, microphone prompt, or network requirement.

Do not use Expo Go as the release test. Face ID, reliable local notifications, audio focus, and haptics require the EAS development or production build.

---

## 12. Complete the App Store listing

In App Store Connect:

1. Click **App Store** or the **iOS App** tab.
2. Click the version `1.0.0` under **Prepare for Submission**.
3. In **Build**, click the **+** button.
4. Select the processed TestFlight build.
5. Click **Done**.
6. Click **Save**.

Use `docs/APP_STORE_METADATA.md` for the following fields:

- Subtitle
- Promotional text
- Description
- Keywords
- Review notes
- Support URL
- Privacy Policy URL

### Upload screenshots from Windows

You need iPhone screenshots. A Windows PC cannot run the iOS Simulator, so use the physical iPhone TestFlight build:

1. Open Santa Call from TestFlight on the iPhone.
2. Navigate to the Home, ringing, active call, wish list, and Settings screens.
3. Press the iPhone **Side button + Volume Up** at the same time.
4. Tap the screenshot thumbnail if you want to crop it.
5. Tap **Done** → **Save to Photos**.
6. Transfer the photos to Windows using iCloud Photos, iCloud.com, USB/Photos, or email.
7. In App Store Connect, scroll to **App Preview and Screenshots**.
8. Click the **+** button or **Choose File**.
9. Select the screenshots.
10. Drag them into the order you want.
11. Remove status-bar or private information if needed.
12. Click **Save**.

Use screenshots that visibly preserve the **PRETEND CALL** and **NOVELTY EXPERIENCE** framing. Do not make it look like a real incoming carrier call.

### Fill App Privacy

1. In the app record, click **App Privacy**.
2. Click **Get Started** or **Set Up**.
3. For tracking, choose **No, we do not use data to track users**.
4. For data collected by the developer, choose **No data collected** if the production app still has no analytics, account, backend, ads, or cloud sync.
5. Click **Publish** or **Save**.

Local-only wish names and kid names are not transmitted to the developer. If any future SDK adds analytics or cloud sync, update this section and the privacy policy before release.

### Fill age rating

1. Click **Age Rating**.
2. Click **Edit** or **Set Up**.
3. Answer the questionnaire truthfully. Santa Call has no violence, gambling, sexual content, drugs, profanity, or user-generated public content.
4. Click **Next**.
5. Click **Publish** or **Save**.

### App Review Information

1. Scroll to **App Review Information**.
2. Enter a real name, phone number, and support email.
3. For sign-in information, select that no sign-in is required.
4. In **Notes**, paste:

```text
Santa Call is a clearly fictional novelty app for parents and caregivers. It does not place a real phone call and does not use CallKit, the microphone, contacts, or emergency UI.

To review the main flow: open the app, choose any Santa scenario, leave the delay as Now, tap Ring Santa now, then tap Accept. The active screen contains bundled local audio clips, a timer, wish capture, and End pretend call. The Wish list tab supports local add/edit/fulfill/delete. The optional parent lock is in Settings and is off by default. No account or demo credentials are needed.
```

5. Click **Save**.

### Export compliance

If App Store Connect displays an Export Compliance section:

1. Click **Manage** or **Answer Questions**.
2. Answer based on the final binary and Apple's current questionnaire.
3. Santa Call does not implement custom non-exempt encryption or transmit data. Its PIN uses a local one-way hash and SecureStore; Face ID uses the OS result only.
4. Save the answer.

If Apple asks for a formal classification or the app's crypto implementation changes, stop and obtain the required export-compliance advice rather than guessing.

---

## 13. Submit for App Review

Before submitting, confirm the page shows no red required-field errors.

1. Click **Save**.
2. Click **Add for Review** at the top-right or bottom-right.
3. Review the summary page.
4. Click **Submit to App Review**.
5. Confirm the submission if Apple shows a confirmation dialog.

Choose **Manual Release** if you want to press the release button yourself after approval. Choose automatic release only if you want Apple to release it immediately after approval.

Monitor status under **App Store** → **iOS App**. App Review timing varies; do not promise a review date to testers.

---

## 14. Release after approval

If Manual Release was selected:

1. Open App Store Connect.
2. Click **My Apps** → **Santa Call**.
3. Open the approved version.
4. Click **Release This Version**.
5. Confirm **Release**.

After propagation, click the App Store link shown in App Store Connect and install the public version on a clean device.

---

## 15. Ship an update later

1. Edit `app.json` and change `version` from `1.0.0` to `1.0.1` or the next planned version.
2. Save and commit the change.
3. Push the branch.
4. In App Store Connect, click **+ Version or Platform**.
5. Choose **iOS**.
6. Enter the new version number.
7. Click **Create**.
8. Run checks again:

```powershell
npm run typecheck
npm test -- --coverage
```

9. Build again:

```powershell
npx eas-cli@latest build --platform ios --profile production
```

10. Submit again:

```powershell
npx eas-cli@latest submit --platform ios --profile production --latest
```

11. Wait for processing.
12. Select the new build on the new App Store version page.
13. Upload any changed screenshots or metadata.
14. Click **Add for Review**.
15. Click **Submit to App Review**.

`eas.json` has `autoIncrement: true` for production builds, so EAS can manage the iOS build number remotely. Never submit the exact same build number twice.
