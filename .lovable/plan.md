
# Fix Merge Conflicts and Restore Application

## Problem Summary
The application preview is not loading due to **merge conflict markers** (`<<<<<<<`, `=======`, `>>>>>>>`) left in three critical files after a failed git merge. These markers are being interpreted as TypeScript code, causing build failures.

## Affected Files
1. `src/App.tsx` - Router configuration with conflicting auth approaches
2. `src/components/dashboard/Dashboard.tsx` - Dashboard props and header integration
3. `src/components/dashboard/DashboardHeader.tsx` - Incomplete/broken header component

## Resolution Strategy
I will merge the best features from both conflicting versions to create a unified, working authentication flow:

### Architecture Decision
- **Keep**: Landing page at `/`, protected dashboard at `/dashboard`, dedicated auth pages (`/login`, `/signup`, `/forgot-password`)
- **Keep**: `AuthProvider` context with `ProtectedRoute` wrapper
- **Keep**: Dashboard with `initialData` prop AND auth signout functionality
- **Keep**: Full-featured `DashboardHeader` with notifications, data upload, and user menu

---

## File-by-File Changes

### 1. Fix `src/App.tsx`
**Remove** all merge conflict markers and create unified router:
- Import both `Landing` and `Auth` pages
- Wrap app in `AuthProvider`
- Routes: `/` → Landing, `/dashboard` → Protected Index, `/login`, `/signup`, `/forgot-password`, `/auth`

### 2. Fix `src/components/dashboard/Dashboard.tsx`
**Merge** both prop interfaces:
- Props: `profile`, `initialData`, `onSignOut`, `userEmail`
- Keep data review modal functionality
- Pass auth props to header

### 3. Rewrite `src/components/dashboard/DashboardHeader.tsx`
**Complete rewrite** required - the HEAD version is malformed (incomplete JSX structure). Will:
- Create proper component structure with complete return statement
- Include notifications dropdown, settings, data upload button
- Include user profile dropdown with sign-out

---

## Technical Details

```text
App.tsx Structure:
┌─────────────────────────────────────────┐
│ QueryClientProvider                      │
│  └─ TooltipProvider                      │
│      └─ AuthProvider                     │
│          └─ BrowserRouter                │
│              ├─ / → Landing              │
│              ├─ /login → Login           │
│              ├─ /signup → SignUp         │
│              ├─ /forgot-password         │
│              ├─ /auth → Auth             │
│              ├─ /dashboard → Protected   │
│              │      └─ Index             │
│              └─ * → NotFound             │
└─────────────────────────────────────────┘

Dashboard Props Interface:
┌─────────────────────────────────────────┐
│ interface DashboardProps {               │
│   profile: BusinessProfile              │
│   initialData?: FinancialData           │
│   onSignOut?: () => Promise<void>       │
│   userEmail?: string                    │
│ }                                       │
└─────────────────────────────────────────┘

DashboardHeader Props Interface:
┌─────────────────────────────────────────┐
│ interface DashboardHeaderProps {         │
│   profile: BusinessProfile              │
│   financialData: FinancialData          │
│   onDataUpload: (data) => void          │
│   onSignOut?: () => Promise<void>       │
│   userEmail?: string                    │
│ }                                       │
└─────────────────────────────────────────┘
```

### Files to Update
| File | Action |
|------|--------|
| `src/App.tsx` | Remove merge markers, unify routes |
| `src/components/dashboard/Dashboard.tsx` | Merge props, remove markers |
| `src/components/dashboard/DashboardHeader.tsx` | Complete rewrite with proper structure |
| `src/pages/Index.tsx` | Add auth props pass-through |

This will restore the application preview and provide a complete authentication flow with the full-featured dashboard.
