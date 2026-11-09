import { ChevronLeft } from "lucide-react";
import { type KeyboardEvent, type ReactElement, type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  Header,
  Menu as AriaMenu,
  MenuSection as AriaMenuSection,
  type MenuProps as AriaMenuProps,
  MenuTrigger,
  type MenuTriggerProps,
  type PopoverProps,
  useLocale,
} from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import { ResponsiveOverlay } from "../shared/responsive-overlay.tsx";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { MenuItem, MenuSeparator } from "./menu-item.tsx";
import { type SubmenuView, SubmenuViewContext } from "./submenu.tsx";
import "./menu.css";

export interface MenuProps
  extends Omit<AriaMenuProps<object>, "children" | "className" | "items" | "aria-label" | "aria-labelledby">,
    Pick<MenuTriggerProps, "isOpen" | "defaultOpen" | "onOpenChange">,
    Pick<PopoverProps, "placement" | "offset"> {
  /** Names the menu and, on a phone, its sheet. */
  label: string;
  /** The button that opens the menu. */
  trigger: ReactElement;
  /** `MenuItem`, `MenuItems`, `MenuSection`, `MenuSeparator` and `SubmenuTrigger`. */
  children: ReactNode;
  className?: string;
}

/**
 * A button that opens a list of actions or links, beside it or as a bottom
 * sheet on a phone. React Aria supplies the menu pattern: arrow keys,
 * type-ahead, Escape, and focus returned to the trigger. Selection modes
 * apply to the menu's own items; a submenu's items act on their own.
 */
export function Menu({
  label,
  trigger,
  children,
  placement = "bottom start",
  offset,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
  ...menuProps
}: MenuProps) {
  const narrow = useIsNarrow();
  const classes = className ? `dc-menu ${className}` : "dc-menu";
  return (
    <MenuTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      <ResponsiveOverlay label={label} placement={placement} offset={offset}>
        {narrow ? (
          <PhoneMenu label={label} className={classes} menuProps={menuProps}>
            {children}
          </PhoneMenu>
        ) : (
          <AriaMenu {...menuProps} aria-label={label} className={classes}>
            {children}
          </AriaMenu>
        )}
      </ResponsiveOverlay>
    </MenuTrigger>
  );
}

type PhoneMenuProps = {
  label: string;
  className: string;
  menuProps: Omit<AriaMenuProps<object>, "children" | "className" | "items">;
  children: ReactNode;
};

/**
 * The menu inside a phone sheet. A submenu replaces the menu in the sheet
 * and a back item returns to it, so there is never a second popover over the
 * sheet. Escape and the back arrow key go back one level; Escape at the top
 * closes the sheet, as for any menu.
 */
function PhoneMenu({ label, className, menuProps, children }: PhoneMenuProps) {
  const t = useStrings();
  const { direction } = useLocale();
  const [views, setViews] = useState<SubmenuView[]>([]);
  const view = views.at(-1);
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);
  // The item to focus after going back: the one that opened the view just left.
  const returnTo = useRef<string | null>(null);

  // The menu draws its items a moment after it mounts, so wait for the one to focus.
  useEffect(() => {
    const key = returnTo.current;
    const container = root.current;
    if (key === null || !container) return;
    const focusIt = () => {
      for (const item of container.querySelectorAll<HTMLElement>("[data-dc-key]")) {
        if (item.dataset.dcKey === key) {
          item.focus();
          returnTo.current = null;
          return true;
        }
      }
      return false;
    };
    if (focusIt()) return;
    const observer = new MutationObserver(() => {
      if (focusIt()) observer.disconnect();
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [views]);

  const back = () => {
    if (!view) return;
    returnTo.current = String(view.id);
    setViews(views.slice(0, -1));
  };

  const onKeyDownCapture = (event: KeyboardEvent) => {
    const backKey = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (view && (event.key === "Escape" || event.key === backKey)) {
      event.preventDefault();
      event.stopPropagation();
      back();
    }
  };

  return (
    <SubmenuViewContext.Provider value={(next) => setViews([...views, next])}>
      <div ref={root} className="dc-menu-views" onKeyDownCapture={onKeyDownCapture}>
        {view ? (
          <>
            {/* Names the menu; the visible title inside belongs to the section. */}
            <span id={titleId} hidden>
              {view.label}
            </span>
          <AriaMenu
            key={`${views.length}:${view.id}`}
            aria-labelledby={titleId}
            autoFocus="first"
            className={className}
          >
            <MenuItem id="dc-back" label={t("back")} icon={ChevronLeft} shouldCloseOnSelect={false} onAction={back} />
            <MenuSeparator />
            <AriaMenuSection className="dc-option-section">
              <Header className="dc-option-section-title">
                {view.label}
              </Header>
              {view.children}
            </AriaMenuSection>
          </AriaMenu>
          </>
        ) : (
          <AriaMenu
            key="root"
            {...menuProps}
            aria-label={label}
            autoFocus={returnTo.current === null ? "first" : false}
            className={className}
          >
            {children}
          </AriaMenu>
        )}
      </div>
    </SubmenuViewContext.Provider>
  );
}
