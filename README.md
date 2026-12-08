# RangeGo - Driving Range Bay Booking Platform

A premium Apple-inspired mobile application for booking driving range bays in Malaysia, built with React Native, Expo, and Supabase.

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
- Bottom Tab Navigation with 4 main sections:
  1. **Explore / Home:** Featured ranges, search, promotions
  2. **Book:** Interactive bay selection & booking flow
  3. **My Bookings:** Active & past reservations with QR codes
  4. **Profile:** Account details, settings, and logout

## 🎨 Design System

### Apple Human Interface Guidelines Aesthetic
- **Dark Theme Base:** #000000 / #1C1C1E
- **Accent Color:** Neon Emerald Green (#00E676)
- **Glassmorphism:** Blur effects on tab bar and overlays
- **Typography:** Clean hierarchy with rounded corners
- **Borders:** Subtle rgba(255,255,255,0.1) borders

## 🛠️ Tech Stack

- **Framework:** React Native with Expo (SDK 58)
- **Navigation:** Expo Router (file-based routing)
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security)
- **Storage:** Expo SecureStore + AsyncStorage
- **Icons:** @expo/vector-icons (Ionicons)
- **Gradients:** expo-linear-gradient
- **Blur Effects:** expo-blur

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
│   │   ├── bookings.tsx     (My Bookings: upcoming, past and cancelled)
│   │   └── profile.tsx
│   ├── booking/
│   │   └── [id].tsx         (Booking detail, QR code, reschedule, cancel)
│   ├── range/
│   │   └── [id].tsx         (Range detail, amenities, hourly rates)
│   └── _layout.tsx          (Root layout and sign-in redirect)
├── components/              (UI kit, range card, auth header)
├── constants/
│   └── Colors.ts
├── data/
│   └── sample.ts            (Demo-mode ranges, bays, add-ons)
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
2. **driving_ranges** - Range information (name, location, state, pricing, amenities)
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
- `npm run export:web`: build the web version into `dist/`

## 📱 Sample Data

The database schema includes sample Malaysian driving ranges:
- KLGCC Golf Range (Kuala Lumpur)
- Tropicana Golf Range (Selangor)
- Saujana Golf Range (Selangor)
- Horizon Hills Golf Range (Johor)
- Bukit Jalil Golf Range (Kuala Lumpur)
- Penang Golf Range (Penang)

## 💰 Pricing Model

### Non-Peak Hours (7:00 AM - 5:00 PM)
- Standard Bay: RM 40-65/hour
- TrackMan Bay: RM 60-97.50/hour (1.5x multiplier)
- Premium Bay: RM 80-130/hour (2x multiplier)

### Peak Hours (5:00 PM - 10:00 PM)
- Standard Bay: RM 70-100/hour
- TrackMan Bay: RM 105-150/hour (1.5x multiplier)
- Premium Bay: RM 140-200/hour (2x multiplier)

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
