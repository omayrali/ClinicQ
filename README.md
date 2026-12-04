<p align="center">
  <img src="src/public/images/ClinicQ-logo-blue.png" alt="ClinicQ logo" width="420" />
</p>

# ClinicQ

ClinicQ is a mobile app for booking appointments at single-doctor outpatient clinics. Patients find a doctor, pick a free time slot and manage their bookings. Clinic staff manage the doctor's schedule and the day's appointments.

## Tech stack

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Database-3FCF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PostGIS-4169E1?logo=postgresql&logoColor=white)
![NativeWind](https://img.shields.io/badge/NativeWind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-30-C21325?logo=jest&logoColor=white)
![Google](https://img.shields.io/badge/Google-Sign--in-4285F4?logo=google&logoColor=white)

| Area | Technology |
| --- | --- |
| App | React Native, Expo SDK 58, TypeScript |
| Navigation | Expo Router (file-based routing) |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Backend | Supabase: Auth, Postgres, Storage |
| Location | PostGIS, `expo-location`, `react-native-maps` |
| Notifications | `expo-notifications` (local) |
| Forms | Zod validation |
| Feedback | Sonner toasts (`sonner-native`) |
| Testing | Jest with `jest-expo` |

## Features

### Patients

- Sign up, log in (email and password, or Google) and reset a forgotten password with a 6-digit email code
- Home screen with the next appointment, specialties, nearby clinics (by location) and top-rated doctors
- Search doctors by name or specialty, with price and rating filters
- Doctor profile with experience, rating, fee, bio and a clinic map with directions
- Book, reschedule and cancel appointments
- Local notifications for confirmations and reminders, plus an in-app notification list

### Clinic staff

- Dashboard of the day's appointments
- Manage the doctor's working schedule and profile

## Architecture

The app follows MVVM, organised by feature (`src/features/<feature>`):

- **Model**: TypeScript interfaces in `src/models`
- **View**: screens and components, presentation only
- **ViewModel**: one custom hook per screen (for example `useBooking`, `useSearch`), holding state and calling repositories
- **Repository**: `src/data/repositories/*.repo.ts`, the only code that reads or writes data (Supabase)

Dependencies go one way: View → ViewModel → Repository → Supabase.

Booking, cancelling and rescheduling run as Postgres functions (`supabase/migrations/*_booking_functions.sql`), so each one succeeds or fails as a whole and two patients cannot book the same slot.

## Project structure

```text
src/
  app/            Routes (Expo Router): (auth), (patient), (staff)
  features/       auth, booking, doctors, appointments, notifications, profile, staff
  data/           Supabase client and repositories
  models/         TypeScript interfaces
  services/       Device services: local notifications, location
  components/ui/  Shared UI components
  constants/      Error messages and image assets
  theme/          Colors, spacing and fonts
supabase/
  migrations/     Database schema, policies and functions
  seed.sql        Sample clinics, doctors and schedules
```

## Getting started

### 1. Install

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase project's values:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
SUPABASE_PASSWORD=
```

Never commit `.env.local`.

### 3. Database

Link the Supabase CLI to your project, then apply the migrations:

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

To load the sample data, run `supabase/seed.sql` in the Supabase SQL editor. Re-running it deletes and recreates the sample clinics and doctors, along with their slots and appointments.

### 4. Run the app

```bash
npx expo start
```

- **iOS simulator**: press `i`. The CLI installs the matching Expo Go automatically.
- **Phone**: install Expo Go (it must support SDK 58) and scan the QR code. The phone and computer must be on the same Wi-Fi network. If they cannot reach each other, use `npx expo start --tunnel`.

Google sign-in needs the app's redirect URLs (`exp://**` and `clinicq://**`) in Supabase under Authentication → URL Configuration.

## Commands

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the development server |
| `npx expo start -c` | Start with a cleared cache |
| `npx tsc --noEmit` | Type-check the project |
| `npm test` | Run the unit tests (Jest with `jest-expo`) |
| `npm run lint` | Run ESLint |
