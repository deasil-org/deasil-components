import { useId, type ReactNode } from "react";
import { useFormLock } from "../shared/form-pending.ts";
import { Switch as AriaSwitch, type SwitchProps as AriaSwitchProps } from "react-aria-components";
import { joinIds } from "../shared/join-ids.ts";
import { CheckDescription } from "./check-row.tsx";
import "./check.css";

export interface SwitchProps extends Omit<AriaSwitchProps, "children" | "className"> {
  children: ReactNode;
  /** Help text under the label. It describes the switch; it does not name it. */
  description?: ReactNode;
}

/**
 * An on/off setting that takes effect as it is flipped. A native checkbox with
 * the switch role underneath, so it posts with a form like a checkbox. On is
 * shown by the thumb's position as well as the track's colour.
 */
export function Switch({ children, description, ...props }: SwitchProps) {
  const locked = useFormLock();
  const descriptionId = useId();
  const generated = useId();
  return (
    <div className="dc-check">
      <AriaSwitch
        {...props}
        id={props.id ?? generated}
        isReadOnly={props.isReadOnly || locked}
        className="dc-switch"
        aria-describedby={joinIds(props["aria-describedby"], description ? descriptionId : undefined)}
      >
        <span className="dc-switch-track" aria-hidden="true">
          <span className="dc-switch-thumb" />
        </span>
        <span className="dc-check-label">{children}</span>
      </AriaSwitch>
      <CheckDescription id={descriptionId} wide>
        {description}
      </CheckDescription>
    </div>
  );
}
