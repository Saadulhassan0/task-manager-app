# Task API Contract

Base URL: `http://localhost:5001`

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

## 6) Register user

- **Endpoint**: `POST /auth/register`
- **Request body**:

```json
{
  "name": "Ali Khan",
  "email": "ali@example.com",
  "password": "password123"
}
```

- **Success response**: `201 Created`

```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "6640aa22c1f96a0fd8be6b93",
    "name": "Ali Khan",
    "email": "ali@example.com"
  }
}
```

## 7) Login user

- **Endpoint**: `POST /auth/login`
- **Request body**:

```json
{
  "email": "ali@example.com",
  "password": "password123"
}
```

- **Success response**: `200 OK`

```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "6640aa22c1f96a0fd8be6b93",
    "name": "Ali Khan",
    "email": "ali@example.com"
  }
}
```

## 8) Get current user profile (protected)

- **Endpoint**: `GET /auth/me`
- **Headers**:
  - `Authorization: Bearer <token>`
- **Success response**: `200 OK`
