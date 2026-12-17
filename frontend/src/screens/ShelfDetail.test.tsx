import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./ShelfDetail";
import { api } from "@/api/client";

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

function fillForm(title: string, author: string) {
  fireEvent.change(screen.getByLabelText("Title *"), { target: { value: title } });
  fireEvent.change(screen.getByLabelText("Author *"), { target: { value: author } });
}

describe("Shelf screen - add a book", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-024] adds the book to the shelf and shows it marked not read", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "bk_new_1", title: "The Rings of Saturn", author: "W. G. Sebald", read: false },
      error: undefined,
      response: new Response(null, { status: 201 }),
    } as never);

    renderScreen();
    // wait for the shelf's existing books to finish loading
    await screen.findByText("Orbital");

    fillForm("The Rings of Saturn", "W. G. Sebald");
    fireEvent.click(screen.getByRole("button", { name: "Add to shelf" }));

    await screen.findByText("The Rings of Saturn");

    expect(api.POST).toHaveBeenCalledWith("/shelves/shf_4c81/books", {
      body: { title: "The Rings of Saturn", author: "W. G. Sebald" },
    });
    expect(screen.getByText("W. G. Sebald")).toBeInTheDocument();
    expect(screen.getAllByText("Not read").length).toBeGreaterThan(0);
  });

  it("[AC-025] indicates both title and author are required and does not call the API", async () => {
    renderScreen();
    await screen.findByText("Orbital");

    fireEvent.click(screen.getByRole("button", { name: "Add to shelf" }));

    expect(await screen.findByText("Enter title.")).toBeInTheDocument();
    expect(screen.getByText("Enter author.")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-026] reports that the shelf is full and does not add the book", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { code: "SHELF_FULL", message: "Fiction is full" },
      response: new Response(null, { status: 409 }),
    } as never);

    renderScreen();
    await screen.findByText("Orbital");

    fillForm("The Rings of Saturn", "W. G. Sebald");
    fireEvent.click(screen.getByRole("button", { name: "Add to shelf" }));

    expect(await screen.findByText("This shelf is full.")).toBeInTheDocument();
    expect(screen.queryByText("The Rings of Saturn")).not.toBeInTheDocument();
  });
});
