import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TaskForm from "../components/TaskForm";

// Helper: build a default formState matching the real initialForm
const makeFormState = (overrides = {}) => ({
  title: "",
  description: "",
  status: "Pending",
  priority: "Medium",
  category: "General",
  tags: [],
  recurring: "None",
  subtasks: [],
  dueDate: "",
  ...overrides
});

// Helper: get a future date string (today + 7 days)
const futureDateStr = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
};

describe("TaskForm Component", () => {
  it("renders 'Create Task' heading when not editing", () => {
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    expect(screen.getByText("Create Task")).toBeInTheDocument();
  });

  it("renders 'Edit Task' heading when editing", () => {
    render(
      <TaskForm
        formState={makeFormState({ title: "Existing Task" })}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={true}
      />
    );
    expect(screen.getByText("Edit Task")).toBeInTheDocument();
  });

  it("shows 'Add Task' submit button when not editing", () => {
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    expect(screen.getByRole("button", { name: /add task/i })).toBeInTheDocument();
  });

  it("shows 'Update Task' and Cancel buttons when editing", () => {
    render(
      <TaskForm
        formState={makeFormState({ title: "Edit me" })}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={true}
      />
    );
    expect(screen.getByRole("button", { name: /update task/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
  });

  it("renders all required form fields", () => {
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/priority/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
  });

  it("calls setFormState when title input changes", () => {
    const setFormState = vi.fn();
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={setFormState}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { name: "title", value: "My New Task" }
    });
    expect(setFormState).toHaveBeenCalled();
  });

  it("calls onSubmit when form is submitted with valid data", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <TaskForm
        formState={makeFormState({ title: "Valid Task", dueDate: futureDateStr() })}
        setFormState={vi.fn()}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    fireEvent.submit(screen.getByRole("button", { name: /add task/i }).closest("form"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("calls onCancel when Cancel button is clicked in edit mode", () => {
    const onCancel = vi.fn();
    render(
      <TaskForm
        formState={makeFormState({ title: "Some Task" })}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={onCancel}
        isEditing={true}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders all status options (Pending, In Progress, Completed)", () => {
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    const statusSelect = screen.getByLabelText(/status/i);
    expect(statusSelect).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Pending" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "In Progress" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Completed" })).toBeInTheDocument();
  });

  it("shows an '+ Add Subtask' button", () => {
    render(
      <TaskForm
        formState={makeFormState()}
        setFormState={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
        isEditing={false}
      />
    );
    expect(screen.getByRole("button", { name: /add subtask/i })).toBeInTheDocument();
  });
});
