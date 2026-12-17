import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./SignIn";
import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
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

describe("SignIn screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    clearSessionToken();
  });

  it("[AC-004] signs in with the correct email and password and takes the user to their shelves", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        token: "test-session-token",
        user: { id: "user-1", email: "reader@example.com" },
      },
      error: undefined,
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("reader@example.com", "a-great-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await screen.findByText("Signed in");

    expect(api.POST).toHaveBeenCalledWith("/auth/signin", {
      body: { email: "reader@example.com", password: "a-great-password" },
    });
    expect(getSessionToken()).toBe("test-session-token");
    expect(navigateMock).toHaveBeenCalledWith("shelves");
  });

  it("[AC-005] shows the generic invalid-credentials message for a wrong password without revealing which part was wrong", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" },
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("reader@example.com", "a-wrong-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-005] shows the same generic invalid-credentials message for an unknown email", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" },
      response: new Response(),
    } as never);

    renderScreen();
    fillForm("unknown@example.com", "a-great-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
    expect(getSessionToken()).toBeNull();
  });
});
