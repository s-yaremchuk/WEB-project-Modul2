# Ukrzaliznytsia — Railway Ticket Booking System

> **Module 2 capstone project** — an integration of Labs 9 and 10 into a single, cohesive React SPA that simulates an end-to-end train ticket booking experience in the style of Ukraine's national railway operator Ukrzaliznytsia.

The application covers the complete user journey: searching and filtering available routes → selecting a wagon class → picking specific seats on an interactive wagon floorplan → filling in and validating passenger details → confirming and persisting the booking — all without a backend, using React state and `localStorage` as the data layer.

---

## 🛠 Tech Stack

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)
![React Router](https://img.shields.io/badge/React_Router-v7-CA4245?logo=reactrouter&logoColor=white&style=flat-square)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square)
![CSS Modules](https://img.shields.io/badge/CSS-Modules-1572B6?logo=css3&logoColor=white&style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black&style=flat-square)

| Concern            | Solution                                                  |
|--------------------|-----------------------------------------------------------|
| UI framework       | React 19                                                  |
| Routing            | React Router v7 (`BrowserRouter`, `useParams`, `useNavigate`) |
| Global state       | Context API (`BookingContext` + `useBooking` hook)         |
| Styling            | Vanilla CSS + CSS Modules + CSS custom properties          |
| Persistence        | `localStorage` (key: `uz_bookings`) via `BookingService`  |
| Typography         | Inter (Google Fonts), CSS variables for the UZ brand      |
| Bundler            | Vite 8                                                    |

---

## ✨ Features

- **Route search & filtering** — search across departure city, arrival city, and train number simultaneously; additionally filter by a specific travel date using a native date picker; both filters compose correctly
- **8 pre-loaded routes** — realistic mock dataset (Kyiv ↔ Lviv, Kyiv ↔ Odessa, Lviv ↔ Kharkiv, etc.) with full wagon manifests including class type, wagon number, seat count, and price per seat
- **Wagon class selector** — each train carries between 3 and 5 wagons across three classes: **Плацкарт** (54 seats, ₴350–620), **Купе** (36 seats, ₴450–920), **СВ** (18 seats, ₴820–1350); selecting a wagon clears the current seat selection
- **Interactive wagon floorplan (SeatMap)** — the wagon interior is rendered as a faithful visual layout in JSX/CSS, including conductor's cabin, corridor, and toilet; seat arrangement adapts per class:
  - *Плацкарт*: 9 sections × 4 main berths + 2 side berths = 54 seats total
  - *Купе*: 9 compartments × 4 berths = 36 seats
  - *СВ*: 9 compartments × 2 lower berths = 18 seats
- **Three-state seat colouring** — 🟢 Available (selectable), 🔵 Selected (current session, with CSS pulse animation), 🔴 Occupied (previously booked, loaded from `localStorage`, non-interactive)
- **Live booking summary** — seat numbers and real-time total price (`seats.length × wagon.price`) are displayed on both the seat map and the booking form
- **Passenger form with validation** — three validated fields: full name (letters, spaces, hyphens only), phone (`+380XXXXXXXXX` regex), email (RFC-compatible pattern); inline error messages appear on submit attempt; the submit button is disabled until at least one seat is chosen
- **Booking persistence** — confirmed bookings are saved as timestamped records in `localStorage`; on revisiting the same train/wagon, previously booked seats are loaded and rendered as occupied
- **Animated Toast notifications** — a slide-in toast with auto-dismiss confirms booking success or flags errors
- **Responsive layout** — CSS Grid adapts from single-column (mobile) to two-column booking layout (desktop); the wagon map has horizontal scroll on narrow viewports

---

## 🏗 Architecture

```
src/
├── App.jsx                       # Route table: / → Home, /booking/:trainId → Booking
├── main.jsx                      # Entry point: mounts BrowserRouter + BookingProvider
├── index.css                     # Global reset, CSS variables (UZ brand colours & spacing)
│
├── context/
│   └── BookingContext.jsx        # Global state slice: selectedTrain, selectedWagon,
│                                 # selectedSeats[], bookings[]; exposes toggleSeat,
│                                 # addBooking, clearSelection
│
├── services/
│   └── BookingService.js         # localStorage CRUD: getBookings(), saveBooking(),
│                                 # getBookedSeats(trainId, wagonId), clearBookings()
│
├── data/
│   └── trains.js                 # Static catalogue — 8 trains, each with a wagons[] array
│
├── pages/
│   ├── Home.jsx                  # Owns query + date filter state; renders SearchBar + TrainList
│   ├── Home.module.css
│   ├── Booking.jsx               # Resolves trainId param → loads train into Context;
│   │                             # handles booking submission; renders WagonSelector,
│   │                             # SeatMap, BookingForm, Toast
│   └── Booking.module.css
│
└── components/
    ├── SearchBar.jsx             # Controlled inputs; emits filter state via callback
    ├── TrainCard.jsx             # Presentational card; "Book" → navigate('/booking/:id')
    ├── TrainList.jsx             # Maps filtered trains array to TrainCard instances
    ├── WagonSelector.jsx         # Tab-style buttons from selectedTrain.wagons[]; sets Context
    ├── SeatMap.jsx               # Reads Context; computes bookedSeats from BookingService;
    │                             # renders wagon body per wagon type; calls toggleSeat on click
    ├── BookingForm.jsx           # Controlled form; validates on submit; calls onSubmit(data)
    └── Toast.jsx                 # Receives message + type; auto-dismisses after 3 s
```

### State Architecture

```
BookingContext
│
├── selectedTrain    ← set by Booking.jsx on mount (resolved from URL param)
├── selectedWagon    ← set by WagonSelector on tab click; resets selectedSeats
├── selectedSeats[]  ← toggled individually by SeatMap seat buttons
└── bookings[]       ← appended on successful form submission (in-memory mirror of localStorage)

BookingService (localStorage key: "uz_bookings")
└── reads/writes independently of Context; SeatMap calls getBookedSeats() on wagon change
```

### Data Flow — Booking Confirmation

```
BookingForm.handleSubmit()
  → validate() passes
  → onSubmit(passengerData) called
    → Booking.jsx: handleBookingSubmit()
      → builds booking record:
           { trainId, trainNumber, route, wagonId, wagonNumber, wagonType,
             seats[], passenger: { name, phone, email }, price }
      → BookingService.saveBooking(record)
           → appends to localStorage["uz_bookings"] with { id: Date.now(), createdAt }
      → setToast({ message, type: 'success' })
      → clearSelection()   ← resets selectedWagon + selectedSeats in Context
```

On next visit to the same wagon, `SeatMap` calls `BookingService.getBookedSeats(trainId, wagonId)` on mount/wagon-change and stores the result in local state — booked seat numbers are then rendered as red/disabled buttons.

### Design Decisions

**Why `BookingService` as a plain object (not a class or hook)?**
A plain object with methods is the simplest encapsulation for synchronous `localStorage` operations. It has no lifecycle, no side effects, and is trivially importable anywhere. If the persistence layer were replaced with an async API, it would become an async module behind the same interface — the call sites in `SeatMap` and `Booking.jsx` would need only minimal changes (`await`).

**Why is `SeatMap` layout data-driven, not hard-coded JSX?**
Each wagon type has a different geometric layout. Encoding the seat grid as a loop over computed indices (`base + 1 … base + 4` for Купе/Плацкарт, `base + 1 … base + 2` for СВ) rather than as literal JSX means a single `renderSeat(num, typeLabel)` function handles all three classes. Adding a fourth wagon type requires only one new rendering function and a `switch` case — no duplication.

**Why does `clearSelection()` run on `Booking.jsx` unmount?**
When the user navigates back to the home page, the Context retains `selectedWagon` and `selectedSeats` from the previous session. If they revisit the same or a different train, stale seat selections would be pre-checked. Calling `clearSelection()` in the `useEffect` cleanup ensures each booking session starts fresh.

**CSS Modules + CSS variables for brand consistency**
All Ukrzaliznytsia brand values (navy `#003087`, gold `#FFD700`, radii, shadows) are defined once as CSS custom properties in `index.css`. Component `.module.css` files reference these variables — changing the brand palette requires editing a single file.

---

## 🚀 Installation & Running

**Prerequisites:** Node.js ≥ 18

```bash
# 1. Clone the repository
git clone https://github.com/s-yaremchuk/WEB-project-Modul2.git
cd WEB-project-Modul2

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. No backend, no environment variables, no API keys required.

```bash
# Production build (outputs to /dist)
npm run build
```

---

## 📖 Usage

### Complete booking flow

| Step | What to do |
|------|-----------|
| **1. Search** | Type a city name or train number in the search field on the home page |
| **2. Filter** | Optionally select a travel date to narrow results |
| **3. Select train** | Click **"Book"** on any card → navigates to `/booking/:trainId` |
| **4. Choose wagon** | Click a wagon card in the `WagonSelector` panel (Плацкарт / Купе / СВ) |
| **5. Pick seats** | Click green seats on the floorplan to select; click again to deselect |
| **6. Fill form** | Enter full name, phone (+380...), and email in the passenger form |
| **7. Confirm** | Click **"Book ticket"** → success toast appears, seats turn red |
| **8. Revisit** | Navigate back and re-enter the same wagon — booked seats are red and non-interactive |

### Seat map legend

| Colour | State |
|--------|-------|
| 🟢 Green | Available — click to select |
| 🔵 Blue + pulse | Selected in current session |
| 🔴 Red | Occupied — booked in a previous session |

### Available routes in the mock dataset

| Train | Route | Duration | Classes |
|-------|-------|----------|---------|
| 091К | Kyiv → Lviv | 6h 15m | Плацкарт, Купе, СВ |
| 043Щ | Kyiv → Odessa | 7h 35m | Плацкарт, Купе |
| 012Ш | Lviv → Kharkiv | 14h 30m | Плацкарт, Купе, СВ |
| 075К | Dnipro → Kyiv | 7h 15m | Купе, СВ |
| 108П | Zaporizhzhia → Lviv | 16h 50m | Плацкарт, Купе |
| 067Л | Kyiv → Zaporizhzhia | 6h 25m | Плацкарт, Купе |
| 023К | Kharkiv → Odessa | 12h 45m | Плацкарт, Купе, СВ |
| 055Щ | Odessa → Kyiv | 7h 40m | Купе, СВ |

---

## 🔍 Challenges & Learnings

**Generating accurate Плацкарт seat geometry**
Плацкарт wagons differ from Купе and СВ not just in seat count but in physical layout: each section has a 4-berth main compartment *and* a 2-berth side compartment separated by a corridor. The numbering convention is non-trivial — main berths go 1–36 sequentially, while side berths count *down* from 54. Encoding this as a loop with `sideLower = 54 - (i * 2 + 1)` required careful index math and testing against a real Укрзалізниця wagon diagram.

**Keeping booked seats accurate after confirmation**
After a booking is saved, the seat map needs to reflect the new state without a full page reload. The `useEffect` in `SeatMap` has `selectedSeats` in its dependency array — when seats are cleared by `clearSelection()` after booking, the effect re-runs and re-reads `BookingService.getBookedSeats()`, which now returns the just-booked seats. This creates a reactive loop: book → clear → re-read → update occupied → UI reflects truth.

**Form validation timing**
Three approaches were considered: validate on every keystroke (too aggressive), validate only on submit (late feedback), or validate per-field on `onChange` only after the first submit attempt. The chosen approach validates the whole form on submit and clears individual field errors on `onChange` once the user starts correcting them — this balances immediate feedback with a non-intrusive first-fill experience.

**Context vs. prop drilling for deeply nested components**
`BookingForm` needs `selectedSeats` and `selectedWagon` (to calculate price); `SeatMap` needs `selectedTrain`, `selectedWagon`, `selectedSeats`, and `toggleSeat`; `WagonSelector` needs `selectedTrain` and the wagon setter. All of these are siblings or cousins in the tree rooted at `Booking.jsx`. Passing all of this state as props would make `Booking.jsx` a bloated hub and force `TrainList`/`WagonSelector` to accept props they don't use. Context with the `useBooking()` hook gives each component direct, named access to exactly what it needs.

---

## 🔭 Roadmap / What Could Be Improved

- [ ] Replace the static `trains.js` dataset with calls to the real Ukrzaliznytsia API (or an open-source timetable API)
- [ ] Add user authentication (JWT) so bookings are tied to an account rather than the browser
- [ ] Build a "My tickets" page that reads from `localStorage` (or a server) and renders all confirmed bookings
- [ ] Support multi-passenger booking (enter data for each selected seat individually)
- [ ] Add QR-code generation for the confirmed ticket (using a library such as `qrcode.react`)
- [ ] Write end-to-end tests covering the full booking flow with Playwright

---

## 👤 Author

**Serhii Yaremchuk** — 2nd year student, Client-Side Programming course  
GitHub: [s-yaremchuk](https://github.com/s-yaremchuk)
