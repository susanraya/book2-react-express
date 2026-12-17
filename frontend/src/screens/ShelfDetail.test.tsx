import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./ShelfDetail";
import { api } from "@/api/client";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), POST: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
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

const DEFAULT_BOOKS = [
  { id: "bk_91", title: "Orbital", author: "Samantha Harvey", read: false },
  { id: "bk_88", title: "The Bee Sting", author: "Paul Murray", read: true },
];

describe("Shelf screen - books list", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-027] lists the shelf's books newest-first with title, author, and read status", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: {
        books: [
          { id: "bk_new", title: "Orbital", author: "Samantha Harvey", read: false },
          { id: "bk_old", title: "Piranesi", author: "Susanna Clarke", read: true },
        ],
      },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();

    expect(await screen.findByText("Orbital")).toBeInTheDocument();

    expect(api.GET).toHaveBeenCalledWith("/shelves/shf_4c81/books");

    const items = screen.getAllByRole("listitem").filter((li) => li.textContent?.includes("read"));
    const titles = items.map((li) => li.textContent);
    expect(titles[0]).toContain("Orbital");
    expect(titles[1]).toContain("Piranesi");

    const orbitalItem = screen.getByText("Orbital").closest("li") as HTMLElement;
    expect(within(orbitalItem).getByText("Samantha Harvey")).toBeInTheDocument();
    expect(within(orbitalItem).getByText("Not read")).toBeInTheDocument();

    const piranesiItem = screen.getByText("Piranesi").closest("li") as HTMLElement;
    expect(within(piranesiItem).getByText("Susanna Clarke")).toBeInTheDocument();
    expect(within(piranesiItem).getByText("Read")).toBeInTheDocument();
  });

  it("[AC-028] shows the empty state when the shelf has no books", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: { books: [] },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();

    expect(await screen.findByText("Fiction has no books yet")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Add the first one with its title and author. Every book starts as not read, and you can change that any time.",
      ),
    ).toBeInTheDocument();
  });
});

describe("Shelf screen - toggle read status", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.GET).mockResolvedValue({
      data: { books: DEFAULT_BOOKS },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);
  });

  it("[AC-029] marks a not-read book read and shows the new status", async () => {
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk_91", title: "Orbital", author: "Samantha Harvey", read: true },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();
    await screen.findByText("Orbital");

    const orbitalItem = screen.getByText("Orbital").closest("li") as HTMLElement;
    expect(within(orbitalItem).getByText("Not read")).toBeInTheDocument();

    fireEvent.click(within(orbitalItem).getByRole("button", { name: "Mark as read" }));

    expect(api.PATCH).toHaveBeenCalledWith("/books/bk_91");
    await within(orbitalItem).findByText("Read");
    expect(await screen.findByText("Orbital is now marked read.")).toBeInTheDocument();
  });

  it("[AC-030] marks a read book not-read and shows the new status", async () => {
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk_88", title: "The Bee Sting", author: "Paul Murray", read: false },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();
    await screen.findByText("Orbital");

    const beeStingItem = screen.getByText("The Bee Sting").closest("li") as HTMLElement;
    expect(within(beeStingItem).getByText("Read")).toBeInTheDocument();

    fireEvent.click(within(beeStingItem).getByRole("button", { name: "Mark as not read" }));

    expect(api.PATCH).toHaveBeenCalledWith("/books/bk_88");
    await within(beeStingItem).findByText("Not read");
    expect(await screen.findByText("The Bee Sting is now marked not read.")).toBeInTheDocument();
  });
});

describe("Shelf screen - add a book", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockResolvedValue({
      data: { books: DEFAULT_BOOKS },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);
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

describe("Shelf screen - delete a book", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
    vi.mocked(api.GET).mockResolvedValue({
      data: { books: DEFAULT_BOOKS },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);
  });

  it("[AC-031] removes the book from the shelf's list once the server confirms the delete", async () => {
    vi.mocked(api.DELETE).mockResolvedValue({
      data: { id: "bk_91" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();
    await screen.findByText("Orbital");

    const orbitalItem = screen.getByText("Orbital").closest("li") as HTMLElement;
    fireEvent.click(within(orbitalItem).getByRole("button", { name: "Delete Orbital" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete book" }));

    expect(api.DELETE).toHaveBeenCalledWith("/books/bk_91");
    await screen.findByText("Deleted Orbital from Fiction.");
    expect(screen.queryByText("Orbital")).not.toBeInTheDocument();
  });

  it("[AC-032] frees shelf capacity so the add form shows again once a full shelf drops a book", async () => {
    const books = Array.from({ length: 10 }, (_, i) => ({
      id: "bk_" + i,
      title: "Book " + i,
      author: "Author " + i,
      read: false,
    }));
    vi.mocked(api.GET).mockResolvedValue({
      data: { books },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);
    vi.mocked(api.DELETE).mockResolvedValue({
      data: { id: "bk_0" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    renderScreen();
    await screen.findByText("Book 0");

    expect(screen.getByText("This shelf is full.")).toBeInTheDocument();

    const firstItem = screen.getByText("Book 0").closest("li") as HTMLElement;
    fireEvent.click(within(firstItem).getByRole("button", { name: "Delete Book 0" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete book" }));

    await screen.findByText("Deleted Book 0 from Fiction.");
    expect(screen.queryByText("This shelf is full.")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to shelf" })).toBeInTheDocument();
  });

  it("[AC-031] reports an error and keeps the book when the delete fails", async () => {
    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { code: "BOOK_NOT_FOUND", message: "Book not found" },
      response: new Response(null, { status: 404 }),
    } as never);

    renderScreen();
    await screen.findByText("Orbital");

    const orbitalItem = screen.getByText("Orbital").closest("li") as HTMLElement;
    fireEvent.click(within(orbitalItem).getByRole("button", { name: "Delete Orbital" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete book" }));

    expect(
      await screen.findByText("Could not delete Orbital. Please try again."),
    ).toBeInTheDocument();
    expect(screen.getByText("Orbital")).toBeInTheDocument();
  });
});
