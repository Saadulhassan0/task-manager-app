import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TaskDetails from "../components/TaskDetails";

// Mock the comment service so we don't make real network calls
vi.mock("../services/commentService", () => ({
  getComments: vi.fn().mockResolvedValue([]),
  addComment: vi.fn().mockResolvedValue({ _id: "c1", content: "Test comment", user: { name: "User" }, createdAt: new Date().toISOString() }),
  deleteComment: vi.fn().mockResolvedValue({ message: "Deleted" }),
}));

// Mock the task service history call
vi.mock("../services/taskService", () => ({
  getTaskHistory: vi.fn().mockResolvedValue([]),
  updateTask: vi.fn().mockResolvedValue({}),
}));

const sampleTask = {
  _id: "task1",
  title: "Design landing page",
  description: "Create a modern, responsive landing page for the product launch.",
  status: "In Progress",
  priority: "High",
  category: "Work",
  tags: ["design", "frontend"],
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
  subtasks: [
    { title: "Create wireframe", completed: true },
    { title: "Write copy", completed: false },
  ],
  recurring: "None",
  createdAt: new Date().toISOString(),
};

describe("TaskDetails Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows placeholder text when no task is selected", () => {
    render(<TaskDetails task={null} onUpdate={vi.fn()} />);
    expect(screen.getByText(/select a task/i)).toBeInTheDocument();
  });

  it("renders the task title", async () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("Design landing page")).toBeInTheDocument();
  });

  it("renders the task description", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText(/modern, responsive landing page/i)).toBeInTheDocument();
  });

  it("displays the task status badge", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });

  it("displays the task priority", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("displays the task category", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("Work")).toBeInTheDocument();
  });

  it("renders all task tags", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("design")).toBeInTheDocument();
    expect(screen.getByText("frontend")).toBeInTheDocument();
  });

  it("renders all subtasks", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    expect(screen.getByText("Create wireframe")).toBeInTheDocument();
    expect(screen.getByText("Write copy")).toBeInTheDocument();
  });

  it("shows subtask progress as a fraction", () => {
    render(<TaskDetails task={sampleTask} onUpdate={vi.fn()} />);
    // 1 out of 2 subtasks completed
    expect(screen.getByText(/1\s*\/\s*2/)).toBeInTheDocument();
  });
});
