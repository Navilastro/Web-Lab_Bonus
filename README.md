# Study Tracker

Study Tracker is a small full-stack web app for organizing courses and study tasks. I built it step by step from scratch using React and Vite on the frontend, Express 5 and Mongoose on the backend, and MongoDB with authentication, all running behind nginx with Docker Compose.

---

## Project Structure

```text
Web-Lab_Bonus/
├── compose.yaml
├── .env.example
├── .gitignore
├── README.md
├── server/
│   ├── models/
│   │   ├── toJSON.js          # Shared toJSON transform (exposes id, hides _id and __v)
│   │   ├── Course.js          # Course model (name, uppercase unique code, timestamps)
│   │   └── Task.js            # Task model (title, course ref, status enum, dueDate, timestamps)
│   ├── routes/
│   │   ├── courses.js         # /api/courses router
│   │   └── tasks.js           # /api/tasks router
│   ├── middleware/
│   │   ├── HttpError.js       # Custom error class with status, message, and optional details
│   │   ├── notFound.js        # Turns unknown routes into a 404 HttpError
│   │   └── errorHandler.js    # Central 4-argument error middleware
│   ├── app.js                 # Express setup, JSON middleware, routers, and error handling
│   ├── server.js              # Connects to MongoDB first, then listens on 0.0.0.0
│   ├── config.js              # Only file reading process.env; validates/freezes config
│   ├── seed.js                # Repeatable seed script for sample courses and tasks
│   ├── Dockerfile             # Production Node image running as non-root node user
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
└── client/
    ├── src/
    │   ├── api/
    │   │   ├── request.js     # Fetch helper that parses JSON and throws server error.message
    │   │   ├── courses.js     # Course API calls (/api/courses)
    │   │   └── tasks.js       # Task API calls (/api/tasks)
    │   ├── components/        # ErrorBanner, CoursePanel, TaskForm, TaskList
    │   ├── pages/             # TasksPage (/) and CoursePage (/courses/:id)
    │   ├── App.jsx            # React Router routes
    │   ├── main.jsx
    │   └── index.css
    ├── Dockerfile             # Multi-stage Vite build + nginx image
    ├── .dockerignore
    ├── nginx.conf             # Serves dist/, falls back to index.html, proxies /api/
    ├── index.html
    ├── vite.config.js         # Dev proxy sending /api to http://127.0.0.1:3000
    ├── package.json
    └── package-lock.json
```

### How the Server Files Work
- **`server/config.js`**: This is the only file in `server/` that reads `process.env`. It checks that `MONGODB_URI` exists (printing the missing name and exiting with code `1` if not), converts `PORT` to an integer (default `3000`), sets `NODE_ENV` (default `development`), and exports one frozen object.
- **`server/models/toJSON.js`, `Course.js`, `Task.js`**: Define the MongoDB schemas and share one `toJSON` transform so API responses expose `id` instead of `_id` and omit `__v`.
- **`server/routes/courses.js`**: Handles `GET /`, `GET /:id`, `POST /`, `PATCH /:id` (with `runValidators: true`), and `DELETE /:id` (returns `409` if any task still belongs to that course). Routes have no `try/catch` blocks building responses; Express 5 passes errors straight to `errorHandler`.
- **`server/routes/tasks.js`**: Handles `GET /` (optional `status` and `course` filters, `page` default `1`, `limit` default `10` max `50`, sorted newest first, `course` populated as `{ id, name, code }`), `GET /:id`, `POST /` (returns `404` if the course does not exist), `PATCH /:id`, and `DELETE /:id`.
- **`server/middleware/HttpError.js`**: Small `Error` subclass holding `status`, `message`, and optional `details`.
- **`server/middleware/notFound.js`**: Runs after all routers and turns any unmatched URL into `new HttpError(404, "Cannot <METHOD> <URL>")`.
- **`server/middleware/errorHandler.js`**: Registered last in `app.js`. Checks `res.headersSent`, handles `HttpError`, Mongoose `ValidationError` (`400`), `CastError` (`400`), duplicate key `11000` (`409`), and invalid JSON (`400`). Any unexpected error is logged on the server and returns a plain `500` JSON message without leaking details.
- **`server/app.js` and `server/server.js`**: `app.js` sets up Express, JSON parsing, routers, `notFound`, and `errorHandler`. `server.js` connects to MongoDB first and only starts listening on `0.0.0.0` after the database connection succeeds.
- **`server/seed.js`**: Checks if each sample course or task already exists before inserting it, so running it again does not create duplicates.

---

## Running With Docker Compose (Clean Clone)

1. Clone the repository and go into the folder:
   ```bash
   git clone https://github.com/Navilastro/Web-Lab_Bonus.git
   cd Web-Lab_Bonus
   ```
2. Copy `.env.example` to `.env` and fill in your values (do not commit `.env`):
   ```bash
   cp .env.example .env
   ```
   Variables to set in `.env`:
   - `MONGO_INITDB_ROOT_USERNAME`: MongoDB root username (e.g. `admin`)
   - `MONGO_INITDB_ROOT_PASSWORD`: MongoDB root password
   - `MONGO_INITDB_DATABASE`: Database name (`study_tracker`)
   - `PORT`: API port inside the container (`3000`)
   - `NODE_ENV`: `production`
   - `NGINX_PORT`: Host port exposed by nginx (`8080`)
   - `MONGODB_URI`: Connection string using the `mongo` service name (e.g. `mongodb://admin:<password>@mongo:27017/study_tracker?authSource=admin`)
3. Build and start all three containers:
   ```bash
   docker compose up -d --build
   ```
4. Seed initial courses and tasks:
   ```bash
   docker compose exec api node seed.js
   ```
5. Open `http://localhost:8080` in your browser.

---

## Running Without Docker (Local Development)

1. Start a local MongoDB server on `127.0.0.1:27017`.
2. In `server/`, install packages and create `server/.env` from `server/.env.example`:
   ```bash
   cd server
   npm install
   cp .env.example .env
   ```
   **Why `--env-file` instead of `dotenv`:** I chose Node's built-in `--env-file=.env` flag (together with `node --watch` in `npm run dev`) instead of installing `dotenv`. Because I am using Node 24 LTS, `--env-file` works out of the box with no extra dependency, and inside Docker, Compose passes environment variables directly so the container image does not need a `.env` file.
3. Seed local data (optional) and start the API on port `3000`:
   ```bash
   npm run seed:local
   npm run dev
   ```
4. In another terminal, install client packages and start the Vite dev server on port `5173`:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   In development, `client/vite.config.js` forwards every `/api` request to `http://127.0.0.1:3000`, so the React code only uses relative `/api/...` URLs.

---

## Testing Evidence (Section 7)

### 1. Running Containers and Published Ports
```powershell
> docker compose ps
NAME            IMAGE         COMMAND                  SERVICE   CREATED       STATUS                 PORTS
bonus-api-1     bonus-api     "docker-entrypoint.s…"   api       9 hours ago   Up 9 hours             3000/tcp
bonus-mongo-1   mongo:8       "docker-entrypoint.s…"   mongo     9 hours ago   Up 9 hours (healthy)   27017/tcp
bonus-nginx-1   bonus-nginx   "/docker-entrypoint.…"   nginx     9 hours ago   Up 9 hours             0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
```
Only `nginx` publishes a port (`8080->80`). `api` and `mongo` do not publish any ports to the host.

### 2. Error Responses (Consistent JSON Shape)

- **Malformed JSON (`400`):**
  ```powershell
  > curl.exe -s -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" -d "{bad json"
  HTTP/1.1 400 Bad Request
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:36 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 49
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"31-XPBB75WGinBSNrp3LPwcvuN8Ac4"

  {"error":{"status":400,"message":"Invalid JSON"}}
  ```

- **Malformed id (`400`):**
  ```powershell
  > curl.exe -s -i http://localhost:8080/api/courses/not-an-id
  HTTP/1.1 400 Bad Request
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:36 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 47
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"2f-x/7+SghWYSEUWNLwnbdtd7iB1LQ"

  {"error":{"status":400,"message":"Invalid id"}}
  ```

- **Unknown id (`404`):**
  ```powershell
  > curl.exe -s -i http://localhost:8080/api/courses/000000000000000000000000
  HTTP/1.1 404 Not Found
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:36 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 53
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"35-sQJ23o9CRrkt+ZJbDbP6EWy+SFc"

  {"error":{"status":404,"message":"Course not found"}}
  ```

- **Validation failure (`400`):**
  ```powershell
  > '{"name":"A","code":""}' | curl.exe -s -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" --data-binary "@-"
  HTTP/1.1 400 Bad Request
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 06:01:33 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 190
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"be-c6I1Kamm8WktUMMQ8WVQg7nzCHA"

  {"error":{"status":400,"message":"Validation failed","details":[{"field":"name","message":"Course name must be at least 2 characters"},{"field":"code","message":"Course code is required"}]}}
  ```

- **Duplicate course code (`409`):**
  ```powershell
  > '{"name":"Web Two","code":"web101"}' | curl.exe -s -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" --data-binary "@-"
  HTTP/1.1 409 Conflict
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:37 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 52
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"34-b4GGvetisWI/PvtllWsmbLLD8sc"

  {"error":{"status":409,"message":"Duplicate value"}}
  ```

- **Deleting a course that still has tasks (`409`):**
  ```powershell
  > curl.exe -s -i -X DELETE http://localhost:8080/api/courses/6b237a7f01b7cbe684304226
  HTTP/1.1 409 Conflict
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:37 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 80
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"50-MBYJdPiQ/Hn6eNM6r6G7YubxXmo"

  {"error":{"status":409,"message":"Cannot delete a course that still has tasks"}}
  ```

- **Unknown URL (`404` JSON):**
  ```powershell
  > curl.exe -s -i http://localhost:8080/api/does-not-exist
  HTTP/1.1 404 Not Found
  Server: nginx/1.27.5
  Date: Thu, 17 Dec 2026 14:41:37 GMT
  Content-Type: application/json; charset=utf-8
  Content-Length: 67
  Connection: keep-alive
  X-Powered-By: Express
  ETag: W/"43-jHhqLkroyOzM0ETB9POJflIxz60"

  {"error":{"status":404,"message":"Cannot GET /api/does-not-exist"}}
  ```

### 3. Task Listing: Filters and Pagination

- **Status filter (`?status=doing`):**
  ```powershell
  > curl.exe -s "http://localhost:8080/api/tasks?status=doing"
  {"items":[{"title":"Implement pagination with skip and limit","course":{"name":"Database Systems","code":"DB201","id":"6b237a7f01b7cbe684304227"},"status":"doing","dueDate":"2026-12-15T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.714Z","updatedAt":"2026-12-17T06:00:31.714Z","id":"6b237a7f01b7cbe68430422d"},{"title":"Configure React Router pages","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"doing","dueDate":"2026-12-14T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.708Z","updatedAt":"2026-12-17T06:00:31.708Z","id":"6b237a7f01b7cbe68430422a"}],"page":1,"limit":10,"total":2}
  ```

- **Course filter (`?course=6b237a7f01b7cbe684304226`):**
  ```powershell
  > curl.exe -s "http://localhost:8080/api/tasks?course=6b237a7f01b7cbe684304226"
  {"items":[{"title":"Write nginx reverse proxy config","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"todo","dueDate":"2026-12-17T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.710Z","updatedAt":"2026-12-17T06:00:31.710Z","id":"6b237a7f01b7cbe68430422b"},{"title":"Configure React Router pages","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"doing","dueDate":"2026-12-14T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.708Z","updatedAt":"2026-12-17T06:00:31.708Z","id":"6b237a7f01b7cbe68430422a"},{"title":"Build Express REST API routers","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"done","dueDate":"2026-12-10T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.706Z","updatedAt":"2026-12-17T06:00:31.706Z","id":"6b237a7f01b7cbe684304229"}],"page":1,"limit":10,"total":3}
  ```

- **Page 2 with `limit=2` (`?page=2&limit=2`):**
  ```powershell
  > curl.exe -s "http://localhost:8080/api/tasks?page=2&limit=2"
  {"items":[{"title":"Implement pagination with skip and limit","course":{"name":"Database Systems","code":"DB201","id":"6b237a7f01b7cbe684304227"},"status":"doing","dueDate":"2026-12-15T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.714Z","updatedAt":"2026-12-17T06:00:31.714Z","id":"6b237a7f01b7cbe68430422d"},{"title":"Design Mongoose schemas and indexes","course":{"name":"Database Systems","code":"DB201","id":"6b237a7f01b7cbe684304227"},"status":"done","dueDate":"2026-12-09T00:00:00.000Z","createdAt":"2026-12-17T06:00:31.712Z","updatedAt":"2026-12-17T06:00:31.712Z","id":"6b237a7f01b7cbe68430422c"}],"page":2,"limit":2,"total":7}
  ```

### 4. Persistence Across `docker compose down` and `up -d`
```powershell
> '{"title":"Persistence check task","course":"6b237a7f01b7cbe684304226","status":"todo"}' | curl.exe -s -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" --data-binary "@-"
{"title":"Persistence check task","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"todo","createdAt":"2026-12-17T14:41:37.382Z","updatedAt":"2026-12-17T14:41:37.382Z","id":"6b23f4a19ac7f82c40f32dd7"}

> docker compose down
> docker compose up -d
> curl.exe -s "http://localhost:8080/api/tasks?limit=1"
{"items":[{"title":"Persistence check task","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"todo","createdAt":"2026-12-17T14:41:37.382Z","updatedAt":"2026-12-17T14:41:37.382Z","id":"6b23f4a19ac7f82c40f32dd7"}],"page":1,"limit":1,"total":8}
```
If I had run `docker compose down -v` instead, Docker would have removed the named `mongo_data` volume as well and deleted all saved data.

### 5. Client Refresh on `/courses/<id>`
When I open `http://localhost:8080/courses/6b237a7f01b7cbe684304226` directly or press refresh in the browser, nginx falls back to `index.html` via `try_files $uri $uri/ /index.html;` and React Router loads the `WEB101 - Web Programming` page with its tasks instead of showing a 404:
```powershell
> curl.exe -s -i http://localhost:8080/courses/6b237a7f01b7cbe684304226
HTTP/1.1 200 OK
Server: nginx/1.27.5
Date: Thu, 17 Dec 2026 14:41:55 GMT
Content-Type: text/html
Content-Length: 398
Last-Modified: Thu, 17 Dec 2026 05:54:30 GMT
Connection: keep-alive
ETag: "6b237916-18e"
Accept-Ranges: bytes

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Study Tracker</title>
    <script type="module" crossorigin src="/assets/index-B397nUg2.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-fKctwq8S.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
```

### 6. Deliberate Failure (`docker compose stop api`)
```powershell
> docker compose stop api
> curl.exe -s -i http://localhost:8080/api/tasks
HTTP/1.1 502 Bad Gateway
Server: nginx/1.27.5
Date: Thu, 17 Dec 2026 14:42:38 GMT
Content-Type: text/html
Content-Length: 157
Connection: keep-alive

<html>
<head><title>502 Bad Gateway</title></head>
<body>
<center><h1>502 Bad Gateway</h1></center>
<hr><center>nginx/1.27.5</center>
</body>
</html>
```
Because the `api` container was stopped, nginx could not connect to the upstream Express server at `api:3000`, so it returned `502 Bad Gateway`. After starting `api` again, `/api/tasks` works normally:
```powershell
> docker compose start api
> curl.exe -s -i "http://localhost:8080/api/tasks?limit=1"
HTTP/1.1 200 OK
Server: nginx/1.27.5
Date: Thu, 17 Dec 2026 14:42:42 GMT
Content-Type: application/json; charset=utf-8
Content-Length: 285
Connection: keep-alive
X-Powered-By: Express
ETag: W/"11d-7mUPEQ6y0zOavIkzAWbIdeA8c4U"

{"items":[{"title":"Persistence check task","course":{"name":"Web Programming","code":"WEB101","id":"6b237a7f01b7cbe684304226"},"status":"todo","createdAt":"2026-12-17T14:41:37.382Z","updatedAt":"2026-12-17T14:41:37.382Z","id":"6b23f4a19ac7f82c40f32dd7"}],"page":1,"limit":1,"total":8}
```

### 7. MongoDB Authentication Check
```powershell
> docker compose exec mongo mongosh --quiet --eval "db.getSiblingDB('study_tracker').courses.countDocuments()"
MongoServerError: Command aggregate requires authentication

> docker compose exec mongo mongosh --quiet -u admin -p change_me --authenticationDatabase admin --eval "db.getSiblingDB('study_tracker').courses.countDocuments()"
3
```

---

## Reasoning Questions (Section 8)

1. **Why are `app.js` and `server.js` separate files?**
   Keeping `app.js` separate from `server.js` means the Express routes and middleware are not tied to starting the server or connecting to MongoDB. Because `app.js` does not call `listen()` on its own, I can import it in a quick test script to check routes and error handling without starting the whole database setup. `server.js` then has one clear job: read the config, connect to MongoDB first, and start listening on port `3000`.

2. **Why must the error-handling middleware be registered last? What would happen if it were registered before the routers?**
   Express runs middleware in the order you add it with `app.use(...)`. When a router throws an error or passes one to `next(err)`, Express skips the rest of the normal routes and looks forward for a 4-parameter error handler. If `errorHandler` were put before the routers, errors thrown inside those routers would never reach it, and Express would use its default handler that sends HTML instead of our JSON error format.

3. **Why does refreshing the browser on `/courses/:id` return `404` when the server only serves files, and how does `try_files` fix it?**
   `/courses/:id` only exists inside React Router in the browser; there is no `/courses/123` file inside `/usr/share/nginx/html`. When you hit refresh, the browser sends a new request for `/courses/:id` directly to nginx, and a normal file server returns `404` because it cannot find that file on disk. Adding `try_files $uri $uri/ /index.html;` tells nginx to serve real files like JS and CSS when they exist, and send `index.html` for anything else so React Router can load and show the right course page.

4. **Why does the API connect to `mongo:27017` inside Compose, and why would `localhost:27017` fail?**
   Inside Docker Compose, each service runs in its own container with its own network loopback, so `localhost` inside the `api` container means only the `api` container itself. Since MongoDB is running in a separate container, connecting to `localhost:27017` fails with connection refused. Compose gives all services on the same network internal DNS names matching their service names, so `mongo:27017` points straight to the database container.

5. **Why must the database have no published port? Why is a firewall rule on the host not a reliable protection for a port that a container publishes?**
   Only the `api` container needs to reach MongoDB, and they already share Compose's private internal network, so publishing `27017` to the host is unnecessary and risky. On Linux servers, Docker sets up its own `iptables` NAT rules to forward published container ports before normal host firewall rules (like `ufw`) run. Because of that, a port published by Docker can still be reached from outside even when you think your host firewall is blocking it.

6. **Compare serving the React build from Express with serving it from nginx. For which kind of project would you choose each?**
   Serving the React `dist` folder from Express is convenient for small single-server apps or quick demos because one Node process serves both the frontend files and the API. Serving the build from nginx is faster for static files, handles reverse-proxying `/api` cleanly, and keeps static traffic off the Node event loop. I would use Express static serving for a tiny single-container app, and nginx whenever I want a proper multi-container setup or higher traffic handling.

7. **What is the difference between `docker compose down` and `docker compose down -v`?**
   `docker compose down` stops and removes the containers and the Compose network, while keeping named volumes like `mongo_data` safe on disk. `docker compose down -v` removes the named volumes as well, which wipes all database collections and starts with a completely empty database next time.

---

## Self-Study Notes

- **Waiting for MongoDB in Compose:**
  Just putting `depends_on: [mongo]` only waits until the container starts, not until MongoDB finishes creating the root user and accepts logins. You can either write a retry loop around `mongoose.connect` in Node or add a `healthcheck` on `mongo` and wait for `condition: service_healthy`. I used an authenticated `mongosh` `healthcheck` on `mongo` with `condition: service_healthy` in `compose.yaml` (along with `restart: unless-stopped`), so `api` only starts once MongoDB is actually ready.

- **Pagination with Mongoose:**
  In `GET /api/tasks`, I used `.sort({ createdAt: -1 })` for newest-first order, `.skip((page - 1) * limit)` to jump to the requested page, `.limit(limit)` to return only that page's tasks, and `Task.countDocuments(filter)` to get the total count. Capping `limit` at `50` prevents someone from requesting `?limit=100000` and overloading MongoDB or the API's memory.

- **Compose Environment Handling:**
  In `compose.yaml`, `env_file` passes every line from a file directly into a container's environment, while `environment:` sets specific key-value pairs for one service. Using `${VARIABLE}` inside `environment:` reads values from the root `.env` file when Compose starts up, so we keep passwords out of `compose.yaml` and give each service only the variables it needs (`mongo` gets init credentials, `api` gets `MONGODB_URI`, `PORT`, and `NODE_ENV`).

---

## Challenges Faced

- **Nginx `proxy_pass` trailing slash:** At first I wrote `proxy_pass http://api:3000/;` with a trailing slash in `client/nginx.conf`. When I tested `/api/courses`, Express returned `404 Cannot GET /courses` because nginx stripped `/api/`. Removing the trailing slash (`proxy_pass http://api:3000;`) fixed it.
- **`PATCH` skipping schema rules:** When I first wrote `PATCH /api/courses/:id`, I forgot `{ runValidators: true }` on `findByIdAndUpdate`, so updating a course name to `"A"` was not blocked until I added it.
- **`PORT` type and `limit` upper bound:** Environment values from `.env` come in as strings, so I had to convert and validate `PORT` as an integer in `server/config.js`, and I also had to add the missing `<= 50` check on `limit` in `server/routes/tasks.js`.
- **MongoDB startup timing:** On a fresh volume, `mongo` takes a couple of seconds to initialize authentication, so plain `depends_on: [mongo]` was not enough. Adding a `mongosh` `healthcheck` and `condition: service_healthy` made cold starts reliable.
