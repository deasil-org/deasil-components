import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { Button } from "../button/index.ts";
import { Checkbox, Radio, RadioGroup, Switch } from "../check/index.ts";
import { TextField } from "../text-field/index.ts";
import { Form } from "./form.tsx";
import { FormMessage } from "./form-message.tsx";
import { useErrorSummary, type FormFieldError } from "./use-error-summary.ts";

const patient = { timeout: 5000 };

function Example() {
  const form = useRef<HTMLFormElement>(null);
  const { errors } = useErrorSummary(form);
  return (
    <Form ref={form} onSubmit={(event) => event.preventDefault()}>
      {errors.length > 0 ? <FormMessage tone="danger" title="Fix these" errors={errors} /> : null}
      <TextField label="Name" name="name" isRequired />
      <Checkbox name="terms" isRequired>
        I accept
      </Checkbox>
      <RadioGroup label="Plan" name="plan" isRequired>
        <Radio value="free">Free</Radio>
        <Radio value="team">Team</Radio>
      </RadioGroup>
      <Button type="submit">Send</Button>
    </Form>
  );
}

const alert = () => screen.findByRole("alert", undefined, patient);

describe("useErrorSummary", () => {
  it("lists nothing until a submit fails", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByLabelText("Name"));
    await user.tab();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("lists each error after a failed submit, and every link moves focus to its field", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Send" }));
    const links = await within(await alert()).findAllByRole("link");
    expect(links).toHaveLength(3);
    await user.click(links[0]!);
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await user.click(links[1]!);
    expect(screen.getByRole("checkbox", { name: "I accept" })).toHaveFocus();
    await user.click(links[2]!);
    expect(within(screen.getByRole("radiogroup")).getAllByRole("radio")).toContain(document.activeElement);
  });

  it("drops a link as soon as its field is fixed, and the summary when all are", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await within(await alert()).findAllByRole("link")).toHaveLength(3);
    await user.click(screen.getByLabelText("Name"));
    await user.keyboard("Avery");
    await user.tab();
    await waitFor(() => expect(within(screen.getByRole("alert")).getAllByRole("link")).toHaveLength(2), patient);
    await user.click(screen.getByRole("checkbox", { name: "I accept" }));
    await user.click(screen.getByRole("radio", { name: "Team" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull(), patient);
  });

  it("starts again after a submit that goes through", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Send" }));
    await alert();
    await user.click(screen.getByLabelText("Name"));
    await user.keyboard("Avery");
    await user.click(screen.getByRole("checkbox", { name: "I accept" }));
    await user.click(screen.getByRole("radio", { name: "Team" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull(), patient);
  });
});

// A submit that passes the browser's checks and comes back from the server with errors.
function ServerExample() {
  const form = useRef<HTMLFormElement>(null);
  const { errors } = useErrorSummary(form);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  return (
    <Form
      ref={form}
      validationErrors={validationErrors}
      onSubmit={(event) => {
        event.preventDefault();
        // The answer arrives after the submit has finished.
        setTimeout(() => setValidationErrors({ name: "That name is taken", email: "Not an address we can reach" }), 20);
      }}
    >
      {errors.length > 0 ? <FormMessage tone="danger" title="Fix these" errors={errors} /> : null}
      <TextField label="Name" name="name" />
      <TextField label="Email" name="email" />
      <Button type="submit">Send</Button>
    </Form>
  );
}

describe("useErrorSummary and the server's errors", () => {
  it("lists validationErrors that arrive after a submit, and follows them as they are fixed", async () => {
    const user = userEvent.setup();
    render(<ServerExample />);
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Send" }));
    const links = await within(await alert()).findAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(["That name is taken", "Not an address we can reach"]);
    await user.click(links[0]!);
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await user.keyboard("x");
    await user.tab();
    await waitFor(() => expect(within(screen.getByRole("alert")).getAllByRole("link")).toHaveLength(1), patient);
  });

  it("names its entries FormFieldError", () => {
    const entry: FormFieldError = { fieldId: "a", message: "b" };
    expect(entry.fieldId).toBe("a");
  });
});

describe("ids on checkable inputs", () => {
  it("keeps the id the caller gives, and makes one otherwise", () => {
    render(
      <div>
        <Checkbox id="mine">A</Checkbox>
        <Checkbox>B</Checkbox>
        <Switch id="sw">C</Switch>
        <Switch>D</Switch>
        <RadioGroup label="G">
          <Radio id="r1" value="a">
            E
          </Radio>
          <Radio value="b">F</Radio>
        </RadioGroup>
      </div>,
    );
    expect(screen.getByRole("checkbox", { name: "A" })).toHaveAttribute("id", "mine");
    expect(screen.getByRole("checkbox", { name: "B" }).id).not.toBe("");
    expect(screen.getByRole("switch", { name: "C" })).toHaveAttribute("id", "sw");
    expect(screen.getByRole("switch", { name: "D" }).id).not.toBe("");
    expect(screen.getByRole("radio", { name: "E" })).toHaveAttribute("id", "r1");
    expect(screen.getByRole("radio", { name: "F" }).id).not.toBe("");
  });

  it("renders the error under a stable data attribute", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(container.querySelectorAll("[data-dc-field-error]")).toHaveLength(3), patient);
  });
});
