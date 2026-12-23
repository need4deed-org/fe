"use client";
import { MouseEvent, RefObject, useState } from "react";
import { useTranslation } from "react-i18next";
import useOutsideClick from "../../hooks/useOutsideClick";
import styles from "./index.module.css";

interface Props<T> {
  name: string;
  items: T[];
  value: T | undefined;
  onChange: (value: T) => void;
  copyPath?: string;
  showFirst?: number;
  refParent?: RefObject<HTMLElement>;
}

export default function MultipleRadioInputsWithMore<T>({
  name,
  items,
  value,
  onChange,
  copyPath = "",
  showFirst = 5,
  refParent,
}: Props<T>) {
  const { t } = useTranslation();
  const [numItems, setNumItems] = useState(showFirst);
  useOutsideClick({
    ref: refParent,
    handler: () => {
      setNumItems(showFirst);
    },
  });

  function handleClick(e: MouseEvent) {
    setNumItems((prev) => (prev ? 0 : showFirst));

    if (e.screenX === 0 && e.screenY === 0) {
      const firstHiddenInput = document.getElementById(`${items[showFirst - 1]}`);
      firstHiddenInput?.focus();
    }
  }

  return (
    <>
      {items.map((item) => {
        const id = `${name}${item}`;
        return (
          <div key={id} className={styles["form-radio-chips"]}>
            <input id={id} name={name} type="radio" checked={value === item} onChange={() => onChange(item)} />
            <label htmlFor={id}>{t(`${copyPath}${item}`)}</label>
          </div>
        );
      })}
      {items.length > showFirst && (numItems || !refParent) ? (
        <button type="button" tabIndex={0} onClick={handleClick}>
          {numItems ? t("form.button.more") : t("form.button.less")}
        </button>
      ) : null}
    </>
  );
}
