import { useState } from "react";
import { Button } from "../button/index.ts";
import { Switch } from "../check/index.ts";
import { Form } from "../form/index.ts";
import { useStrings } from "../i18n/index.ts";
import { Select } from "../select/index.ts";
import { SearchField } from "../text-field/index.ts";
import { column } from "./support.tsx";

interface Page {
  title: string;
  status: "published" | "draft";
  comments: number;
}

const PAGES: Page[] = [
  { title: "Getting started", status: "published", comments: 4 },
  { title: "Pricing", status: "published", comments: 0 },
  { title: "Roadmap", status: "draft", comments: 2 },
  { title: "Release notes", status: "published", comments: 0 },
  { title: "Style guide", status: "draft", comments: 0 },
];

const STATUSES = [
  { id: "all", label: "All statuses" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
];

/**
 * Filters that apply as they change. There is no submit button, and Enter in
 * the search box does not reload the page. The number of matches is announced
 * politely.
 */
export function LiveFilters() {
  const t = useStrings();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [commented, setCommented] = useState(false);
  const shown = PAGES.filter(
    (page) =>
      page.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (status === "all" || page.status === status) &&
      (!commented || page.comments > 0),
  );
  const active = query !== "" || status !== "all" || commented;
  return (
    <div style={column}>
      <Form role="search" aria-label="Filter pages" onSubmit={(event) => event.preventDefault()} style={column}>
        <SearchField label="Search pages" name="query" value={query} onChange={setQuery} />
        <Select
          label="Status"
          name="status"
          items={STATUSES}
          selectedKey={status}
          onSelectionChange={(key) => setStatus(String(key))}
        />
        <Switch name="commented" isSelected={commented} onChange={setCommented}>
          Only pages with comments
        </Switch>
        {active ? (
          <div>
            <Button
              variant="outlined"
              tone="neutral"
              onPress={() => {
                setQuery("");
                setStatus("all");
                setCommented(false);
              }}
            >
              {t("clearFilters")}
            </Button>
          </div>
        ) : null}
      </Form>
      <p role="status" style={{ margin: 0 }}>
        {shown.length === 1 ? "1 page" : `${shown.length} pages`}
      </p>
      <ul style={{ margin: 0, paddingInlineStart: "var(--dc-space-5)" }}>
        {shown.map((page) => (
          <li key={page.title}>
            {page.title} ({page.status})
          </li>
        ))}
      </ul>
    </div>
  );
}
