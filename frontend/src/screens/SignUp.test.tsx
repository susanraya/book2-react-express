import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./SignUp";
import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

function fillForm(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

describe("SignUp screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    clearSessionToken();
  });

  it("[AC-003] shows validation messages when email and password are missing", async () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Enter the email you want to sign in with."),
    ).toBeInTheDocument();
    expect(screen.getByText("Choose a password to keep your shelves private.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-003] shows a validation message when the email is malformed", async () => {
    renderScreen();

    fillForm("not-an-email", "a-password-123");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("This needs an @ and a domain, like you@fastmail.com."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-001] creates the account, stores the session token, and shows success", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        token: "test-session-token",
        user: { id: "user-1", email: "new.reader@example.com" },
      },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("new.reader@example.com", "a-great-password");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Account made")).toBeInTheDocument();
    expect(screen.getByText(/You are signed in as/)).toBeInTheDocument();

    await waitFor(() => expect(getSessionToken()).toBe("test-session-token"));
    expect(api.POST).toHaveBeenCalledWith("/auth/signup", {
      body: { email: "new.reader@example.com", password: "a-great-password" },
    });
  });

  it("[AC-002] tells the user the email is already registered and does not create the account", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "EMAIL_ALREADY_REGISTERED", message: "Email is already registered" },
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("taken@example.com", "a-great-password");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("taken@example.com is already registered.")).toBeInTheDocument();
    expect(screen.queryByText("Account made")).not.toBeInTheDocument();
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-037] never presents a payment, billing, or subscription step", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        token: "test-session-token",
        user: { id: "user-1", email: "new.reader@example.com" },
      },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("new.reader@example.com", "a-great-password");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Account made")).toBeInTheDocument();

    const body = document.body.textContent ?? "";
    expect(body).not.toMatch(
      /(?<!no )(?:payment|billing|subscription|credit card|upgrade|checkout|trial)/i,
    );
    expect(
      screen.queryByRole("button", { name: /subscribe|upgrade|pay|checkout/i }),
    ).not.toBeInTheDocument();
  });
});
