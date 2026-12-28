# TeachMate

**Less Administration. More Teaching.**

TeachMate is a lightweight classroom administration assistant for teachers. It helps organize student records, attendance, fees, homework/tests, schedules, and classroom updates through a simple web interface and a natural-language "Quick Update" workflow.

## Problem statement

Teachers spend significant time on repetitive administrative tasks — recording attendance, tracking fees, assigning homework, and maintaining student records. These tasks compete with teaching time and are often scattered across notebooks and spreadsheets.

## Proposed solution

TeachMate centralizes everyday classroom administration in one responsive web app. A teacher can type a plain-language update (for example, "Mark Rahul and Priya absent in Class 8 English"), review the interpreted actions, edit or remove any of them, and confirm before anything is applied. All data is stored locally in the browser.

## Target users

- School teachers managing one or more classes/batches
- Homeroom teachers tracking attendance and fees
- Educators who want quick, low-friction classroom record keeping

## Key features

- Dashboard with overview cards, today's activities, needs-attention items, and upcoming schedule
- Student management (add/view students, contact and fee info)
- Attendance tracking by class and date
- Fee tracking with payment recording and pending balances
- Homework and test management
- Reports and settings screens
- Update History with revision tracking
- Quick Update natural-language workflow with simulated interpretation
- Review, edit, remove, and mandatory confirmation before applying updates
- Responsive layout with desktop sidebar and mobile bottom navigation

## How the Quick Update workflow works

1. Teacher types a classroom update in plain language.
2. TeachMate prepares proposed administrative actions (simulated interpretation — demo only, not a real AI API).
3. Teacher reviews each proposed action.
4. Teacher can edit or remove individual actions.
5. Teacher confirms; only ready actions are applied.
6. Applied updates are recorded in Update History.

The Quick Update response is clearly labelled "Simulated AI response — demo only". No real AI service is connected.

## Technology stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Node.js (built-in test runner for tests)

## Installation and local setup

```bash
git clone <repository-url>
cd techmate
npm install
```

## How to run the application

Development:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

Production build:

```bash
npm run build
npm run start
```

## How to run automated tests

```bash
npm test
npm run test:parser
npm run test:mock-ai
```

## Demo workflow

1. Open the dashboard.
2. Use Quick Update with an example prompt such as "Class 9 Maths mein aaj Chapter 3 ka homework diya hai. Friday ko submit karna hai."
3. Review the proposed actions, edit or remove as needed.
4. Confirm updates.
5. Verify changes in Homework, Attendance, Fees, Students, or Update History.
6. Resize to mobile width to demonstrate responsive navigation.

## Current limitations

- AI responses are simulated/mock; no real AI API is connected.
- Data is stored in browser localStorage only (no cloud sync, no backend database).
- No real authentication or user accounts.
- Dashboard activity/schedule/needs-attention sections use sample data.
- No automated component or end-to-end tests (only parser and mock AI unit tests).

## Future scope

- Real AI integration with validation and safety guards
- Cloud sync and multi-device support
- Real authentication and role-based access
- Calendar integration for schedules
- Notifications and reminders
- Export/reporting features
- Mobile app

## License

Not specified.