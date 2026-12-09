# RangeGo - Driving Range Bay Booking Platform

[![CI](https://github.com/izzhazriq/rangego/actions/workflows/ci.yml/badge.svg)](https://github.com/izzhazriq/rangego/actions/workflows/ci.yml)

A premium Apple-inspired mobile application for booking driving range bays in Malaysia, built with React Native, Expo, and Supabase.

<p align="center">
  <img src="docs/screenshots/explore.png" width="19%" alt="Explore screen with featured ranges" />
  <img src="docs/screenshots/range.png" width="19%" alt="Range page with photo, rating, hours and price" />
  <img src="docs/screenshots/book.png" width="19%" alt="Booking flow with numbered steps" />
  <img src="docs/screenshots/pass.png" width="19%" alt="Booking pass with QR code" />
  <img src="docs/screenshots/tips.png" width="19%" alt="Tips and tricks with diagrams" />
</p>

## 🎯 Features

### Authentication & User Management
- User Sign Up, Login, and Logout (Email/Password via Supabase Auth)
- User Profile Screen with editable profile details (Name, Phone Number, Handicap Level)
- Secure token storage using Expo SecureStore

### Main Business Process (CRUD Operations)
- **CREATE:** Book a Driving Range Bay (Select Range, Bay Type, Date, Time Slot, Duration, Player Count)
- **READ:** Browse featured Malaysian Driving Ranges with filters, view real-time bay availability, view "My Bookings" list
- **UPDATE:** Reschedule or modify existing active bookings
- **DELETE:** Cancel a booking (updates booking status)

### Business Features
- Monetization/Pricing model display (Peak vs. Non-Peak hour rates in MYR)
- Special add-ons (Club Rental +RM30, TrackMan Analytics +RM50, etc.)
- QR code confirmation for bookings

### Navigation & UX
- Bottom Tab Navigation with 5 main sections:
  1. **Explore / Home:** Your next session, featured ranges with photos, search, offers, tips
  2. **Book:** Six numbered steps with a sticky total bar, using each range's own opening hours
  3. **Tips:** Tips & tricks for golfers, with diagrams and YouTube lessons
  4. **My Bookings:** Active & past reservations with QR codes
  5. **Profile:** Account details, settings, and logout
- Range pages show a photo, today's hours, the weekly timetable, the walk-in ball price (with its source), and directions in Maps
- Booking passes have Directions and Share buttons
- Haptic feedback on iOS and Android

### Tips & Tricks
Eight short guides: grip, setup and ball position, the swing, iron contact, the driver, a 45-minute range session plan, range etiquette, and reading TrackMan data. Each guide has steps, a drill, an original diagram (`components/TipIllustration.tsx`), and links to free YouTube lessons. Videos open in the in-app browser.

## 🎨 Design System

### Apple Human Interface Guidelines Aesthetic
- **Dark Theme Base:** #000000 with raised surfaces #111113 / #1C1C1F
- **Accent:** Emerald gradient (#3BF5A6 to #00B884) for actions
- **Luxury touch:** Champagne gold gradient (#F7E6A8 to #D2A148) for peak hours, premium bays and highlights
- **Glassmorphism:** Blur effects on the tab bar and sticky bars
- **Typography:** iOS type scale (34 pt large titles, 22 pt section titles)
- **Tokens:** `constants/Colors.ts` holds colours, gradients, radii, spacing and type

## 🛠️ Tech Stack

- **Framework:** React Native with Expo (SDK 58)
- **Navigation:** Expo Router (file-based routing)
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security)
- **Storage:** Expo SecureStore + AsyncStorage
- **Icons:** @expo/vector-icons (Ionicons)
- **Gradients:** expo-linear-gradient
- **Blur Effects:** expo-blur
- **Images:** expo-image (remote photos with a gradient fallback)
- **Haptics / browser:** expo-haptics, expo-web-browser
- **Diagrams:** react-native-svg

## 📁 Project Structure

```
RangeGo/
├── app/
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx      (blurred tab bar)
│   │   ├── index.tsx        (Explore: search, state filter, promotions)
│   │   ├── bays.tsx         (Book and reschedule flow)
│   │   ├── tips.tsx         (Tips & tricks list)
│   │   ├── bookings.tsx     (My Bookings: upcoming, past and cancelled)
│   │   └── profile.tsx
│   ├── booking/
│   │   └── [id].tsx         (Booking detail, QR code, reschedule, cancel)
│   ├── range/
│   │   └── [id].tsx         (Range detail, prices with source, hours, maps)
│   ├── tips/
│   │   └── [id].tsx         (One tip: steps, drill, videos)
│   └── _layout.tsx          (Root layout and sign-in redirect)
├── components/              (UI kit, range photo and cards, tip diagrams, video cards)
├── constants/
│   └── Colors.ts
├── data/
│   ├── sample.ts            (Ranges with prices, sources, hours and photo credits)
│   ├── rangePhotos.ts       (Bundled range photos)
│   └── tips.ts              (Tips & tricks content and video links)
├── lib/
│   ├── api.ts               (Data layer: Supabase or demo storage)
│   ├── AuthContext.tsx
│   ├── pricing.ts           (Peak / non-peak pricing)
│   ├── storage.ts           (SecureStore with AsyncStorage fallback)
│   └── supabase.ts
├── supabase/
│   └── schema.sql
├── types/
│   └── index.ts
├── app.json
├── package.json
└── tsconfig.json
```

## 🗄️ Database Schema

### Tables
1. **profiles** - User profiles (id, full_name, phone, email, role, handicap_level)
2. **driving_ranges** - Range information (name, location, prices with source, opening hours, photo, amenities)
3. **bays** - Individual bays (bay_number, bay_type, is_trackman, status)
4. **bookings** - User bookings (date, time, price, status, qr_code)
5. **add_ons** - Optional add-ons (name, price, category)

### Row Level Security (RLS)
- Users can only view/edit their own profile
- Users can only view/create their own bookings
- Driving ranges and bays are publicly readable
- Admins have full access to all data

## 🚀 Getting Started

### Prerequisites
- Node.js 20 or newer
- The Expo Go app (SDK 58) on your phone, or an Android/iOS simulator

### Run it in demo mode (no backend)

```bash
git clone https://github.com/izzhazriq/rangego.git
cd rangego
npm install
npm start
```

Scan the QR code with Expo Go. With no Supabase settings the app runs in **demo mode**: it uses the bundled sample ranges, any email with a 6+ character password signs in, and bookings are saved on the device. Some time slots show as taken to imitate other customers.

### Connect Supabase

1. Create a project at https://supabase.com.
2. Open the SQL Editor and run `supabase/schema.sql`. It creates the tables, security rules and sample data.
3. Copy `.env.example` to `.env` and fill in the values from Project Settings → API:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Restart with `npx expo start --clear`.

To make someone an admin, run in the SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

### Useful scripts
- `npm run typecheck`: TypeScript check
- `npm test`: unit tests (Jest)
- `npm run export:web`: build the web version into `dist/`

### Tests
- `__tests__/pricing.test.ts`: pricing, peak hours, opening hours, slot overlaps, and that every range's rates follow the pricing formula
- `__tests__/data.test.ts`: every range has a photo and bays, the Supabase seed matches the demo data, and every tip has steps and videos
- `supabase/tests/checks.sql`: loads the schema into Postgres and checks the database rules (server-side price, opening hours, no double booking)

CI runs all of these on every pull request. To run the database checks locally against an empty Postgres database:

```bash
psql -v ON_ERROR_STOP=1 -f supabase/tests/auth_stub.sql -f supabase/schema.sql -f supabase/tests/checks.sql
```

## 📱 Sample Data

`data/sample.ts` holds six real Malaysian ranges. `supabase/schema.sql` seeds the same rows.

| Range | Walk-in balls | Source | Bay rate (off-peak / peak) |
|---|---|---|---|
| TPC Kuala Lumpur (former KLGCC) | RM 60 / 240 balls | [TPC press release, 2019](https://tpc.com/press-releases/tpc-kuala-lumpurs-cashless-driving-range-reopens/) | RM 30 / 38 |
| Tropicana GCC, Petaling Jaya | RM 18 / 100 balls | [Range guide](https://myweekendplan.asia/top-best-golf-driving-ranges-in-kl-selangor/) | RM 22 / 28 |
| Saujana Golf Academy | RM 20 / 100 balls | Estimate (only an old forum report found) | RM 24 / 30 |
| Horizon Hills, Johor | RM 15 / 100 balls | Estimate (no published price) | RM 18 / 23 |
| Bukit Jalil G&CR | RM 12 / 100 balls | [KL range directory](https://deemples.com/blog/driving-ranges-in-kuala-lumpur) | RM 14 / 18 |
| Penang Golf Club | RM 17.30 / 100 balls | [Club website](https://penanggolfclub.com.my/golf/driving-golf/) | RM 21 / 26 |

Prices found online can be out of date. The app labels each price as **published** or **estimated** and links to its source.

Photos are bundled in `assets/ranges/`, so they show offline. Tropicana, Horizon Hills and Penang use photos from the clubs' own websites; these belong to the clubs, so replace them before publishing the app. TPC KL (clubhouse) and Saujana (entrance) use Wikimedia Commons photos. Bukit Jalil has no free photo, so it uses a generic driving range photo marked **Illustrative**. Credits show on each range page.

## 💰 Pricing Model

Malaysian ranges sell balls by the bucket. RangeGo turns that into an hourly bay rate:

- **Off-peak hourly rate** = price per ball × 120 balls (about one hour of practice), rounded to RM 1
- **Peak (5 PM onward)** = off-peak × 1.25, rounded to RM 1
- **TrackMan bay** = 1.5 × the standard rate
- **Premium bay** = 2 × the standard rate

Bookings must fit inside the range's opening hours for that day. The database checks this and calculates the price itself.

### Add-ons
- Club Rental Set: RM 30
- TrackMan Performance Analytics: RM 50
- Premium Ball Bucket (100 balls): RM 25
- Glove & Tee Pack: RM 45
- Video Swing Analysis: RM 35
- Refreshment Package: RM 20
- Pro Lesson Add-on (30 min): RM 80

## 🔐 Security Features

- Supabase Auth for sign-up, sign-in and automatic token refresh
- Row Level Security on every table
- Users cannot change their own role, mark bookings completed, or reopen cancelled bookings
- The database calculates every booking price, so the app cannot send a different total
- A database constraint stops two active bookings from overlapping on the same bay
- Taken time slots are shown without revealing who booked them
- Session tokens are stored with Expo SecureStore, with an AsyncStorage fallback on web

## 📄 License

This project is built for educational purposes.

## 👥 Contributing

This is an academic project. Contributions and feedback are welcome!

---

Built with ❤️ using React Native, Expo, and Supabase
