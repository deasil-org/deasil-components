import type { Decorator, Preview } from "@storybook/react";
import type { ReactNode } from "react";
import { I18nProvider } from "react-aria-components";
import "../styles/base.css";
import "./preview.css";
import { applyTheme, THEME_NAMES, THEME_TITLES, type ThemeName } from "./themes.ts";

const LANGUAGES = [
  ["en", "English"],
  ["fr", "Français"],
  ["es", "Español"],
  ["pt", "Português"],
  ["de", "Deutsch"],
] as const;

const withTheme: Decorator = (Story, context) => {
  const name = context.globals.theme as ThemeName | undefined;
  applyTheme(name && THEME_NAMES.includes(name) ? name : "analyticstrend");
  return <Story />;
};

/** The light and dark panes of side-by-side mode; the stories test renders them too. */
export function SideBySide({ children }: { children: ReactNode }) {
  return (
    <div className="sb-side-by-side">
      {(["light", "dark"] as const).map((each) => (
        <div key={each} className="sb-mode-pane" data-theme={each}>
          <p className="sb-mode-name">{each}</p>
          {children}
        </div>
      ))}
    </div>
  );
}

// Light and dark set data-theme on the document, as a product's mode switch
// does. Side by side draws the story twice, each pane carrying its own
// data-theme. Overlays open in a layer on the document, so open those in the
// light or dark view to see them in a mode.
const withMode: Decorator = (Story, context) => {
  const mode = context.globals.mode as string | undefined;
  if (typeof document !== "undefined") {
    if (mode === "dark" || mode === "light") document.documentElement.dataset.theme = mode;
    else if (mode === "side-by-side") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
  }
  if (mode !== "side-by-side") return <Story />;
  return <SideBySide><Story /></SideBySide>;
};

// The document's language follows the chosen one, as a product's page does.
const withLocale: Decorator = (Story, context) => {
  const locale = (context.globals.locale as string | undefined) ?? "en";
  if (typeof document !== "undefined") document.documentElement.lang = locale;
  return (
    <I18nProvider locale={locale}>
      <Story />
    </I18nProvider>
  );
};

export const decorators = [withTheme, withMode, withLocale];

export const globalTypes: Preview["globalTypes"] = {
  theme: {
    description: "Theme",
    toolbar: {
      title: "Theme",
      icon: "paintbrush",
      items: THEME_NAMES.map((value) => ({ value, title: THEME_TITLES[value] })),
      dynamicTitle: true,
    },
  },
  mode: {
    description: "Mode",
    toolbar: {
      title: "Mode",
      icon: "mirror",
      items: [
        { value: "light", title: "Light" },
        { value: "dark", title: "Dark" },
        { value: "side-by-side", title: "Side by side" },
      ],
      dynamicTitle: true,
    },
  },
  locale: {
    description: "Language",
    toolbar: {
      title: "Language",
      icon: "globe",
      items: LANGUAGES.map(([value, title]) => ({ value, title })),
      dynamicTitle: true,
    },
  },
};

export const initialGlobals = { theme: "analyticstrend", mode: "light", locale: "en" };

export const parameters: Preview["parameters"] = {
  layout: "padded",
  a11y: { test: "error" },
  viewport: {
    options: {
      "phone-320": { name: "Phone 320", styles: { width: "320px", height: "640px" } },
      "phone-390": { name: "Phone 390", styles: { width: "390px", height: "844px" } },
      tablet: { name: "Tablet", styles: { width: "768px", height: "1024px" } },
      desktop: { name: "Desktop", styles: { width: "1280px", height: "800px" } },
    },
  },
};

const preview: Preview = { decorators, globalTypes, initialGlobals, parameters };
export default preview;
