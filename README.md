# Arupadai Yatra

An Expo app for organizing a six-temple pilgrimage and tracking the group’s contributions, expenses, visits, and settlement.

## Run locally

```sh
npm ci
npx expo start
```

Open Android, iOS, or web from the Expo terminal. Run `npx expo lint` and `npx tsc --noEmit` to check changes.

From the welcome screen, choose **Begin your yatra** and continue as an organizer or member. Both paths accept any 10-digit number and demo OTP `123456`. Organizers create or reopen the local trip. Members enter sample invitation code `VEL108` to open the read-only member view.

**Explore sample trip** opens the prefilled preview. In preview mode, **More** lets you switch roles or reset the sample as the organizer. The app keeps one local trip separate from the sample. Organizer changes and receipt photos stay on the device or browser where they were saved.

The app always opens on the welcome screen. **Continue saved yatra** is available while your session is active. **More → Sign out** ends the session and preserves the trip and its records. **More → Return to welcome** keeps your session active.

Reports can be printed on mobile and web. The web app copies a text summary, and the native app opens the system share sheet.

## Project structure

| Location | What belongs here |
| --- | --- |
| `src/app` | Expo Router layouts and screen routes |
| `src/components/ui` | Design-system controls and primitives |
| `src/components/common` | Shared screen, form, list, and feedback layouts |
| `src/components/devotional` | Vel branding, temple artwork, and temple progress |
| `src/features` | Onboarding, collections, expenses, temples, reports, and trip logic |
| `src/store/yatra.ts` | Sign-in state, local workspace persistence, and organizer write checks |
| `src/theme/palette.json` | Shared colors for NativeWind, icons, and reports |
| `tailwind.config.js` | Typography, radii, and control sizes |

Ledger amounts are stored as integer paise. A personal expense contributes to the shared cost and credits the person who paid. Group cash only decreases when the expense was paid from group funds. Settlement distributes rounding remainders one paisa at a time so shares sum to the recorded total.

## Production scope

SMS and invitation codes currently demonstrate the onboarding flow using sample data. Real multi-device trips need a backend for authentication, membership and permissions, synchronization, backups, and shared receipt storage. The app records payments and calculates balances locally. Any money transfers happen outside the app.
