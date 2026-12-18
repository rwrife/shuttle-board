# PLAN

## Scope and architecture
TypeScript monorepo-lite: pure domain package (ICS parse via the small `ical.js` library or a hand-rolled parser, merge/dedupe, conflict and travel-gap detection, driver assignment) with no UI imports; React UI; storage behind a repository interface.

## Technology
- Node.js + TypeScript, Vite + React. Electron for Windows; Capacitor for Android from the same web build. Chosen for one codebase on both targets.
- Feed fetch: Electron main process / Capacitor HTTP plugin to avoid browser CORS limits.
- Vitest unit tests; Playwright screenshots at 1280x800 and 412x915.
- UX: platform-adaptive. Fluent-like on Windows (keyboard shortcuts, context menus, hover, resizable panes); Material-3-like on Android (bottom nav, system back, safe areas, font scaling). Color is never the only kid indicator (name/initial labels for accessibility).
- Identifier: `com.infinityball.shuttleboard`.

## Milestones
1. Skeleton + Windows CI
2. Domain: ICS parse, merge, conflicts, drivers (+ tests)
3. Storage, feeds, refresh
4. Week/day board UI
5. Conflicts panel + driver assignment UI
6. Export, backup, settings
7. Release workflow

## Testing
Unit tests with sample ICS fixtures (recurrence, time zones, all-day, duplicates); UI screenshots at both sizes; export round trip.

## Packaging
`.github/workflows/release.yml` on `windows-latest` for `v*` tags/manual dispatch attaches the Windows installer to a GitHub release. Play release later.

## Data model
Kid, Feed, Event (source uid, start/end, location), Place, TravelTime, DriverAssignment, Person.

## Outside services
Only the user's own ICS feed URLs.

## Risks
ICS quirks (recurrence rules, time zones); some feeds require login (out of scope; import .ics file instead). Travel times are user-entered, labeled as estimates.

## Non-goals
Messaging, payments, tracking, iOS/macOS targets.
