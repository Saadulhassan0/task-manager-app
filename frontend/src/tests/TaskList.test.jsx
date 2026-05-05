import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import TaskList from "../components/TaskList";

// ── Mock dnd-kit ────────────────────────────────────────────────────────────
vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }) => <div>{children}</div>,
  closestCenter: vi.fn(),
  KeyboardSensor: vi.fn(),
  PointerSensor: vi.fn(),
  useSensor: vi.fn(),
  useSensors: vi.fn(() => []),
}));

vi.mock("@dnd-kit/sortable", () => ({
  SortableContext: ({ children }) => <div>{children}</div>,
  arrayMove: vi.fn((arr, from, to) => {
    const result = [...arr];
    const [item] = result.splice(from, 1);
    result.splice(to, 0, item);
    return result;
  }),
  sortableKeyboardCoordinates: vi.fn(),
  verticalListSortingStrategy: vi.fn(),
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: { Transform: { toString: vi.fn(() => "") } },
}));

// ── Sample data ──────────────────────────────────────────────────────────────
const sampleTasks = [
  { _id: "1", title: "Buy groceries", status: "Pending",     priority: "Low",    dueDate: new Date().toISOString(), tags: [] },
  { _id: "2", title: "Write report",  status: "In Progress", priority: "High",   dueDate: new Date().toISOString(), tags: [] },
  { _id: "3", title: "Fix bug #42",   status: "Completed",   priority: "Medium", dueDate: new Date().toISOString(), tags: [] },
];

const defaultProps = {
  tasks: sampleTasks,
  loading: false,
  selectedTask: null,
  onSelect: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  hasFilters: false,
  selectedIds: [],
  onToggleSelect: vi.fn(),
  onSelectAll: vi.fn(),
  onBulkDelete: vi.fn(),
  onBulkStatusUpdate: vi.fn(),
  onReorder: vi.fn(),
};

// ── Tests ────────────────────────────────────────────────────────────────────
describe("TaskList Component", () => {
  it("shows loading text when loading is true", () => {
    render(<TaskList {...defaultProps} tasks={[]} loading={true} />);
    expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();
  });

  it("shows empty-state message when no tasks and no filters active", () => {
    render(<TaskList {...defaultProps} tasks={[]} loading={false} hasFilters={false} />);
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it("shows filter empty-state message when no tasks but filters are active", () => {
    render(<TaskList {...defaultProps} tasks={[]} loading={false} hasFilters={true} />);
    expect(screen.getByText(/no tasks match/i)).toBeInTheDocument();
  });

  it("renders all task titles", () => {
    render(<TaskList {...defaultProps} />);
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
    expect(screen.getByText("Write report")).toBeInTheDocument();
    expect(screen.getByText("Fix bug #42")).toBeInTheDocument();
  });

  it("renders the correct number of task list items", () => {
    render(<TaskList {...defaultProps} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(sampleTasks.length);
  });

  it("renders the Select All checkbox", () => {
    const { container } = render(<TaskList {...defaultProps} />);
    // The list-header checkbox is the first checkbox in the header div
    const header = container.querySelector(".list-header");
    const checkbox = within(header).getByRole("checkbox");
    expect(checkbox).toBeInTheDocument();
  });

  it("Select All checkbox is checked when all tasks are selected", () => {
    const { container } = render(
      <TaskList {...defaultProps} selectedIds={["1", "2", "3"]} />
    );
    const header = container.querySelector(".list-header");
    const checkbox = within(header).getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("Select All checkbox is unchecked when no items are selected", () => {
    const { container } = render(<TaskList {...defaultProps} selectedIds={[]} />);
    const header = container.querySelector(".list-header");
    const checkbox = within(header).getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("calls onSelectAll when the Select All checkbox is clicked", () => {
    const onSelectAll = vi.fn();
    const { container } = render(<TaskList {...defaultProps} onSelectAll={onSelectAll} />);
    const header = container.querySelector(".list-header");
    const checkbox = within(header).getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(onSelectAll).toHaveBeenCalledTimes(1);
  });

  it("shows bulk action buttons in the header when items are selected", () => {
    const { container } = render(
      <TaskList {...defaultProps} selectedIds={["1", "2"]} />
    );
    const bulkActions = container.querySelector(".bulk-actions");
    expect(bulkActions).toBeInTheDocument();
    expect(within(bulkActions).getByRole("button", { name: /mark completed/i })).toBeInTheDocument();
    expect(within(bulkActions).getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });

  it("does NOT render bulk action buttons when nothing is selected", () => {
    const { container } = render(<TaskList {...defaultProps} selectedIds={[]} />);
    expect(container.querySelector(".bulk-actions")).not.toBeInTheDocument();
  });

  it("calls onBulkDelete when the bulk Delete button is clicked", () => {
    const onBulkDelete = vi.fn();
    const { container } = render(
      <TaskList {...defaultProps} selectedIds={["1"]} onBulkDelete={onBulkDelete} />
    );
    const bulkActions = container.querySelector(".bulk-actions");
    fireEvent.click(within(bulkActions).getByRole("button", { name: /delete/i }));
    expect(onBulkDelete).toHaveBeenCalledTimes(1);
  });

  it("calls onBulkStatusUpdate with 'Completed' when Mark Completed is clicked", () => {
    const onBulkStatusUpdate = vi.fn();
    const { container } = render(
      <TaskList {...defaultProps} selectedIds={["2"]} onBulkStatusUpdate={onBulkStatusUpdate} />
    );
    const bulkActions = container.querySelector(".bulk-actions");
    fireEvent.click(within(bulkActions).getByRole("button", { name: /mark completed/i }));
    expect(onBulkStatusUpdate).toHaveBeenCalledWith("Completed");
  });
});
