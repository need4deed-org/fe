"use client";
import { Lang } from "need4deed-sdk";
import { MouseEvent, RefObject, useState } from "react";
import { useTranslation } from "react-i18next";

import useOutsideClick from "../../hooks/useOutsideClick";
import { Selected } from "./types";

interface Props {
  name: string;
  value?: Selected[];
  onChange: (value: Selected[]) => void;
  showFirst?: number;
  refParent?: RefObject<HTMLElement>;
  hiddenChips?: string[];
  isOneOption?: boolean;
}

export default function MultipleCheckBoxInputsWithMore({
  name,
  value = [],
  onChange,
  showFirst = 8,
  refParent,
  hiddenChips = [],
  isOneOption = false,
}: Props) {
  const { t, i18n } = useTranslation();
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
      const firstHiddenInput = document.getElementById(`${name}${showFirst - 1}`);
      firstHiddenInput?.focus();
    }
  }
  return (
    <>
      {value.map((item, idx) => (
        <div
          key={`${item.id}`}
          data-main-item={numItems === 0 || idx < numItems || item.selected}
          data-chip-hidden={hiddenChips.some((chip) => chip === item.id)}
        >
          <input
            tabIndex={0}
            id={`${name}${idx}`}
            type={isOneOption ? "radio" : "checkbox"}
            checked={item.selected}
            onChange={(e) => {
              const isChecked = e.target.checked;
              onChange(
                value.map((option, i) =>
                  isOneOption && isChecked
                    ? { ...option, selected: i === idx }
                    : i === idx
                      ? { ...option, selected: isChecked }
                      : option,
                ),
              );
            }}
          />
          <label htmlFor={`${name}${idx}`}>{item.title[i18n.language as Lang]}</label>
        </div>
      ))}
      {value.length > showFirst && (numItems || !refParent) ? (
        <button type="button" tabIndex={0} onClick={handleClick}>
          {numItems ? t("form.button.more") : t("form.button.less")}
        </button>
      ) : null}
    </>
  );
}
