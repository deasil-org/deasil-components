import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Questions, questionsData } from "./questions.tsx";

const CSS = readFileSync(join(import.meta.dirname, "questions.css"), "utf8");

const items = [
  {
    id: "what",
    question: "What does it do?",
    answer: (
      <>
        <p>
          It counts <a href="/events">events</a>.
        </p>
        <p>It draws charts.</p>
      </>
    ),
  },
  {
    id: "limits",
    question: "Are there limits?",
    answer: (
      <ul>
        <li>20 a project</li>
        <li>5 members</li>
      </ul>
    ),
  },
  { id: "cost", question: "What does it cost?", answer: "Nothing yet." },
];

describe("Questions", () => {
  it("lists each question as a button in a heading, closed to begin with", () => {
    render(<Questions items={items} />);
    for (const item of items)
      expect(screen.getByRole("button", { name: item.question })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
  });

  it("opens a question on its own, leaving the others as they were", async () => {
    const user = userEvent.setup();
    render(<Questions items={items} />);
    await user.click(screen.getByRole("button", { name: "What does it do?" }));
    expect(screen.getByRole("button", { name: "What does it do?" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Are there limits?" })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "What does it cost?" }));
    expect(screen.getByRole("button", { name: "What does it do?" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Nothing yet.")).toBeVisible();
  });

  it("shows an answer that is a node, links included", async () => {
    const user = userEvent.setup();
    render(<Questions items={items} />);
    await user.click(screen.getByRole("button", { name: "What does it do?" }));
    expect(screen.getByRole("link", { name: "events" })).toHaveAttribute("href", "/events");
  });

  it("names its section by the title, and steps the questions below it", () => {
    render(<Questions items={items} title="Questions" description="Short answers." eyebrow="Help" />);
    const region = screen.getByRole("region", { name: "Questions" });
    expect(within(region).getByRole("heading", { level: 2, name: "Questions" })).toBeInTheDocument();
    expect(within(region).getByText("Short answers.")).toBeInTheDocument();
    expect(within(region).getByText("Help")).toBeInTheDocument();
    expect(within(region).getAllByRole("heading", { level: 3 })).toHaveLength(3);
  });

  it("follows a given heading level, with the questions one level below", () => {
    render(<Questions items={items} title="Questions" headingLevel={5} />);
    expect(screen.getAllByRole("heading", { level: 5 })).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 6 })).toHaveLength(3);
  });

  it("puts each question's id on an element a link can reach, with room above it", () => {
    const { container } = render(<Questions items={items} />);
    for (const item of items)
      expect(container.querySelector(`#${item.id}`)).toContainElement(screen.getByRole("button", { name: item.question }));
    expect(CSS).toMatch(/scroll-margin-block-start:/);
  });

  it("opens the question named by the address's hash after mount, and leaves the server's markup alone", async () => {
    window.location.hash = "#cost";
    try {
      expect(renderToString(<Questions items={items} />)).not.toMatch(/aria-expanded="true"/);
      render(<Questions items={items} />);
      expect(await screen.findByRole("button", { name: "What does it cost?" })).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("button", { name: "What does it do?" })).toHaveAttribute("aria-expanded", "false");
    } finally {
      window.location.hash = "";
    }
  });

  it("opens a question when the hash changes to it, and ignores a hash that names none", () => {
    render(<Questions items={items} />);
    act(() => {
      window.location.hash = "#nothing";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getAllByRole("button").every((b) => b.getAttribute("aria-expanded") === "false")).toBe(true);
    act(() => {
      window.location.hash = "#limits";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getByRole("button", { name: "Are there limits?" })).toHaveAttribute("aria-expanded", "true");
    window.location.hash = "";
  });

  it("stays closed after a reader closes the linked question, when the page passes a new list", async () => {
    const user = userEvent.setup();
    window.location.hash = "#cost";
    try {
      // A page that builds its list inline passes a new array on every render.
      const { rerender } = render(<Questions items={[...items]} />);
      const cost = await screen.findByRole("button", { name: "What does it cost?" });
      expect(cost).toHaveAttribute("aria-expanded", "true");
      await user.click(cost);
      rerender(<Questions items={[...items]} />);
      expect(screen.getByRole("button", { name: "What does it cost?" })).toHaveAttribute("aria-expanded", "false");
    } finally {
      window.location.hash = "";
    }
  });

  it("draws no region without a title", () => {
    render(<Questions items={items} />);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("passes axe, closed and open", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <main>
        <Questions items={items} title="Questions" />
      </main>,
    );
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: "Are there limits?" }));
    await expectNoAxeViolations(container);
  });

  it("breaks long words", () => {
    expect(CSS).toMatch(/\.dc-questions-description\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-questions\s*\{[^}]*min-inline-size:\s*0/);
  });
});

describe("questionsData", () => {
  it("is schema.org FAQPage data with each question and its answer in plain text", () => {
    expect(questionsData(items)).toEqual({
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What does it do?",
          acceptedAnswer: { "@type": "Answer", text: "It counts events.\n\nIt draws charts." },
        },
        { "@type": "Question", name: "Are there limits?", acceptedAnswer: { "@type": "Answer", text: "20 a project 5 members" } },
        { "@type": "Question", name: "What does it cost?", acceptedAnswer: { "@type": "Answer", text: "Nothing yet." } },
      ],
    });
  });

  it("keeps inline text together in one paragraph", () => {
    const { mainEntity } = questionsData([
      { id: "a", question: "Q?", answer: <>See <a href="/x">the guide</a> for more.</> },
    ]);
    expect(mainEntity[0]!.acceptedAnswer.text).toBe("See the guide for more.");
  });

  it("serialises to JSON a page can embed", () => {
    expect(() => JSON.parse(JSON.stringify(questionsData(items)))).not.toThrow();
  });
});
