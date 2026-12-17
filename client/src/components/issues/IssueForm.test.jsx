
import { describe, test, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import IssueForm from "./IssueForm";

describe("IssueForm Component", () => {
  test("renders all issue form fields", () => {
    render(<IssueForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByPlaceholderText("e.g. Login button not working"))
      .toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(
        "Explain the issue and steps to reproduce it..."
      )
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Report Issue" }))
      .toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Cancel" }))
      .toBeInTheDocument();
  });

  test("displays validation error when title is empty", async () => {
    render(<IssueForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    fireEvent.submit(screen.getByRole("button", { name: "Report Issue" }).closest("form"));

    expect(
      await screen.findByText("Title and description are required.")
    ).toBeInTheDocument();
  });

  test("displays validation error when description is empty", async () => {
    render(<IssueForm onCreate={vi.fn()} onCancel={vi.fn()} />);

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Login button not working"),
      { target: { value: "Login button broken" } }
    );

    fireEvent.submit(screen.getByRole("button", { name: "Report Issue" }).closest("form"));

    expect(
      await screen.findByText("Title and description are required.")
    ).toBeInTheDocument();
  });

  test("calls onCreate with correctly formatted issue data", async () => {
    const onCreate = vi.fn().mockResolvedValue({});

    render(<IssueForm onCreate={onCreate} onCancel={vi.fn()} />);

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Login button not working"),
      { target: { value: "  Login button broken  " } }
    );

    fireEvent.change(
      screen.getByPlaceholderText(
        "Explain the issue and steps to reproduce it..."
      ),
      { target: { value: "  Button does not respond to clicks.  " } }
    );

    fireEvent.change(document.querySelector('select[name="severity"]'), {
      target: { value: "critical" },
    });

    fireEvent.change(document.querySelector('select[name="status"]'), {
      target: { value: "in-progress" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Report Issue" }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith({
        title: "Login button broken",
        description: "Button does not respond to clicks.",
        severity: "critical",
        status: "in-progress",
      });
    });
  });

  test("calls onCancel when Cancel is clicked", () => {
    const onCancel = vi.fn();

    render(<IssueForm onCreate={vi.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test("displays error when issue creation fails", async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error("Server error"));

    render(<IssueForm onCreate={onCreate} onCancel={vi.fn()} />);

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Login button not working"),
      { target: { value: "Login issue" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText(
        "Explain the issue and steps to reproduce it..."
      ),
      { target: { value: "Login fails unexpectedly" } }
    );

    fireEvent.click(screen.getByRole("button", { name: "Report Issue" }));

    expect(
      await screen.findByText("Failed to report issue.")
    ).toBeInTheDocument();
  });
});
