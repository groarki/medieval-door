# Lab 9 – Gestures: the Sealed Door

Expo (SDK 58) app for Android and iOS.

```bash
npm install
npx expo start     # scan the QR code with Expo Go
```

Solution: Fire → Water → Sun → Earth (top-left, bottom-right, top-right, bottom-left)
in one stroke, then press and hold the door handles for 1.5 seconds.

- `src/logic` – secret pattern, hit testing and door coordinates
- `src/hooks/use-door-lock.ts` – lock states, alerts and haptics
- `src/components/door-lock.tsx` – pan and long press gestures, drawing and animations
- `src/components/story-modal.tsx` – modal window for the corridor and chamber stories
- `src/app` – the door screen
