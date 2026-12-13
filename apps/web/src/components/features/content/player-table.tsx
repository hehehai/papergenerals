/** The same columns label each row on narrow screens and the table header on desktop. */
import type { ReactNode } from "react";
import { Rich } from "./rich-text";
import { H4, PROSE_SM } from "./typography";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

type Column<K> = {
  key: K;
  width?: string;
  className?: string;
  format?: "strong" | "rich";
  header?: "year" | "name";
};

export function PlayerTable<Id extends string, K extends string>({
  words,
  ids,
  columns,
  rowClassName,
}: {
  words: {
    columns: Record<K, ReactNode & { value: string }>;
    rows: Record<Id, Record<K, { value: string }>>;
  };
  ids: readonly Id[];
  columns: readonly Column<K>[];
  rowClassName: string;
}) {
  return (
    <div className="content-wide mt-6">
      <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
        <thead className="max-sm:sr-only">
          <tr className={H4}>
            {columns.map(({ key, width }) => (
              <th
                key={key}
                className={`${width ? `${width} ` : ""}border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left`}
                scope="col"
              >
                {words.columns[key]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {ids.map((id) => (
            <tr className={rowClassName} key={id}>
              {columns.map(({ key, header, format, className }) => {
                const value = words.rows[id][key].value;
                const label = words.columns[key].value;
                if (header === "year")
                  return (
                    <th
                      key={key}
                      className="px-3 py-3 text-left font-cute text-[1.15rem] text-crayon-red max-sm:block max-sm:px-0 max-sm:py-0.5 md:text-[1.25rem]"
                      scope="row"
                    >
                      {value}
                    </th>
                  );
                if (header === "name")
                  return (
                    <th
                      key={key}
                      className={`${CELL} text-left font-bold`}
                      data-label={label}
                      scope="row"
                    >
                      {value}
                    </th>
                  );
                return (
                  <td
                    key={key}
                    className={className ? `${CELL} ${className}` : CELL}
                    data-label={label}
                  >
                    {format === "strong" ? (
                      <strong>{value}</strong>
                    ) : format === "rich" ? (
                      <Rich text={value} />
                    ) : (
                      value
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
