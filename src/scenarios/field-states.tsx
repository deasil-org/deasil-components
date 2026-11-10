import { CalendarDate } from "@internationalized/date";
import { Checkbox, CheckboxGroup, Radio, RadioGroup, Switch } from "../check/index.ts";
import { DateRangePicker } from "../date-range-picker/index.ts";
import { ComboBox, Select } from "../select/index.ts";
import { NumberField, SearchField, TextField } from "../text-field/index.ts";

const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
];

const PERIOD = { start: new CalendarDate(2026, 3, 10), end: new CalendarDate(2026, 3, 14) };
const FIX = "Change this to something that fits.";

type Mode = "disabled" | "read-only" | "invalid";

const MODES: { mode: Mode; title: string }[] = [
  { mode: "disabled", title: "Disabled" },
  { mode: "read-only", title: "Read-only" },
  { mode: "invalid", title: "Invalid" },
];

/** Every field type in one state, with the same values in each column. */
function StateColumn({ mode, title }: { mode: Mode; title: string }) {
  const state =
    mode === "disabled" ? { isDisabled: true } : mode === "read-only" ? { isReadOnly: true } : { isInvalid: true };
  const error = mode === "invalid" ? FIX : undefined;
  return (
    <section style={{ display: "grid", gap: "var(--dc-space-5)", alignContent: "start" }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
      <TextField label="Name" defaultValue="Avery Stone" errorMessage={error} {...state} />
      <TextField label="Notes" multiline defaultValue="Two lines of sample text." errorMessage={error} {...state} />
      <SearchField label="Search" defaultValue="reports" errorMessage={error} {...state} />
      <NumberField label="Seats" defaultValue={4} errorMessage={error} {...state} />
      {mode === "read-only" ? (
        <Select
          label="Country"
          items={COUNTRIES}
          defaultSelectedKey="ca"
          isDisabled
          description="A select has no read-only state, so it is shown disabled."
        />
      ) : (
        <Select label="Country" items={COUNTRIES} defaultSelectedKey="ca" errorMessage={error} {...state} />
      )}
      <ComboBox label="City" items={COUNTRIES} defaultInputValue="Canada" errorMessage={error} {...state} />
      <DateRangePicker label="Period" defaultValue={PERIOD} errorMessage={error} {...state} />
      <Checkbox defaultSelected errorMessage={error} {...state}>
        Remember me
      </Checkbox>
      <CheckboxGroup label="Topics" defaultValue={["product"]} errorMessage={error} {...state}>
        <Checkbox value="product">Product news</Checkbox>
        <Checkbox value="tips">Tips</Checkbox>
      </CheckboxGroup>
      <RadioGroup label="Plan" defaultValue="free" errorMessage={error} {...state}>
        <Radio value="free">Free</Radio>
        <Radio value="team">Team</Radio>
      </RadioGroup>
      <Switch defaultSelected isDisabled={mode === "disabled"} isReadOnly={mode === "read-only"}>
        Weekly summary
      </Switch>
    </section>
  );
}

/** Every field type disabled, read-only and invalid, side by side, for review. */
export function FieldStates() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(16rem, 100%), 1fr))",
        gap: "var(--dc-space-6)",
      }}
    >
      {MODES.map((each) => (
        <StateColumn key={each.mode} {...each} />
      ))}
    </div>
  );
}
