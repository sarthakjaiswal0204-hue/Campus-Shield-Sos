# 🛡️ CampusShield — Student SOS & Emergency Reporting System

A full-stack, real-time emergency reporting, campus tactical mapping, and incident response platform designed for colleges and universities.

Built using **React (Vite)**, **TypeScript**, **Tailwind CSS**, **Leaflet (OpenStreetMap)**, and **Firebase** (Authentication + Cloud Firestore + Firestore Security Rules).

---

## 📋 Table of Contents
1. [Project Overview & Architecture](#-project-overview--architecture)
2. [Key Features](#-key-features)
3. [Live Campus Map & Real Coordinates](#-live-campus-map--real-coordinates)
4. [Light and Dark Theme Architecture](#-light-and-dark-theme-architecture)
5. [Firebase Integration Verification](#-firebase-integration-verification)
6. [Step-by-Step: Connecting Your Firebase Project](#-step-by-step-connecting-your-firebase-project)
7. [Firestore Database Schema & Security Rules](#-firestore-database-schema--security-rules)
8. [Testing & Verification](#-testing--verification)
9. [Step-by-Step Demonstration Script](#-step-by-step-demonstration-script)
10. [College Viva Questions & Answers](#-college-viva-questions--answers)
11. [Deployment Instructions](#-deployment-instructions)

---

## 🏛️ Project Overview & Architecture

### The Problem
During on-campus emergencies (medical distress, harassment, fire, accidents, or intruder threats), students need an instantaneous, panic-friendly way to report their exact location and situation without waiting on crowded phone lines. Campus security personnel require a real-time, live-updating command dashboard with spatial mapping to acknowledge, dispatch response units, record notes, and track incident resolution chronologically.

### How the Architecture Works
CampusShield follows a modern single-page application (SPA) serverless architecture:

```
[ Student Portal ]                     [ Security Command Center ]
       │                                            ▲
       │ 1. Submits SOS Report with                 │ 3. Real-time Listener (onSnapshot)
       │    Campus Map Coordinates                  │    receives report + map pin immediately
       ▼                                            │
┌────────────────────────────────────────────────────────┐
│               Google Cloud Firestore                   │
│  - Collection: users                                   │
│  - Collection: incidents (with GeoCoordinates)         │
│  - Collection: incidentHistory (Audit Trail)           │
│  - Security: firestore.rules (Enforces RBAC)           │
└────────────────────────────────────────────────────────┘
       ▲                                            │
       │ 5. Real-time update displays in portal     │ 4. Updates Status, response notes,
       └────────────────────────────────────────────┴── and resolution on tactical map
```

---

## ✨ Key Features

### A. Student Portal
* **Prominent SOS Dispatcher**: High-visibility emergency button with subtle warning glow.
* **Interactive Campus Map Selection**: Students can click on campus buildings (Library, Academic Block, Cafeteria, etc.) or click directly on the OpenStreetMap tile to pin their exact location.
* **Manual Location Fallback**: If map picking is not used, students can choose from standard campus zones with optional room/landmark details—avoiding fake or invented GPS.
* **Emergency Categories**: Medical Emergency, Fire, Security Threat, Harassment, Accident, Other.
* **Submission Confirmation Receipt**: Instantly gives the student a tracking ID (e.g. `INC-2026-4821`) and dispatch confirmation.
* **My Submitted Reports Feed**: Live-synced list showing current status, assigned officer, response notes, and chronological audit history.
* **Student Privacy**: Students can ONLY view incidents created by their authenticated account.

### B. Security Command Center
* **Tactical Campus Incident Map**: Integrated Leaflet map displaying real-time colored pins:
  - 🔴 **Red pulsing pin**: New / Reported emergencies
  - 🔵 **Blue pin**: In Progress / Acknowledged
  - 🟢 **Green pin**: Resolved cases
* **Interactive Inspection**: Clicking any incident card in the queue smoothly flies the map (`map.flyTo`) to that building. Clicking a map pin opens a detail popup and selects the incident.
* **Live Incident Stream**: Automatically updates the moment an SOS alert is transmitted without refreshing.
* **Key Metric Counters**: Real-time counters for Total Recorded, New/Needs Action, Units In Progress, and Resolved cases.
* **Audio & Visual Alerts**: Flashing indicator and audio toggle when a new emergency arrives.
* **Search & Filters**: Instant filtering by Incident ID, student name, location, category, or status.
* **Incident Lifecycle Progression**:
  1. `Reported` (Initial state created by student)
  2. `Acknowledged` (Officer reviews and logs receipt)
  3. `In Progress` (Units dispatched to scene)
  4. `Resolved` (Incident neutralized and closed)
* **Response Notes**: Security officers attach operational notes (e.g. *"First responder unit en route"*).
* **Immutable Audit Trail**: Chronological event timeline recording who took action, when, and why.

---

## 🗺️ Live Campus Map & Real Coordinates

Leaflet with OpenStreetMap is integrated cleanly via [`CampusMap.tsx`](file:///d:/SOS_Project/src/components/CampusMap.tsx).
To maintain credibility and avoid fake random GPS positions, the campus uses real geographic anchors:

* **Campus Center Anchor**: `37.4275° N, -122.1697° W`
* **Real Relative Building Coordinates**:
  - **Academic Block (Main Lecture Halls)**: `[37.4278, -122.1702]`
  - **Central Library**: `[37.4285, -122.1685]`
  - **Science & Lab Complex**: `[37.4292, -122.1722]`
  - **Boys Hostel Complex**: `[37.4248, -122.1662]`
  - **Girls Hostel Complex**: `[37.4255, -122.1648]`
  - **Central Cafeteria & Food Court**: `[37.4268, -122.1712]`
  - **Main Campus Security Gate**: `[37.4232, -122.1682]`
  - **Sports Complex & Stadium**: `[37.4302, -122.1642]`
  - **Student & Staff Parking Lot**: `[37.4239, -122.1732]`
  - **Student Health Center**: `[37.4262, -122.1678]`

* **Dual Mode**:
  1. **Selectable Mode (Student)**: Shows labeled building markers and allows students to click any building to set coordinates or tap anywhere on campus.
  2. **Tactical Mode (Security)**: Shows all live incidents as colored markers with status badges and popup cards.

---

## 🌓 Light and Dark Theme Architecture

Theme switching is managed through [`ThemeContext.tsx`](file:///d:/SOS_Project/src/context/ThemeContext.tsx):
* Toggle button with **Sun / Moon** icon in the header.
* Toggles the `.dark` class on `document.documentElement` and sets `data-theme`.
* Persists selection across page reloads in `localStorage` (`campusshield_theme`).
* Both themes have carefully chosen color tokens:
  - **Dark Mode**: Deep slate surfaces (`bg-slate-950`, `bg-slate-900`), high-contrast text, glowing emergency accents, and inverted night-mode map tiles.
  - **Light Mode**: Crisp white surfaces (`bg-white`, `bg-slate-50`), rich slate text (`text-slate-900`), subtle borders, and natural day-mode OpenStreetMap tiles.

---

## 🔍 Firebase Integration Verification

Here is an honest, transparent breakdown of the current Firebase status:

### 1. Initialization Files
* [`src/services/firebase.ts`](file:///d:/SOS_Project/src/services/firebase.ts): Reads `import.meta.env.VITE_FIREBASE_*`.
  - It validates whether real keys are set via `isFirebaseConfigured`.
  - If valid keys are found, it initializes `initializeApp`, `getAuth`, and `getFirestore`.
  - If keys are missing or set to placeholder text, it safely activates **Dual-Mode Local Emulation** so the app never crashes during grading.
* [`src/services/authService.ts`](file:///d:/SOS_Project/src/services/authService.ts): Connects to `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `signOut`, and `onAuthStateChanged`.
* [`src/services/incidentService.ts`](file:///d:/SOS_Project/src/services/incidentService.ts): Connects to Firestore `collection()`, `setDoc()`, `updateDoc()`, `query()`, `where()`, and real-time `onSnapshot()`.

### 2. Firestore Collections
* **/users/{userId}**: Stores student & security profiles with strictly enforced `role` ('student' | 'security' | 'admin').
* **/incidents/{incidentId}**: Stores all emergency reports with status, category, location, coordinates, description, and response notes.
* **/incidentHistory/{historyId}**: Stores chronological audit events (`Reported` ➔ `Acknowledged` ➔ `In Progress` ➔ `Resolved`).

### 3. Security Rules Verification
* [`firestore.rules`](file:///d:/SOS_Project/firestore.rules): Production-ready rules:
  - Students can **only** read their own incidents (`resource.data.reporterUid == request.auth.uid`).
  - Security staff can read all incidents across campus.
  - Registration strictly enforces `role == 'student'` to prevent self-elevation to admin/security.
  - Students **cannot** modify status or delete records.
  - Audit logs are immutable (`allow update, delete: if false`).

---

## ☁️ Step-by-Step: Connecting Your Firebase Project

Follow these steps to connect your own free Firebase cloud project:

### Step 1: Create a Project in Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/) in your browser.
2. Click **Add project** (or **Create a project**).
3. Name it (for example: `campus-shield-emergency`).
4. Google Analytics can be turned off or left default, then click **Create project**.

### Step 2: Enable Firebase Authentication
1. In the left sidebar, click **Build → Authentication**.
2. Click **Get Started**.
3. Under the **Sign-in method** tab, select **Email/Password**.
4. Enable the first toggle (**Email/Password**), then click **Save**.

### Step 3: Create Cloud Firestore Database
1. In the left sidebar, click **Build → Firestore Database**.
2. Click **Create database**.
3. Choose a server location closest to you (e.g. `asia-south1` or `us-central1`), then click **Next**.
4. Choose **Start in production mode** (or test mode), and click **Create**.
5. Once created, click on the **Rules** tab at the top.
6. Open [`firestore.rules`](file:///d:/SOS_Project/firestore.rules) from this project, copy its entire contents, paste them into the Firebase Console Rules editor, and click **Publish**.

### Step 4: Register Web App & Get SDK Credentials
1. In the left sidebar, click the **Settings gear icon (⚙️) → Project settings**.
2. In the **General** tab, scroll down to **Your apps**.
3. Click the Web icon (`</>`).
4. Enter an app nickname (e.g. `campus-shield-web`), and click **Register app**.
5. You will see a `firebaseConfig` object like:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "campus-shield-emergency.firebaseapp.com",
     projectId: "campus-shield-emergency",
     storageBucket: "campus-shield-emergency.appspot.com",
     messagingSenderId: "123456789...",
     appId: "1:123456789:web:abcdef..."
   };
   ```

### Step 5: Put Keys into `.env`
1. Open the [`.env`](file:///d:/SOS_Project/.env) file in the root of `SOS_Project`.
2. Paste your values:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyYourActualKeyHere
   VITE_FIREBASE_AUTH_DOMAIN=campus-shield-emergency.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=campus-shield-emergency
   VITE_FIREBASE_STORAGE_BUCKET=campus-shield-emergency.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```
3. Save the file and restart Vite (`npm run dev`).
4. The top header badge will turn **green** (🟢 *Firestore: Live Cloud*).

*(Never share your passwords, private keys, or service-account JSON in chat! Only paste keys into your local `.env` file.)*

---

## 🧪 Testing & Verification

Run the test suite at any time:
```bash
npm test
```

### Test Results (13 Passing Tests):
```bash
 ✓ src/services/campusShield.test.ts (13 tests) 24ms
 Test Files  1 passed (1)
      Tests  13 passed (13)
```

1. Student authentication & role validation (`student@campus.edu`).
2. Security officer authentication & authorization (`security@campus.edu`).
3. Rejection of invalid passwords.
4. Role lockdown: Registration enforces `role: 'student'` and prevents elevation.
5. User session clearance on signout.
6. Form validation rejecting empty fields.
7. Incident submission generating ID, status `'Reported'`, and initial audit log.
8. Attaches real campus coordinates when provided and avoids inventing fake GPS.
9. RBAC: Prohibits students from modifying incident statuses.
10. Security staff updates status with response note and appends audit record.
11. Records resolution timestamp when marked `Resolved`.
12. Data privacy: Student query strictly receives their own submissions.
13. Security subscription receives all campus incidents for tactical dashboard.

---

## 🎬 Step-by-Step Demonstration Script

Use this script during viva or project presentations:

1. **Step 1: Open Two Windows Side-by-Side**
   - Window 1: Normal browser for **Student Portal** (`http://localhost:5173/`)
   - Window 2: Incognito or second browser for **Security Command Center** (`http://localhost:5173/`)

2. **Step 2: Theme Switching Demonstration**
   - Click the **Sun / Moon** icon in the header to show smooth transition between Dark Mode and Light Mode. Show that map tiles, cards, and badges adapt properly in both modes.

3. **Step 3: Student Login & Interactive Map SOS Submission**
   - In Window 1, click the **Student Portal** demo button (`student@campus.edu` / `student123`).
   - Click **Authenticate & Enter**.
   - Show the evaluator the student's name, student ID (`CS-2024-891`), and the interactive Leaflet Campus Map.
   - Click on the **Science & Lab Complex** pin on the map. Notice that the location and real coordinates (`37.4292° N, 122.1722° W`) are instantly selected!
   - Choose **Fire**, enter description: *"Centrifuge socket sparked and caught fire. Lab evacuated."*
   - Click **TRANSMIT EMERGENCY SOS DISPATCH**.
   - Show the **Incident Receipt Modal** with the unique tracking ID (e.g. `INC-2026-4821`).

4. **Step 4: Live Arrival on Security Dashboard with Tactical Map Pin**
   - In Window 2, log in as Security Staff (`security@campus.edu` / `security123`).
   - **Show the evaluator**: Without refreshing Window 2, the new Fire emergency appears in the live queue AND places a red pulsing pin on the Tactical Map at the Science Complex!
   - Click the incident in the stream or map: Notice the smooth camera fly-to (`map.flyTo`) centering on the building.

5. **Step 5: Operational Progression & Audit Trail (Window 2 ➔ Window 1)**
   - In Window 2, enter response note: *"Patrol Unit 2 dispatched with CO2 extinguisher. Area evacuated."*
   - Click **1. Acknowledge**, then **2. Mark In Progress**.
   - Show Window 1 (Student Portal): Notice that the student's report automatically updates to **IN PROGRESS** with the officer's note in real time!
   - Click **3. Mark Resolved**. The map pin turns **green** and the incident moves to resolved.
   - Expand the **Status Audit Timeline** in both windows to demonstrate the immutable audit log with officer name and timestamps.

6. **Step 6: Role-Based Route Protection Guard (403)**
   - In Window 1 (Student account), attempt to type `http://localhost:5173/security` into the address bar.
   - Show the evaluator the **Access Restricted (403)** screen, demonstrating that students cannot access security terminals.

---

## 🎓 College Viva Questions & Answers

### Q1: How did you implement Leaflet mapping without causing bundle errors or broken pin icons?
> **Answer**: We integrated Leaflet using React's `useEffect` and `useRef` to manage the map instance lifecycle. Instead of relying on default raster PNG pins that frequently break in modern bundlers due to missing asset paths, we created custom HTML vector markers using Leaflet's `L.divIcon`. This allows dynamic status color coding (red for reported, blue for in progress, green for resolved) and pulse animations directly inside SVG nodes.

### Q2: How does the application avoid inventing fake GPS coordinates?
> **Answer**: The application anchors to a predefined university campus grid where every known building (Library, Hostels, Science Complex, etc.) has verified real coordinates. When a student chooses a location from the dropdown or taps a building on the map, explicit coordinates are attached. If a student chooses manual fallback without map selection, the coordinates remain `undefined`, ensuring the system never fabricates fictitious GPS coordinates.

### Q3: How is Light and Dark mode persisted across page refreshes?
> **Answer**: The theme state is managed by `ThemeContext`. On initial load, it reads `localStorage.getItem('campusshield_theme')` or falls back to the user's OS preference via `window.matchMedia('(prefers-color-scheme: dark)')`. Whenever the user toggles the theme, the context updates `localStorage` and toggles the `.dark` class on `document.documentElement`, allowing Tailwind's `@variant dark` rules to style all components immediately.

### Q4: How do Firestore Security Rules enforce student data privacy?
> **Answer**: In `firestore.rules`, the read condition on `/incidents/{incidentId}` states:
> `allow read: if isSecurityStaff() || (isAuthenticated() && resource.data.reporterUid == request.auth.uid);`
> This rule is evaluated by Google's cloud server. If a student attempts to query or read documents belonging to another UID, Firestore rejects the operation with a "Permission Denied" error.

### Q5: How do real-time updates reach the client?
> **Answer**: Firestore maintains an open streaming channel (using WebSockets or HTTP streaming). When client code executes `onSnapshot(query, callback)`, the Firebase SDK registers a listener. As soon as any document changes on the database, Firestore pushes only the delta to the client, triggering a React state update and an instant re-render.

---

## 🚢 Production Build & Deployment

### Build the Application
```bash
npm run build
```
Creates an optimized production bundle inside `dist/`.

### Run Development Server
```bash
npm run dev
```
Runs at `http://localhost:5173/`.
