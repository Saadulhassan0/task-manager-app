const request = require("supertest");

jest.mock("../src/controllers/taskController", () => ({
  createTask: (req, res) => res.status(201).json({ _id: "1", ...req.body }),
  getTasks: (req, res) => res.status(200).json([]),
  getTaskById: (req, res) => res.status(200).json({ _id: req.params.id }),
  updateTask: (req, res) => res.status(200).json({ _id: req.params.id, ...req.body }),
  deleteTask: (req, res) => res.status(200).json({ message: "Task deleted successfully" })
}));

const app = require("../src/app");

describe("Task Manager API", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ message: "API is running" });
  });

  it("rejects invalid task payload", async () => {
    const response = await request(app).post("/tasks").send({
      description: "Missing required fields"
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("Validation failed");
    expect(Array.isArray(response.body.errors)).toBe(true);
  });

  it("creates task for valid payload", async () => {
    const payload = {
      title: "Write tests",
      description: "Add basic API tests",
      status: "Pending",
      dueDate: "2026-05-01"
    };

    const response = await request(app).post("/tasks").send(payload);

    expect(response.statusCode).toBe(201);
    expect(response.body.title).toBe(payload.title);
  });
});
