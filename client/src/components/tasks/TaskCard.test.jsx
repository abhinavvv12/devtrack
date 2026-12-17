
import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TaskCard from "./TaskCard";

const mockTask = {
    _id: "task123",
    title: "Build authentication API",
    description: "Create authentication endpoints",
    status: "todo",
    priority: "medium",
    dueDate: "2027-01-05T00:00:00.000Z",
    assignedTo: {
        name: "Abhinav",
    },
};

describe("TaskCard Component", () => {
    test("renders task information correctly", () => {
        render(
            <TaskCard
                task={mockTask}
                onStatusChange={vi.fn()}
                onDelete={vi.fn()}
            />
        );

        expect(screen.getByText("Build authentication API")).toBeInTheDocument();
        expect(screen.getByText("Create authentication endpoints")).toBeInTheDocument();
        expect(screen.getByText("medium")).toBeInTheDocument();
        expect(screen.getByText("To Do", { selector: "span" })).toBeInTheDocument();
    });

    test("displays the correct task status", () => {
        render(
            <TaskCard
                task={mockTask}
                onStatusChange={vi.fn()}
                onDelete={vi.fn()}
            />
        );

        expect(
            screen.getByText("To Do", { selector: "span" })
        ).toBeInTheDocument();
    });

    test("calls onStatusChange when status is changed", () => {
        const onStatusChange = vi.fn();

        render(
            <TaskCard
                task={mockTask}
                onStatusChange={onStatusChange}
                onDelete={vi.fn()}
            />
        );

        fireEvent.change(
            screen.getByRole("combobox", {
                name: "Change status for Build authentication API",
            }),
            { target: { value: "done" } }
        );

        expect(onStatusChange).toHaveBeenCalledWith("task123", "done");
    });

    test("calls onDelete when delete button is clicked", () => {
        const onDelete = vi.fn();

        render(
            <TaskCard
                task={mockTask}
                onStatusChange={vi.fn()}
                onDelete={onDelete}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(onDelete).toHaveBeenCalledWith("task123");
    });

    test("displays unassigned when no member is assigned", () => {
        render(
            <TaskCard
                task={{ ...mockTask, assignedTo: null }}
                onStatusChange={vi.fn()}
                onDelete={vi.fn()}
            />
        );

        expect(
            screen.getByRole("option", { name: "Unassigned" })
        ).toBeInTheDocument();
    });
});
