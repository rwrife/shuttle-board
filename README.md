# shuttle-board

> Parent logistics board: merge each kid's team and school calendar feeds, flag overlaps and tight travel gaps, and assign who drives, on Windows and Android.

## Overview
Families with several kids get schedules from many places: club teams, school, tutoring, appointments. `shuttle-board` subscribes to each calendar feed (iCal/ICS URLs, which most team and school apps publish), merges them into one week board per family, and highlights what needs a decision: two events at once, too little travel time between venues, and events with nobody assigned to drive.

## Motivation
Team apps are built for coaches and league admins and show one team at a time. Parents end up juggling several apps and a paper plan. A parent-facing merge-and-assign view is thin territory: team-app calendar sync exists, but conflict and driver assignment across kids does not.

## Target users
Parents and guardians (and co-parents) coordinating two or more kids' activities.

## Use cases
- See Saturday's three games and a tutoring slot on one board and notice two start within 30 minutes at venues 40 minutes apart.
- Assign each event a driver (parent A, parent B, carpool family) and see unassigned events.
- Export the merged week as ICS or a printable sheet.

## Workflow
1. Add kids (name, color).
2. Add feeds: paste an ICS URL or import an .ics file, tagged to a kid.
3. Feeds refresh on open; events are merged and de-duplicated.
4. Set venue travel times (manual minutes between named places, optional).
5. Review the Conflicts panel; assign drivers; export.

## MVP features
Kids and feeds, ICS parsing and merge, conflict and travel-gap detection, driver assignment, week and day board, export (ICS/print), JSON backup.

## Non-goals
Not a team-management or payments app; no messaging; no live location; no route/traffic API in MVP (travel times are user-entered).

## Privacy, permissions, data
Kid names and events stay on the device in a local store. The app fetches only the feed URLs the user adds. Optional notification permission. No accounts, analytics or ads. Share/sync between co-parents is a post-MVP item that would need an account or file share.

## Status
Scaffold only; nothing is built yet. See [PLAN.md](PLAN.md) and the issues.

## Quickstart (developers)
```
npm install
npm run lint && npm test
npm run dev
npm run electron:dev
npm run build:win
```

## Idea origin
Owner notes, December: recurring multi-kid scheduling load. Store scan: TeamSnap/SportsEngine alternatives roundups show tools aimed at league admins, with parent-side multi-child conflict handling unclear. Angle: novel variation (parent-side).
