import { useStrings } from "../i18n/index.ts";
import { Select, type SelectProps } from "./select.tsx";

/** One language to offer: its code and its name written in that language. */
export interface LocaleChoice {
  /** A BCP 47 tag such as `fr`. Becomes the option's `lang`, so a screen reader says the name correctly. */
  id: string;
  /** The language's own name, such as `Français`. */
  name: string;
}

export interface LanguageSelectProps
  extends Pick<SelectProps, "className" | "isDisabled" | "name" | "description"> {
  locales: LocaleChoice[];
  /** The `id` of the chosen language. */
  value: string;
  onChange: (id: string) => void;
  /** Names the field. Defaults to "Language" in the active language. */
  label?: string;
}

/**
 * A `Select` of languages, each named in its own language and marked with
 * `lang` so a screen reader pronounces it correctly. It lists only what it is
 * given and changes nothing itself: `onChange` says which one was chosen.
 */
export function LanguageSelect({ locales, value, onChange, label, ...props }: LanguageSelectProps) {
  const t = useStrings();
  return (
    <Select
      {...props}
      label={label ?? t("language")}
      items={locales.map(({ id, name }) => ({ id, label: name, lang: id }))}
      selectedKey={value}
      onSelectionChange={(key) => {
        if (key !== null) onChange(String(key));
      }}
      className={props.className ? `dc-language-select ${props.className}` : "dc-language-select"}
    />
  );
}
