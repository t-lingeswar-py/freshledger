# FreshLedger

FreshLedger is a small community pantry inventory application. It helps volunteers see what is on the shelves, identify stock approaching its best-before date, and record usage as lots are distributed.

## Features

- Add, edit and remove stock lots with a category, quantity, unit, storage location, best-before date and optional notes.
- Record usage against a lot. The database updates the quantity atomically and rejects an amount greater than the available stock.
- View counts for in-stock, use-soon, past-date and depleted lots.
- Search by item, category or location and combine category and status filters.
- Use the responsive dashboard and keyboard-accessible dialogs on desktop or mobile.
- Validate inputs on the server and show actionable errors in the interface.

## Screenshots

![Inventory dashboard](docs/screenshots/dashboard.png)

![Add stock dialog](docs/screenshots/add-stock.png)

## Stack and architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Web | React, Vite, Lucide | Dashboard, filters, dialogs and API requests |
| API | Node.js, Express, Zod | HTTP routes, validation and error responses |
| Data | MongoDB, Mongoose | Persistent stock lots and atomic quantity updates |
| Tests | Node test runner, Supertest, MongoDB Memory Server, Playwright | Domain, HTTP and browser workflows |

```mermaid
flowchart LR
  Browser[React dashboard] -->|JSON over HTTP| Routes[Express routes]
  Routes --> Validation[Zod validation]
  Validation --> Services[Stock services]
  Services --> Model[Mongoose model]
  Model --> Mongo[(MongoDB)]
```

The API lives in `apps/api/src`. Routes handle HTTP, the domain module defines date and validation rules, services perform database operations, and the model defines the stored document. The web app lives in `apps/web/src`, with reusable components and separate API and inventory helpers. The root scripts run each app in its own directory.

## Run locally

Requirements are Node.js 22.12 or newer, npm, and MongoDB. Docker is optional.

1. Install the two apps’ locked dependencies.

   ```sh
   npm run setup
   ```

2. Start MongoDB. With Docker Compose, run the following from the repository root.

   ```sh
   docker compose up -d
   ```

   Alternatively, use a local MongoDB instance or a hosted connection string. Copy `.env.example` to `.env` and set `MONGO_URI` as needed. The default is `mongodb://127.0.0.1:27017/freshledger`. The API listens on port 5000 unless `PORT` is set.

3. Optionally insert sample lots. The seed command skips a collection that already contains lots.

   ```sh
   npm run seed
   ```

4. Start the development servers.

   ```sh
   npm run dev
   ```

   Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite forwards API requests to the Express server.

For a single-server build, run `npm run build` followed by `npm start`. Open [http://localhost:5000](http://localhost:5000), or the configured port. MongoDB must be running for either mode.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | Process health |
| GET | `/api/lots` | Lots ordered by best-before date and the current UTC date |
| POST | `/api/lots` | Create a lot |
| PATCH | `/api/lots/:id` | Update one or more fields |
| POST | `/api/lots/:id/consume` | Subtract `{ "amount": 2 }` from available stock |
| DELETE | `/api/lots/:id` | Permanently remove a lot |

A create request includes `name`, `category`, `quantity`, `unit`, `bestBefore` and `location`. `notes` is optional. Dates use `YYYY-MM-DD`. Quantities are whole numbers. Invalid input returns 400, an unknown lot returns 404, and insufficient stock returns 409.

Freshness uses UTC calendar days. A lot with zero quantity is depleted. Otherwise, a date before today is past date, today through seven days ahead is use soon, and later dates are fresh.

## Testing

```sh
npm test
npm run build
```

The API tests cover date boundaries, input validation, create/list/update/delete, malformed requests and concurrent consumption. Web unit tests cover filtering, summaries and date labels. API integration tests start a temporary MongoDB instance. Its first run may download a MongoDB binary.

For the browser workflow, install Playwright’s Chromium once, then run the test from the repository root.

```sh
cd apps/api
npx playwright install chromium
cd ../..
npm run test:browser
```

This builds the web app and exercises create, search, edit, usage, removal and status filtering against a temporary database. Run `npm run screenshots` to regenerate the screenshots. To use an installed Playwright-supported browser channel, set `PLAYWRIGHT_CHANNEL` before running either command.

## Code0 development experience

I used [Code0 / CodeZero](https://marketplace.visualstudio.com/items?itemName=frigga.code0) version 2.3.5 in VS Code during final development and verification. I added the FreshLedger checkout to the team graph and connected OpenRouter’s free tier. I used read-only chat requests and made the changes myself.

| Development activity | How Code0 helped | Independent verification and outcome |
| --- | --- | --- |
| Review architecture and history | Git Tree showed the `main` history, and Graph mapped dependencies between API and web modules. The views helped confirm the checkout and layer boundaries. | Compared the commit with `git log` and the map with module imports. The production build passed. |
| Trace API routes | Functions linked `app.js` to the lot routes, services, model and domain files. It helped locate the code behind inventory requests. | Read the mounted Express routes and ran integration tests. I checked the nested endpoints in source because the view groups routes by file. |
| Check freshness boundaries | Asked chat to explain `lotStatus` and suggest boundary tests. It highlighted the seven-day and eight-day cases. | Existing tests covered the threshold. I added a year-change case for both sides and ran the domain tests. |
| Check stock consumption | Asked chat how simultaneous consumption and missing lots behave. It suggested testing consumption after a lot is removed. | Adapted the suggestion to the project’s Node and Supertest workflow, then verified the 404 response and the existing concurrent-consumption test. The test covers a removed lot without simulating a timing race. |
| Improve validation feedback | Asked chat for a screen-reader improvement in `StockDialog`. It recommended linking errors with `aria-describedby` and marking invalid fields. | Implemented field labels and error associations, then used Playwright to submit a whitespace-only name and verify the error link and invalid state. The full browser workflow passed. |

## Known limitations

- This is a single-workspace demo with no user accounts, roles or audit history.
- Quantities use whole units, so fractional kilograms and litres are unsupported.
- The dashboard loads all lots into the browser. Larger installations would need pagination and server-side filtering.
- Freshness is evaluated when inventory is fetched or updated. Refresh the dashboard after UTC midnight to update existing rows.
- A best-before date is a planning aid. Pantry staff should follow their own food-handling procedures.
