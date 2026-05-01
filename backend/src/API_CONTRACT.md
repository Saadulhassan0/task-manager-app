# Task API Contract

Base URL: `http://localhost:5000`

## 1) Create task

- **Endpoint**: `POST /tasks`
- **Request body**:

```json
{
  "title": "Build backend",
  "description": "Implement CRUD endpoints",
  "status": "Pending",
  "dueDate": "2026-04-30"
}
```

- **Success response**: `201 Created`

```json
{
  "_id": "663f7fca9e4f307f21b4309f",
  "title": "Build backend",
  "description": "Implement CRUD endpoints",
  "status": "Pending",
  "dueDate": "2026-04-30T00:00:00.000Z",
  "createdAt": "2026-04-24T17:00:00.000Z",
  "updatedAt": "2026-04-24T17:00:00.000Z",
  "__v": 0
}
```

## 2) Get all tasks

- **Endpoint**: `GET /tasks`
- **Success response**: `200 OK`

```json
[
  {
    "_id": "663f7fca9e4f307f21b4309f",
    "title": "Build backend",
    "description": "Implement CRUD endpoints",
    "status": "Pending",
    "dueDate": "2026-04-30T00:00:00.000Z",
    "createdAt": "2026-04-24T17:00:00.000Z",
    "updatedAt": "2026-04-24T17:00:00.000Z",
    "__v": 0
  }
]
```

## 3) Get task by id

- **Endpoint**: `GET /tasks/:id`
- **Success response**: `200 OK`
- **Not found**: `404 Not Found`

```json
{
  "message": "Task not found"
}
```

## 4) Update task

- **Endpoint**: `PUT /tasks/:id`
- **Request body**:

```json
{
  "title": "Build backend APIs",
  "description": "CRUD + validation",
  "status": "In Progress",
  "dueDate": "2026-05-01"
}
```

- **Success response**: `200 OK` (updated task object)

## 5) Delete task

- **Endpoint**: `DELETE /tasks/:id`
- **Success response**: `200 OK`

```json
{
  "message": "Task deleted successfully"
}
```

## Validation error format

- **Response**: `400 Bad Request`

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "",
      "msg": "Title is required",
      "path": "title",
      "location": "body"
    }
  ]
}
```
