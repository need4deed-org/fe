import style from "./index.module.css";
import { IncludeClassName } from "./types";

interface Props extends IncludeClassName {
  error?: string;
}

export default function FieldInfo({ error, className }: Props) {
  return <div className={`${style["form-error"]} ${className}`}>{error ? <em>{error}</em> : null}</div>;
}
