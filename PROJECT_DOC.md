# MiSkills Desktop App — Project Documentation

**Package name:** `miskills` · **Version:** `1.0.6`  
**Author:** Mohjay Infotech · **Homepage:** https://miskills.in  
**Stack:** Electron · React 19 · TypeScript · Zustand · TanStack Query · Tailwind CSS v4


## Technology Choices

| Concern | Library |
|---|---|
| Desktop shell | Electron 39 + electron-vite |
| UI framework | React 19 |
| Routing | React Router v7 (hash router) |
| Global state | Zustand v5 (with `persist` + `devtools` middleware) |
| Server state / caching | TanStack Query v5 |
| HTTP client | Axios (with token-refresh interceptor) |
| Video conferencing | LiveKit (`livekit-client` + `@livekit/components-react`) |
| Real-time events | Socket.IO client |
| Forms | React Hook Form + Zod |
| UI components | Radix UI primitives + shadcn/ui wrappers |
| Styling | Tailwind CSS v4 + `tw-animate-css` |
| Payments | Razorpay (`src/utils/razorpay.ts`) |
| Animations | Motion (Framer Motion successor) + Lottie |
| Charts | Recharts |
| Build / packaging | electron-builder (outputs Windows installer by default) |

---

## Folder Structure

```
miskills/
├── resources/                  # Native app icons (used by electron-builder)
│   ├── icon.ico
│   └── icon.png
│
├── src/
│   ├── main/                   # ── ELECTRON MAIN PROCESS ──
│   │   ├── index.ts            # Entry: creates BrowserWindow, registers IPC handlers,
│   │   │                       #   sets up screen-share, download events, single-instance lock
│   │   ├── autoUpdater.ts      # electron-updater initialisation; shows updater window
│   │   │                       #   before the main window is created
│   │   ├── updater.ts          # Creates the secondary BrowserWindow that renders
│   │   │                       #   updater.html during the update check phase
│   │   └── assets/             # Assets bundled into the main process (icon, logo)
│   │
│   ├── preload/                # ── ELECTRON PRELOAD ──
│   │   ├── index.ts            # Exposes `window.api` and `window.updater` to the renderer
│   │   │                       #   via contextBridge (contextIsolation=true, nodeIntegration=false)
│   │   └── index.d.ts          # TypeScript declarations for the exposed APIs
│   │
│   └── renderer/               # ── REACT RENDERER ──
│       ├── index.html          # Main HTML shell
│       ├── public/             # Static assets served as-is (logos, updater.html)
│       └── src/
│           ├── main.tsx        # React entry: mounts <App /> with QueryClientProvider + Toaster
│           ├── App.tsx         # Root component: shows SplashScreen on first launch,
│           │                   #   then hands off to RouterProvider
│           ├── queryClient.ts  # TanStack Query client configuration
│           │
│           ├── routes/         # ── ROUTING ──
│           │   ├── AppRoutes.tsx           # createHashRouter root; wires all role-based
│           │   │                           #   route trees behind AuthGuard
│           │   ├── admin.routes.tsx        # /admin/* routes
│           │   ├── instructor.routes.tsx   # /instructor/* routes
│           │   ├── training.routes.tsx     # /training/* routes
│           │   ├── placement.route.tsx     # /placement/* routes
│           │   └── students/
│           │       ├── student.routes.tsx  # /student/* routes (requires subscription)
│           │       └── student.onboard.tsx # /onboard route (one-time, guarded)
│           │
│           ├── pages/          # ── PAGE COMPONENTS (one per route) ──
│           │   ├── auth/
│           │   │   ├── SignIn.tsx           # Student login
│           │   │   ├── SignUp.tsx           # Student registration
│           │   │   └── EmployeeSignIn.tsx   # Staff / admin login
│           │   ├── admin/
│           │   │   ├── AdminLayout.tsx      # Shell with sidebar for all admin pages
│           │   │   ├── Dashboard.tsx
│           │   │   ├── StudentManagement.tsx
│           │   │   ├── Batches.tsx / BatchDetails.tsx
│           │   │   ├── Instructors.tsx
│           │   │   ├── Payments.tsx
│           │   │   ├── CareerSupport.tsx
│           │   │   ├── JobApplications.tsx
│           │   │   ├── MissedClasses.tsx
│           │   │   ├── Categories.tsx
│           │   │   └── AdminManagement.tsx  # Sub-admin CRUD
│           │   ├── student/
│           │   │   ├── StudentLayout.tsx / StudentShell.tsx
│           │   │   ├── Dashboard.tsx
│           │   │   ├── Courses.tsx
│           │   │   ├── Learning/
│           │   │   │   ├── Learning.tsx       # Enrolled courses list
│           │   │   │   └── LearningDetails.tsx
│           │   │   ├── Plans.tsx            # Subscription / category picker
│           │   │   ├── OnboardStudent.tsx
│           │   │   ├── StudentMeetings.tsx
│           │   │   ├── Placements.tsx
│           │   │   ├── Payments.tsx
│           │   │   ├── HelpSupport.tsx
│           │   │   ├── connections.tsx
│           │   │   └── Profile.tsx
│           │   ├── instructor/
│           │   │   ├── InstructorLayout.tsx
│           │   │   ├── Dashbaord.tsx
│           │   │   ├── InstructorMeetings.tsx
│           │   │   └── Notes.tsx
│           │   ├── trainer/
│           │   │   ├── TrainingLayout.tsx
│           │   │   └── Dashboard.tsx
│           │   ├── placement/
│           │   │   ├── PlacementLayout.tsx
│           │   │   ├── Dashboard.tsx
│           │   │   └── Placements.tsx
│           │   ├── meeting/
│           │   │   └── MeetingRoom.tsx      # Full-screen LiveKit room (all roles)
│           │   ├── profile/
│           │   │   └── profile.tsx
│           │   └── NotFound.tsx
│           │
│           ├── components/     # ── SHARED & FEATURE COMPONENTS ──
│           │   ├── AppHeader.tsx / AppSidebar.tsx   # Global layout chrome
│           │   ├── SplashScreen.tsx                 # First-launch splash (video)
│           │   ├── RootRedirector.tsx               # / → redirect by role
│           │   ├── guards/
│           │   │   ├── AuthGuard.tsx           # Checks login + optional role match
│           │   │   ├── OnboardGuard.tsx        # Blocks app until student is onboarded
│           │   │   ├── SubscriptionGuard.tsx   # Requires active subscription
│           │   │   └── NoSubscriptionGuard.tsx # Allows access only without subscription
│           │   ├── meeting/                    # LiveKit meeting UI sub-components
│           │   │   ├── VideoStage.tsx          # Participant video grid
│           │   │   ├── MeetingControlBar.tsx   # Mic / cam / share / leave buttons
│           │   │   ├── ChatPanel.tsx
│           │   │   ├── PollPanel.tsx
│           │   │   ├── ParticipantsPanel.tsx
│           │   │   ├── ActiveSpeakers.tsx
│           │   │   ├── SidePanel.tsx           # Collapsible right panel container
│           │   │   ├── UnmuteRequestPanel.tsx
│           │   │   ├── MeetingsList.tsx
│           │   │   └── controls/
│           │   │       ├── HostControls.tsx
│           │   │       ├── StudentControls.tsx
│           │   │       └── RaiseHandButton.tsx
│           │   ├── course/                     # Multi-step enrollment funnel
│           │   │   ├── enrollment-funnel.tsx
│           │   │   ├── enrollment-layout.tsx
│           │   │   ├── course-details.tsx
│           │   │   ├── learning-mode.tsx
│           │   │   ├── payment.tsx / payment-success.tsx
│           │   │   └── offline/
│           │   │       ├── location-selection.tsx
│           │   │       ├── batch-selection.tsx
│           │   │       └── seat-selection.tsx
│           │   ├── attendance/
│           │   │   ├── AttendanceGrid.tsx
│           │   │   ├── ConfirmEnrollDialog.tsx
│           │   │   └── NotesAction.tsx
│           │   ├── admin/                      # Admin-specific dialogs & tables
│           │   │   ├── InstructorDialog.tsx / DeleteInstructorAlert.tsx
│           │   │   ├── StatCard.tsx / DashboardSkeleton.tsx
│           │   │   ├── batch/
│           │   │   ├── career-support/
│           │   │   ├── job-application/
│           │   │   ├── missed-classes/
│           │   │   ├── payments/
│           │   │   ├── students/
│           │   │   └── sub-admin/
│           │   ├── InterviewPlacements/
│           │   │   ├── InterviewCard.tsx
│           │   │   ├── PlacementCard.tsx
│           │   │   └── InterviewProgressDialog.tsx
│           │   ├── notes/
│           │   │   ├── NotesDialog.tsx
│           │   │   └── AddNotesDialog.tsx
│           │   ├── profile/
│           │   │   └── ProfileForm.tsx
│           │   ├── common/
│           │   │   ├── ConfirmDeleteAlert.tsx
│           │   │   └── PdfViewerDialog.tsx
│           │   ├── ui/                         # shadcn/ui primitive wrappers
│           │   │   └── (button, dialog, input, select, sidebar, tooltip …)
│           │   ├── Cart.tsx
│           │   ├── SubCategories.tsx
│           │   ├── AutoplayCarousel.tsx
│           │   └── coverflowSlider/
│           │
│           ├── store/          # ── ZUSTAND GLOBAL STATE ──
│           │   ├── auth/
│           │   │   └── useAuthStore.ts      # User session, tokens, role; persisted to localStorage
│           │   ├── cart/
│           │   │   └── useCartStore.ts      # Shopping cart for course enrollment
│           │   ├── enrollmentStore.ts       # Tracks enrollment funnel step & selections
│           │   ├── useCheckoutStore.ts      # Checkout form / payment state
│           │   ├── useCourseDetailStore.ts  # Currently viewed course data
│           │   ├── useLearningStore.ts      # Active learning session state
│           │   ├── useRoomStore.ts          # LiveKit room: role, token, chat, polls, hands
│           │   ├── useSocketStore.ts        # Socket.IO connection singleton
│           │   ├── useUnmuteStore.ts        # Pending unmute-request queue in meetings
│           │   └── usePromptStore.ts        # In-meeting prompt / notification state
│           │
│           ├── hooks/          # ── CUSTOM HOOKS ──
│           │   ├── useRoomController.ts    # Orchestrates LiveKit room join/leave lifecycle
│           │   ├── usePaymentPolling.ts    # Polls backend until Razorpay payment confirms
│           │   └── use-mobile.ts           # Responsive breakpoint detection
│           │
│           ├── lib/            # ── INFRASTRUCTURE ──
│           │   ├── axios.ts        # Axios instance with base URL + auto token-refresh interceptor
│           │   ├── queryKeys.ts    # Centralised TanStack Query key factory
│           │   └── utils.ts        # `cn()` (clsx + tailwind-merge) and misc helpers
│           │
│           ├── types/          # ── TYPESCRIPT TYPES ──
│           │   ├── user.ts / student.ts / subAdmin.ts
│           │   ├── category.ts / subscription.ts / enrollment.ts
│           │   ├── payment.ts / admin.payment.ts
│           │   ├── admin.dashboard.ts / student.dashboard.ts
│           │   ├── admin.instructor.ts / admin.career-support.ts
│           │   ├── admin.category.ts / admin.recovery.ts
│           │   ├── careerSupport.ts / job-application.ts / placement.types.ts
│           │   ├── notes.ts / prompt.ts / support.ts
│           │   ├── connection.ts   # Socket/LiveKit connection state shape
│           │   ├── global.ts       # App-wide shared types
│           │   └── api.ts          # Generic API response wrapper type
│           │
│           ├── utils/          # ── PURE UTILITY FUNCTIONS ──
│           │   ├── razorpay.ts         # Loads Razorpay script + opens checkout modal
│           │   ├── adData.ts           # Static ad content definitions
│           │   ├── videoCallingRoles.ts # Maps user roles to LiveKit room permissions
│           │   ├── time.ts             # Date/time formatting helpers
│           │   └── truncate.ts         # String truncation helper
│           │
│           └── assets/         # Images, fonts (Poppins), CSS, static JSON data
│               ├── ads/        # Ad creative assets (jpg, png, mp4, webp)
│               ├── fonts/Poppins/
│               ├── state.json / statesCity.json  # India states & cities data
│               ├── base.css / main.css
│               └── splash.mp4  # First-launch splash video
│
├── electron.vite.config.ts     # electron-vite build config (main + preload + renderer)
├── electron-builder.yml        # Packaging config: app id, icons, Windows NSIS installer
├── tsconfig.json / tsconfig.node.json / tsconfig.web.json
├── eslint.config.mjs
├── .prettierrc.yaml
└── env-sample.txt              # Required environment variables (copy to .env)
```


## Key Commands

```bash
# Install dependencies
npm install

# Start in dev mode (hot-reload for renderer, auto-restart for main)
npm run dev

# Build for Windows
npm run build:win

```

**Environment variables**

- `VITE_BACKEND_BASE_URL` — REST API base URL
- `VITE_VC_BASE_URL` — LiveKit server WebSocket URL
- `VITE_PLATFORM_ID` — Video calling platform ID
- `VITE_VC_TOKEN` — Video calling token
- `VITE_RAZORPAY_KEY_ID` — Razorpay Key ID

---