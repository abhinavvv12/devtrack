
import { describe, test, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import TaskForm from "./TaskForm";
import api from "../../services/api";

vi.mock("react-router-dom", () => ({
  useParams: () => ({ projectId: "project123" }),
}));

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("TaskForm Component", () => {
  const mockMembers = [
    {
      _id: "user123",
      name: "Abhinav",
      email: "abhinav@example.com",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({
      data: {
        project: {
          members: mockMembers,
        },
      },
    });
  });

  test("loads and displays project members", async () => {
    render(<TaskForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    expect(
      await screen.findByRole("option", {
        name: "Abhinav (abhinav@example.com)",
      })
    ).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith("/projects/project123");
  });

  test("displays an error when task title is empty", async () => {
    render(<TaskForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    const form = await screen.findByRole("button", {
      name: "Create Task",
    });

    fireEvent.submit(form.closest("form"));

    expect(
      await screen.findByText("Task title is required.")
    ).toBeInTheDocument();
  });

  test("calls onCreate with correctly formatted task data", async () => {
    const onCreate = vi.fn().mockResolvedValue({});

    render(<TaskForm onCreate={onCreate} onCancel={vi.fn()} />);

    await screen.findByRole("option", {
      name: "Abhinav (abhinav@example.com)",
    });

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Build authentication API"),
      { target: { value: "  Build login API  " } }
    );

    fireEvent.change(
      screen.getByPlaceholderText("Describe the task..."),
      { target: { value: "  Create login endpoints  " } }
    );

    fireEvent.change(document.querySelector('select[name="priority"]'), {
      target: { value: "high" },
    });

    fireEvent.change(document.querySelector('select[name="status"]'), {
      target: { value: "in-progress" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Create Task" })
    );

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Build login API",
          description: "Create login endpoints",
          priority: "high",
          status: "in-progress",
          assignedTo: null,
          dueDate: null,
        })
      );
    });
  });

  test("converts empty assignee and due date to null", async () => {
    const onCreate = vi.fn().mockResolvedValue({});

    render(<TaskForm onCreate={onCreate} onCancel={vi.fn()} />);

    await screen.findByRole("option", { name: "Unassigned" });

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Build authentication API"),
      { target: { value: "Test task" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Create Task" })
    );

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          assignedTo: null,
          dueDate: null,
        })
      );
    });
  });

  test("calls onCancel when Cancel is clicked", async () => {
    const onCancel = vi.fn();

    render(<TaskForm onCreate={vi.fn()} onCancel={onCancel} />);

    await screen.findByRole("button", { name: "Create Task" });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test("displays an error when project members fail to load", async () => {
    api.get.mockRejectedValueOnce(new Error("Network error"));

    render(<TaskForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    expect(
      await screen.findByText("Unable to load project team members.")
    ).toBeInTheDocument();

    expect(
      screen.getByText("No project members found.")
    ).toBeInTheDocument();
  });
});
