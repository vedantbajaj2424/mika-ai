# Mika AI — Android starter

This is the first native Android project for Mika. It includes a procedural Three.js 3D avatar (no external 3D model file), an animated idle pose, chat UI, and text-to-speech playback.

## Important current status
- The 3D avatar and app UI are implemented.
- Chat currently runs in demo mode until a secure AI backend URL is configured.
- Voice playback uses Android text-to-speech. Live microphone input / speech-to-text is not included yet.
- The avatar is a procedural prototype, not a production-quality rigged character. The Three.js library is loaded from a CDN, so the avatar needs internet access.

## Build an APK using only your phone
1. Open https://snack.expo.dev or https://expo.dev in your phone browser and sign in / create an Expo account.
2. For a full cloud build, open Expo's EAS Build dashboard: https://expo.dev/accounts
3. This ZIP is a complete Expo project. To run the EAS command-line build, the project must be uploaded to a Git repository or opened in an environment that can run Node.js. On a phone-only workflow, use a cloud development environment such as GitHub Codespaces in Safari.
4. In the project terminal run:
   ```bash
   npm install
   npx expo install react-native-webview expo-speech
   npm install -g eas-cli
   eas login
   eas build:configure
   eas build --platform android --profile preview
   ```
5. When the build finishes, open the APK link from Expo on your Android phone and install it. Android may ask you to allow installs from that browser.

## Add live AI
Deploy a small HTTPS backend that accepts:
```json
{ "message": "Hi Mika", "history": [] }
```
and returns:
```json
{ "reply": "Hey! 💗" }
```
Then set `AI_BACKEND_URL` near the top of `App.js` to that endpoint and rebuild. Keep the model-provider API key on the server; never put it in the mobile app.

## Next implementation steps
1. Connect a real AI backend and persistent conversation memory.
2. Add microphone speech-to-text and hands-free voice sessions.
3. Replace the procedural avatar with a licensed rigged GLB/VRM character and add lip-sync, expressions, and touch reactions.
4. Add account, privacy, and memory controls.
