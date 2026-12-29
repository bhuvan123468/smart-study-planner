# Smart Study Planner

[Open the live demo](https://smart-study-planner-nu-lyart.vercel.app) · [Database design](DB_STRUCTURE.md)

Plan a week of coursework, turn notes into revision material, and track deadlines from a single React dashboard.

![Weekly schedule and study agenda](docs/screenshots/dashboard.jpg)

## Try a study session

1. Select a day in the weekly calendar to filter the agenda. Mark a task complete or add a new deadline.
2. Open the notebook to write Markdown notes and pin a topic for review.
3. Flip through flashcards or take the sample quiz to check your answers.
4. Start a Pomodoro session with optional background sound.

![Flashcard review and study deck](docs/screenshots/flashcards.jpg)

## How it works

The **public demo** opens with sample coursework and saves edits in this browser. No account is needed. Clearing site data resets the samples. Changes stay on this device.

The **full application** uses React, React Router and Bootstrap with an Express API. The server authenticates users with JWTs and stores tasks, notes, quizzes and flashcards in MongoDB through Mongoose. The client selects its data source in [src/api.js](src/api.js).

## Run locally

Use Node.js 22, npm and a running MongoDB instance. From the repository root, install both sets of dependencies.

~~~sh
npm ci --legacy-peer-deps
npm ci --prefix server
~~~

Copy `server/.env.example` to `server/.env` and set JWT_SECRET to a long random value. Adjust MONGO_URI if needed. Keep the environment file private.

Start the API and client in separate terminals.

~~~sh
npm start --prefix server
~~~

~~~sh
npm start
~~~

Open [localhost:3000](http://localhost:3000) and register a local account. The default API address is http://localhost:5000/api. Set REACT_APP_API_URL in the root .env file to change it.

## Build the standalone demo

Set REACT_APP_DEMO=true in the root .env.local file and run the following commands from the repository root.

~~~sh
npm ci --legacy-peer-deps
npm test -- --watchAll=false --runInBand
npm run build
~~~

Publish the build directory as a static site. Remove the demo setting and restart the client to use the Express API again.
