# Arupadai Yatra

An Expo app for organizing a six-temple pilgrimage and tracking the group’s contributions, expenses, visits, and settlement.

## Run locally

```sh
npm ci
npx expo start
```

Open Android, iOS, or web from the Expo terminal. Run `npx expo lint` and `npx tsc --noEmit` to check changes.

With no API URL configured, choose **Begin your yatra** and enter a sample mobile number and demo OTP `123456`. Use `9000000099` for the sample organizer or `9000000002` and invitation code `VEL108` to join the sample as Senthil. First-time sign-ins also complete a name profile. Create or join trips from **My Yatras**. Organizers can share a local invitation from **More** or generate a private linking code for an existing adult devotee without a phone number.

**Explore sample trip** opens the prefilled preview. In preview mode, **More** lets you switch roles, reset the sample as the organizer, or open the **Family worked example**. The family example splits ₹280 among three adults and one child. Each adult has an ₹80 share and the child has a ₹40 share. Organizer changes and receipt photos stay on the device or browser where they were saved.

The app always opens on the welcome screen. **Continue saved yatra** is available while your session is active. **More → Sign out** ends the session and preserves the trip and its records. **More → Return to welcome** keeps your session active.

Reports can be printed on mobile and web. The web app copies a text summary, and the native app opens the system share sheet.

## Project structure

| Location                    | What belongs here                                                      |
| --------------------------- | ---------------------------------------------------------------------- |
| `src/app`                   | Expo Router layouts and screen routes                                  |
| `src/components/ui`         | Design-system controls and primitives                                  |
| `src/components/common`     | Shared screen, form, list, and feedback layouts                        |
| `src/components/devotional` | Vel branding, temple artwork, and temple progress                      |
| `src/features`              | Onboarding, collections, expenses, temples, reports, and trip logic    |
| `src/store/yatra.ts`        | Sign-in state, local workspace persistence, and organizer write checks |
| `src/theme/palette.json`    | Shared colors for NativeWind, icons, and reports                       |
| `tailwind.config.js`        | Typography, radii, and control sizes                                   |

Ledger amounts are stored as integer paise. Adults count as two expense shares and children count as one. Personal expenses contribute to the shared cost and credit the devotee who paid. Finalization locks the roster, contributions, and expenses. Recorded refunds and dues adjust group cash, and the organizer can close the trip after every balance clears.

## Production scope

When configured, the backend handles authentication, trip access, shared records, receipt storage, and settlement. The app records payments and refunds made outside the app.

## Connect the backend

Set `EXPO_PUBLIC_API_URL` in `.env.local` using `.env.example` as a template, then restart Expo. Use `http://localhost:4000/api/v1` for the iOS simulator or local web, `http://10.0.2.2:4000/api/v1` for the Android emulator, or an API address reachable from a physical device. For LAN development, bind the backend to `0.0.0.0` and use your computer’s LAN address. Use HTTPS for deployed builds.

Run the API in the sibling `arupadai-yatra-backend` project with a migrated and seeded database. Match its `WEB_ORIGIN` to the Expo web origin when using a browser. Set `INVITE_WEB_ORIGIN` to the hosted app origin for shareable invitation links, and configure `RECEIPT_DOWNLOAD_ORIGIN` so devices can open signed receipt URLs. Phone sign-in uses the backend SMS provider. The default mock SMS provider does not deliver texts.

Backend trips sync after each save. Use **More → Refresh yatra** to load changes from another device. Native builds remember the session with Expo SecureStore. Browser sessions last until the page reloads. Rebuild any existing native development client to include SecureStore.

For local testing, start the backend with `npm run dev:mobile` and use the dummy code configured in its development environment. Changes to a signed-in yatra are saved in PostgreSQL. Organizers can correct roster entries and contributions from **Members**, update stops from **Journey timeline**, and review the activity log from **More**.

Leave `EXPO_PUBLIC_API_URL` unset for demo sign-in. **Explore sample trip** stays available when the API is configured. Existing device-only trips stay in local storage.
