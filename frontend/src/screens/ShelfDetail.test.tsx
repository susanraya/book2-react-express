import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./ShelfDetail";
import { DEFAULT_MAX_BOOKS_PER_SHELF, MAX_BOOKS_PER_SHELF } from "@/lib/config";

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

function renderWithScreen(ScreenComponent: typeof Screen) {
  return render(
    <MemoryRouter>
      <ScreenComponent />
    </MemoryRouter>,
  );
}

/** Switches the simulated viewport width and fires the resize listeners the layout reads. */
function setViewport(width: number) {
  window.innerWidth = width;
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
}

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 375;

describe("Shelf screen - responsive layout", () => {
  beforeEach(() => {
    navigateMock.mockReset();
  });

  afterEach(() => {
    setViewport(DESKTOP_WIDTH);
  });

  it("[AC-033] reaches the add, toggle and delete actions on a desktop viewport", async () => {
    setViewport(DESKTOP_WIDTH);
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/Title/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Author/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to shelf" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Mark as read" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Delete Orbital" })).toBeInTheDocument();
  });

  it("[AC-034] reaches the add, toggle and delete actions on a small mobile viewport", async () => {
    setViewport(MOBILE_WIDTH);
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/Title/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Author/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to shelf" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Mark as read" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Delete Orbital" })).toBeInTheDocument();
  });

  it("[AC-034] adds a book and toggles its read status on a mobile viewport", async () => {
    setViewport(MOBILE_WIDTH);
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Title/), {
      target: { value: "The Rings of Saturn" },
    });
    fireEvent.change(screen.getByLabelText(/Author/), { target: { value: "W. G. Sebald" } });
    fireEvent.click(screen.getByRole("button", { name: "Add to shelf" }));

    await waitFor(() => {
      expect(screen.getByText("The Rings of Saturn")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole("button", { name: "Mark as read" })[0]);
    await waitFor(() => {
      expect(screen.getAllByText("Read").length).toBeGreaterThan(0);
    });
  });

  it("[AC-034] deletes a book through the confirm dialog on a mobile viewport", async () => {
    setViewport(MOBILE_WIDTH);
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete Orbital" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete book" }));

    await waitFor(() => {
      expect(screen.queryByText("Orbital")).not.toBeInTheDocument();
    });
  });

  it("[AC-033] returns to the shelves list from the back link", async () => {
    setViewport(DESKTOP_WIDTH);
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "All shelves" }));
    expect(navigateMock).toHaveBeenCalledWith("shelves");
  });
});

describe("Shelf screen - configurable per-shelf book limit", () => {
  beforeEach(() => {
    navigateMock.mockReset();
  });

  afterEach(() => {
    setViewport(DESKTOP_WIDTH);
    vi.unstubAllEnvs();
  });

  it("[AC-035] defaults the per-shelf limit to 50 when MAX_BOOKS_PER_SHELF is not set", () => {
    expect(DEFAULT_MAX_BOOKS_PER_SHELF).toBe(50);
    expect(MAX_BOOKS_PER_SHELF).toBe(50);
  });

  it("[AC-035] shows the default limit of 50 on the add-book form", async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    expect(
      screen.getByText(
        "This server allows 50 books per shelf (MAX_BOOKS_PER_SHELF); the default is 50.",
        {
          exact: false,
        },
      ),
    ).toBeInTheDocument();
  });

  it("[AC-036] considers the shelf full at a configured limit and shows the full message accordingly", async () => {
    vi.stubEnv("VITE_MAX_BOOKS_PER_SHELF", "9");
    vi.resetModules();
    const { default: ConfiguredScreen } = await import("./ShelfDetail");

    renderWithScreen(ConfiguredScreen);

    await waitFor(() => {
      expect(screen.getByText("Orbital")).toBeInTheDocument();
    });

    // The fixture shelf starts with 8 books; adding one more reaches the configured limit of 9.
    fireEvent.change(screen.getByLabelText(/Title/), {
      target: { value: "The Rings of Saturn" },
    });
    fireEvent.change(screen.getByLabelText(/Author/), { target: { value: "W. G. Sebald" } });
    fireEvent.click(screen.getByRole("button", { name: "Add to shelf" }));

    await waitFor(() => {
      expect(screen.getByText("This shelf is full.")).toBeInTheDocument();
    });

    expect(
      screen.getByText(/holds 9 of 9 books, the limit this server sets with MAX_BOOKS_PER_SHELF/),
    ).toBeInTheDocument();
  });
});
