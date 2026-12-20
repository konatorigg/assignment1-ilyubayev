# Assignment 1 — Tasks JSON API

**Student:** Ali Ilyubayev  
**Group:** SE-2532  
**Student ID last digit / variant:** 0  
**Resource:** Tasks (`/api/tasks`)

A REST-style JSON API built with Node.js 22+ and built-in modules only. There are no runtime dependencies.

## Run

```bash
npm install
npm start
# or use automatic restart during development:
npm run dev
```

The default URL is http://localhost:3000. To change the port on PowerShell use `$env:PORT = "4000"; npm start`. On Bash use `PORT=4000 npm start`.

The initial dataset in `data/tasks.json` contains five tasks. For examples below, replace `ID` with the UUID returned by the create request, or use the first sample ID `91ca41ff-107b-49f8-920d-2d85b8cc591b`. The curl examples use Bash syntax; on Windows you can import the Postman collection instead.

## Endpoints

| Method and path | Action | curl example |
|---|---|---|
| GET / | API info | `curl http://localhost:3000/` |
| GET /api/tasks | List tasks | `curl http://localhost:3000/api/tasks` |
| GET /api/tasks/:id | Read a task | `curl http://localhost:3000/api/tasks/ID` |
| POST /api/tasks | Create a task | `curl -X POST http://localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":"Study Node","status":"todo"}'` |
| PUT /api/tasks/:id | Replace task fields | `curl -X PUT http://localhost:3000/api/tasks/ID -H 'Content-Type: application/json' -d '{"title":"Study HTTP","status":"in-progress"}'` |
| PATCH /api/tasks/:id | Update selected fields | `curl -X PATCH http://localhost:3000/api/tasks/ID -H 'Content-Type: application/json' -d '{"status":"done"}'` |
| DELETE /api/tasks/:id | Delete task | `curl -X DELETE http://localhost:3000/api/tasks/ID` |

Filter example: `curl 'http://localhost:3000/api/tasks?status=TODO'`. The match is exact and case-insensitive.

## Validation

- `title` is required on POST and PUT: nonblank string, 1–100 characters.
- `status` is required on POST and PUT: todo, in-progress or done.
- Optional `description` must be a string; optional `dueDate` must be a real YYYY-MM-DD date.
- PATCH validates only supplied variant fields. Unknown fields and server-managed `id`, `createdAt` and `updatedAt` are ignored.
- PUT replaces user fields, retaining the original ID and creation timestamp. PATCH merges only supplied fields. Both refresh the update timestamp.
- All validation problems are collected in the error details array.

## Project structure

- `src/server.js`: HTTP server, top-level error handling, request logs.
- `src/router.js`: URL parsing, path and method matching, 404/405 handling.
- `src/handlers.js`: CRUD and filtering.
- `src/storage.js`: asynchronous file persistence and serialized mutations.
- `src/validate.js`: variant validation and field whitelist.
- `src/utils.js`: request stream parsing and JSON responses.
- `postman/assignment1.postman_collection.json`: Postman v2.1 collection with twelve requests.

Import the collection in Postman, run the server, and use the Collection Runner in the listed order. The create request stores the new UUID in a collection variable so the following requests can use and delete that same task.

## Response formats

Successful single-record responses use a data object; list responses include count and data. Errors contain status and message, and validation failures include details. DELETE returns 204 with no body. POST includes a Location header. Known paths with unsupported methods include the Allow header.

## AI usage

ChatGPT was used to draft the implementation, sample records, documentation, Postman collection and automated verification. The student should review, understand and adapt the project before the oral defense.
