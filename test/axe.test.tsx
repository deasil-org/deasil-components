import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axeViolations } from "./axe.ts";

// The helper must fail on the structure it was extended to catch.
describe("expectNoAxeViolations", () => {
  it("fails on two banners", async () => {
    const { container } = render(
      <div>
        <header>One</header>
        <header>Two</header>
      </div>,
    );
    expect((await axeViolations(container)).join(" ")).toMatch(/landmark-no-duplicate-banner/);
  });

  it("fails on two unnamed navigations", async () => {
    const { container } = render(
      <div>
        <nav>
          <a href="/a">A</a>
        </nav>
        <nav>
          <a href="/b">B</a>
        </nav>
      </div>,
    );
    expect((await axeViolations(container)).join(" ")).toMatch(/landmark-unique/);
  });

  it("fails on a skipped heading level", async () => {
    const { container } = render(
      <div>
        <h2>Title</h2>
        <h4>Skipped</h4>
      </div>,
    );
    expect((await axeViolations(container)).join(" ")).toMatch(/heading-order/);
  });

  it("passes on sound structure", async () => {
    const { container } = render(
      <div>
        <h2>Title</h2>
        <h3>Part</h3>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
