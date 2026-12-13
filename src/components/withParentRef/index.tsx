import { Children, cloneElement, PropsWithChildren, ReactElement, useRef } from "react";
import { IncludeClassName } from "../forms/types";

type Props = IncludeClassName & PropsWithChildren;

export default function WithParentRef({ children, className }: Props) {
  const refParent = useRef<HTMLDivElement>(null);
  return (
    <div className={className} ref={refParent}>
      {Children.map(children, (child) => cloneElement(child as ReactElement, { refParent } as Partial<unknown>))}
    </div>
  );
}
