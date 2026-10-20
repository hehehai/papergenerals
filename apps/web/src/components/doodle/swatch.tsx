import type { ReactNode } from "react";
import { RoughBox } from "./rough-box";

/** Pencil-hatched colour dot; a rough ink loop marks the chosen one. */
export function Swatch({
  color,
  label,
  selected,
  onClick,
  disabled,
  children,
}: {
  /** CSS colour, or a full CSS background (gradients for 阵营色). */
  color: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  const plain = color.startsWith("#");
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className="dd-focus relative isolate grid size-[30px] shrink-0 place-items-center rounded-full transition-transform hover:-rotate-6 disabled:cursor-not-allowed disabled:opacity-40 sm:size-[34px]"
    >
      <span
        className="grid size-[74%] place-items-center rounded-full border-[1.5px] border-[#3a3446] text-[11px] leading-none whitespace-nowrap text-white"
        style={{
          background: plain
            ? `repeating-linear-gradient(-41deg, ${color} 0 2.2px, ${color}88 2.2px 4.4px)`
            : color,
        }}
      >
        {children}
      </span>
      {selected && (
        <RoughBox front shape="ellipse" stroke="#2b2430" strokeWidth={2} />
      )}
    </button>
  );
}
