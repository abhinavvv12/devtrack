
import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import IssueCard from "./IssueCard";

const mockIssue = {
  _id: "issue123",
  title: "Login button not working",
  description: "The login button does not respond when clicked.",
  severity: "high",
  status: "open",
  reportedBy: {
    name: "Abhinav",
  },
  assignedTo: {
    name: "Rahul",
  },
};

describe("IssueCard Component", () => {
  test("renders issue information correctly", () => {
    render(
      <IssueCard
        issue={mockIssue}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText("Login button not working"))
      .toBeInTheDocument();

    expect(
      screen.getByText("The login button does not respond when clicked.")
    ).toBeInTheDocument();

    expect(screen.getByText("high")).toBeInTheDocument();
  });

  test("displays the correct issue status", () => {
    render(
      <IssueCard
        issue={mockIssue}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(
      screen.getByText("open", { selector: "span" })
    ).toBeInTheDocument();
  });

  test("displays reporter and assigned member", () => {
    render(
      <IssueCard
        issue={mockIssue}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText("Reported by: Abhinav"))
      .toBeInTheDocument();

    expect(screen.getByText("Assigned to: Rahul"))
      .toBeInTheDocument();
  });

  test("displays fallback values when reporter and assignee are missing", () => {
    const issue = {
      ...mockIssue,
      reportedBy: null,
      assignedTo: null,
    };

    render(
      <IssueCard
        issue={issue}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText("Reported by: Unknown"))
      .toBeInTheDocument();

    expect(screen.getByText("Assigned to: Unassigned"))
      .toBeInTheDocument();
  });

  test("calls onStatusChange when status is changed", () => {
    const onStatusChange = vi.fn();

    render(
      <IssueCard
        issue={mockIssue}
        onStatusChange={onStatusChange}
        onDelete={vi.fn()}
      />
    );

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Change status for Login button not working",
      }),
      { target: { value: "resolved" } }
    );

    expect(onStatusChange).toHaveBeenCalledWith(
      "issue123",
      "resolved"
    );
  });

  test("calls onDelete when delete button is clicked", () => {
    const onDelete = vi.fn();

    render(
      <IssueCard
        issue={mockIssue}
        onStatusChange={vi.fn()}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(onDelete).toHaveBeenCalledWith("issue123");
  });
});
