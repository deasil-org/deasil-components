import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Checkbox } from "./checkbox.tsx";
import { CheckboxGroup } from "./checkbox-group.tsx";
import { Radio, RadioGroup } from "./radio.tsx";
import { Switch } from "./switch.tsx";

const CSS = readFileSync(join(import.meta.dirname, "check.css"), "utf8");

describe("Checkbox", () => {
  it("posts its value with a form when ticked", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form aria-label="Sign up">
        <Checkbox name="news" value="yes">
          News
        </Checkbox>
      </form>,
    );
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("news")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "News" }));
    expect(new FormData(form).get("news")).toBe("yes");
  });

  it("toggles from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Checkbox>Bots</Checkbox>);
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("is named by its label and described by its description", () => {
    render(<Checkbox description="Such as region.">Location</Checkbox>);
    const box = screen.getByRole("checkbox", { name: "Location" });
    expect(box).toHaveAccessibleDescription("Such as region.");
  });

  it("draws a check when selected and a minus when indeterminate", () => {
    const { container, rerender } = render(<Checkbox isSelected>A</Checkbox>);
    expect(container.querySelector(".dc-checkbox-box svg.lucide-check")).not.toBeNull();
    rerender(<Checkbox isIndeterminate>A</Checkbox>);
    expect(container.querySelector(".dc-checkbox-box svg.lucide-minus")).not.toBeNull();
    expect(screen.getByRole("checkbox")).toHaveProperty("indeterminate", true);
    expect(container.querySelector(".dc-checkbox-box svg.lucide-check")).toBeNull();
  });

  it("draws nothing in the box when unchecked", () => {
    const { container } = render(<Checkbox>A</Checkbox>);
    expect(container.querySelector(".dc-checkbox-box svg")).toBeNull();
  });

  it("is required", () => {
    render(<Checkbox isRequired>Terms</Checkbox>);
    expect(screen.getByRole("checkbox")).toBeRequired();
  });

  it("shows the error, linked by aria-describedby, only while invalid", () => {
    const { rerender } = render(
      <Checkbox description="Help" errorMessage="Accept to continue">
        Terms
      </Checkbox>,
    );
    expect(screen.queryByText("Accept to continue")).toBeNull();
    rerender(
      <Checkbox isInvalid description="Help" errorMessage="Accept to continue">
        Terms
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox", { name: "Terms" });
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription("Help Accept to continue");
  });


  it("shows the error for native required validation after a submit, and links it", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="f" onSubmit={(e) => e.preventDefault()}>
        <Checkbox isRequired validationBehavior="native" errorMessage="Accept to continue">
          Terms
        </Checkbox>
        <button type="submit">Send</button>
      </form>,
    );
    expect(screen.queryByText("Accept to continue")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Send" }));
    const box = screen.getByRole("checkbox", { name: "Terms" });
    expect(screen.getByText("Accept to continue")).toBeInTheDocument();
    expect(box).toHaveAccessibleDescription("Accept to continue");
  });

  it("falls back to the validation message when no errorMessage is given", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="f" onSubmit={(e) => e.preventDefault()}>
        <Checkbox isRequired validationBehavior="native">
          Terms
        </Checkbox>
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("checkbox", { name: "Terms" }).getAttribute("aria-describedby")).toBeTruthy();
    expect(document.querySelector(".dc-check-error")?.textContent).not.toBe("");
  });

  it("shows the message a validate function returns", () => {
    render(
      <Checkbox isSelected validationBehavior="aria" validate={(on) => (on ? "Not that one" : null)}>
        Terms
      </Checkbox>,
    );
    expect(screen.getByText("Not that one")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Terms" })).toHaveAccessibleDescription("Not that one");
  });

  it("gives a function errorMessage the validation result", () => {
    render(
      <Checkbox
        isSelected
        validationBehavior="aria"
        validate={() => "bad"}
        errorMessage={({ validationErrors, isInvalid }) => `${isInvalid}: ${validationErrors.join()}`}
      >
        Terms
      </Checkbox>,
    );
    expect(screen.getByText("true: bad")).toBeInTheDocument();
  });

  it("is not focusable when disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox isDisabled>A</Checkbox>);
    await user.tab();
    expect(screen.getByRole("checkbox")).not.toHaveFocus();
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("is focusable but cannot change when read-only", async () => {
    const user = userEvent.setup();
    render(
      <Checkbox isReadOnly defaultSelected>
        A
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox");
    await user.tab();
    expect(box).toHaveFocus();
    expect(box).toHaveAttribute("aria-readonly", "true");
    await user.keyboard(" ");
    await user.click(box);
    expect(box).toBeChecked();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <>
        <Checkbox defaultSelected description="Help">
          A
        </Checkbox>
        <Checkbox isIndeterminate>B</Checkbox>
        <Checkbox isInvalid errorMessage="Wrong">
          C
        </Checkbox>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("CheckboxGroup", () => {
  const build = (props: Record<string, unknown> = {}) => (
    <CheckboxGroup label="Notify me" {...props}>
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="sms">Text</Checkbox>
    </CheckboxGroup>
  );

  it("labels the group and describes it", () => {
    render(build({ description: "Pick any" }));
    expect(screen.getByRole("group", { name: "Notify me" })).toHaveAccessibleDescription("Pick any");
  });

  it("collects the chosen values", async () => {
    const user = userEvent.setup();
    let value: string[] = [];
    render(build({ onChange: (v: string[]) => (value = v) }));
    await user.click(screen.getByRole("checkbox", { name: "Text" }));
    expect(value).toEqual(["sms"]);
  });

  it("writes the necessity word in the active language", () => {
    render(<I18nProvider locale="fr-FR">{build({ necessity: "optional" })}</I18nProvider>);
    expect(screen.getByText("Facultatif")).toBeInTheDocument();
  });

  it("shows the error, linked, when invalid", () => {
    render(build({ isInvalid: true, errorMessage: "Choose one" }));
    expect(screen.getByRole("group", { name: "Notify me" })).toHaveAccessibleDescription("Choose one");
  });

  it("is required, and disabled boxes are not focusable", async () => {
    const user = userEvent.setup();
    render(build({ isRequired: true, isDisabled: true }));
    for (const box of screen.getAllByRole("checkbox")) expect(box).toBeRequired();
    await user.tab();
    expect(screen.getByRole("checkbox", { name: "Email" })).not.toHaveFocus();
  });

  it("is focusable but cannot change when read-only", async () => {
    const user = userEvent.setup();
    render(build({ isReadOnly: true, defaultValue: ["email"] }));
    await user.tab();
    expect(screen.getByRole("checkbox", { name: "Email" })).toHaveFocus();
    await user.click(screen.getByRole("checkbox", { name: "Text" }));
    expect(screen.getByRole("checkbox", { name: "Text" })).not.toBeChecked();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      build({ description: "Pick any", isInvalid: true, errorMessage: "Choose" }),
    );
    await expectNoAxeViolations(container);
  });
});

describe("RadioGroup", () => {
  const build = (props: Record<string, unknown> = {}) => (
    <RadioGroup label="Plan" name="plan" {...props}>
      <Radio value="free" description="No cost">
        Free
      </Radio>
      <Radio value="pro">Pro</Radio>
    </RadioGroup>
  );

  it("moves the choice with the arrow keys and posts it", async () => {
    const user = userEvent.setup();
    const { container } = render(<form aria-label="f">{build({ defaultValue: "free" })}</form>);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked();
    expect(new FormData(container.querySelector("form")!).get("plan")).toBe("pro");
  });

  it("labels the group, describes it and describes each radio", () => {
    render(build({ description: "Billing" }));
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toHaveAccessibleDescription("Billing");
    expect(screen.getByRole("radio", { name: "Free" })).toHaveAccessibleDescription(/No cost/);
  });

  it("keeps an aria-describedby passed to a radio, beside its own description", () => {
    render(
      <>
        <p id="note">Billed yearly</p>
        <RadioGroup label="Plan" name="plan">
          <Radio value="free" description="No cost" aria-describedby="note">
            Free
          </Radio>
        </RadioGroup>
      </>,
    );
    expect(screen.getByRole("radio", { name: "Free" })).toHaveAccessibleDescription("Billed yearly No cost");
  });

  it("draws a dot element on every radio", () => {
    const { container } = render(build());
    expect(container.querySelectorAll(".dc-radio-dot")).toHaveLength(2);
  });

  it("writes the necessity word in the active language", () => {
    render(<I18nProvider locale="de-DE">{build({ necessity: "required" })}</I18nProvider>);
    expect(screen.getByText("Erforderlich")).toBeInTheDocument();
  });

  it("shows the error, linked, when invalid", () => {
    render(build({ isInvalid: true, errorMessage: "Pick a plan" }));
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription("Pick a plan");
  });

  it("is required", () => {
    render(build({ isRequired: true }));
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-required", "true");
  });

  it("is not focusable when disabled", async () => {
    const user = userEvent.setup();
    render(build({ isDisabled: true }));
    await user.tab();
    expect(screen.getByRole("radio", { name: "Free" })).not.toHaveFocus();
  });

  it("is focusable but cannot change when read-only", async () => {
    const user = userEvent.setup();
    render(build({ isReadOnly: true, defaultValue: "free" }));
    await user.tab();
    expect(screen.getByRole("radio", { name: "Free" })).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: "Pro" }));
    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      build({ defaultValue: "free", description: "x", isInvalid: true, errorMessage: "y" }),
    );
    await expectNoAxeViolations(container);
  });
});

describe("Switch", () => {
  it("is a switch that toggles from the keyboard and posts with a form", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form aria-label="f">
        <Switch name="alerts" value="on">
          Alerts
        </Switch>
      </form>,
    );
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("switch", { name: "Alerts" })).toBeChecked();
    expect(new FormData(container.querySelector("form")!).get("alerts")).toBe("on");
  });

  it("is described by its description", () => {
    render(<Switch description="Email me">Alerts</Switch>);
    expect(screen.getByRole("switch")).toHaveAccessibleDescription("Email me");
  });

  // A product may describe a switch with text of its own, such as a note
  // elsewhere on the page; that and the description both reach it.
  it("keeps an aria-describedby passed to it, beside its own description", () => {
    render(
      <>
        <p id="note">Sent on Mondays</p>
        <Switch description="Email me" aria-describedby="note">
          Alerts
        </Switch>
      </>,
    );
    expect(screen.getByRole("switch")).toHaveAccessibleDescription("Sent on Mondays Email me");
  });

  it("is described by an aria-describedby passed to it when it has no description", () => {
    render(
      <>
        <p id="note">Sent on Mondays</p>
        <Switch aria-describedby="note">Alerts</Switch>
      </>,
    );
    expect(screen.getByRole("switch")).toHaveAccessibleDescription("Sent on Mondays");
  });

  it("is not focusable when disabled", async () => {
    const user = userEvent.setup();
    render(<Switch isDisabled>Alerts</Switch>);
    await user.tab();
    expect(screen.getByRole("switch")).not.toHaveFocus();
  });

  it("is focusable but cannot change when read-only", async () => {
    const user = userEvent.setup();
    render(
      <Switch isReadOnly defaultSelected>
        Alerts
      </Switch>,
    );
    const control = screen.getByRole("switch");
    await user.tab();
    expect(control).toHaveFocus();
    await user.click(control);
    expect(control).toBeChecked();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Switch defaultSelected description="Help">
        Alerts
      </Switch>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("check.css", () => {
  it("lays out in the components layer and uses no literal colours", () => {
    expect(CSS.includes("\n@layer dc.components")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });

  it("draws the unchecked box, ring and track in border-strong", () => {
    expect(CSS).toMatch(/\.dc-checkbox-box,\s*\.dc-radio-dot\s*\{[^}]*border-strong/);
    expect(CSS).toMatch(/\.dc-switch-track\s*\{[^}]*border-strong/);
  });

  it("makes the whole label row the touch target on coarse pointers", () => {
    const coarse = CSS.match(/@media \(pointer: coarse\)\s*\{([\s\S]*?)\n  \}\n/)?.[1] ?? "";
    expect(coarse).toContain(".dc-checkbox");
    expect(coarse).toContain(".dc-radio");
    expect(coarse).toContain(".dc-switch");
    expect(coarse).toContain("min-block-size: var(--dc-touch-target)");
  });
});
