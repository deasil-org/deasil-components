import { useId, useState, type ReactNode } from "react";
import { Tab, TabList, TabPanel, Tabs } from "../tabs/index.ts";
import { CopyButton } from "./copy-button.tsx";
import "./code-panel.css";

export interface CodeTab {
  id: string;
  label: string;
  /** Shown in the head beside the copy button, such as `terminal` or `json`. */
  language?: string;
  code: string;
  /** A note under the panel about this block. */
  caption?: ReactNode;
  /** The copy button's idle label, "Copy" in the active language unless given. */
  copyLabel?: string;
}

export interface CodePanelProps {
  tabs: CodeTab[];
  /** Names the panel, and each block as "label: tab name". */
  label: string;
  /** Called with the block's id once its code is on the clipboard. */
  onCopied?: (id: string) => void;
  /**
   * Keeps every tab's code in the page, hidden and inert but for the chosen
   * tab's, so the page holds all of it without script and a search of its
   * source finds it. Only the chosen tab's code is drawn otherwise.
   */
  keepAllTabs?: boolean;
}

/**
 * Code to copy, on the code surface, which is dark in every theme the way a
 * terminal is. One block shows its name in the head; several are tabs. The
 * head carries the shown block's language and a copy button for it. Each block
 * is a named region that takes focus, so a keyboard can scroll it sideways.
 * The code is shown as written, without highlighting.
 */
export function CodePanel({ tabs, label, onCopied, keepAllTabs = false }: CodePanelProps) {
  const captionId = useId();
  const [selected, setSelected] = useState(tabs[0]?.id ?? "");
  const current = tabs.find((tab) => tab.id === selected) ?? tabs[0];
  if (!current) return null;

  const block = (tab: CodeTab) => (
    <pre
      tabIndex={0}
      role="region"
      aria-label={`${label}: ${tab.label}`}
      aria-describedby={tab.caption ? captionId : undefined}
      className="dc-code-pre"
    >
      <code>{tab.code}</code>
    </pre>
  );
  const tools = (
    <div className="dc-code-tools">
      {current.language ? <span className="dc-code-language">{current.language}</span> : null}
      <CopyButton
        key={current.id}
        value={current.code}
        label={current.copyLabel}
        onCopied={() => onCopied?.(current.id)}
      />
    </div>
  );
  const caption = current.caption ? (
    <div id={captionId} className="dc-code-caption">
      {current.caption}
    </div>
  ) : null;

  if (tabs.length === 1) {
    return (
      <div className="dc-code-panel">
        <div className="dc-code-surface">
          <div className="dc-code-head">
            <span className="dc-code-title">{current.label}</span>
            {tools}
          </div>
          {block(current)}
        </div>
        {caption}
      </div>
    );
  }

  return (
    <Tabs
      className="dc-code-panel"
      selectedKey={current.id}
      onSelectionChange={(key) => setSelected(String(key))}
    >
      <div className="dc-code-surface">
        <div className="dc-code-head">
          <TabList aria-label={label} className="dc-code-tab-list">
            {tabs.map((tab) => (
              <Tab key={tab.id} id={tab.id}>
                {tab.label}
              </Tab>
            ))}
          </TabList>
          {tools}
        </div>
        {tabs.map((tab) => (
          <TabPanel key={tab.id} id={tab.id} shouldForceMount={keepAllTabs}>
            {block(tab)}
          </TabPanel>
        ))}
      </div>
      {caption}
    </Tabs>
  );
}
