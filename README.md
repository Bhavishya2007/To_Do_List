# To-Do List

A simple static frontend to-do list built with HTML, CSS, and JavaScript, packaged with Nginx in Docker.

- **Local URL (when running):** [http://localhost:8080](http://localhost:8080)
- **Docker Hub Image:** `bhavishyacherakula/todolist:v1.0.0`

## Run with Docker Compose

```bash
docker compose up -d
```

Then open [http://localhost:8080](http://localhost:8080) in your browser. To stop it:

```bash
docker compose down
```

## Run from Docker Hub

```bash
docker run -d --name todolist-app -p 8080:80 bhavishyacherakula/todolist:v1.0.0
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Build and Run Locally

```bash
docker build -t todolist:latest .
docker run -d --name todolist-app -p 8080:80 todolist:latest
```

## Features

- Add, complete, inline edit (double-click or click **Edit**), and delete tasks
- Filter by **All**, **Active**, or **Completed**
- **Clear completed** button and remaining task counter
- Persists tasks in the browser via `localStorage`

## Project Structure

- `index.html` — App markup
- `styles.css` — Styling and responsive layout
- `app.js` — Client-side state and interactions
- `Dockerfile` — Serves the static files using `nginx:alpine` on port `80`

> No `requirements.txt` is needed because there is no Python backend or third-party package dependency.
