import { useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn.js";

export interface DataColumn<T> {
  key: string;
  header: ReactNode;
  /** Plain text for stacked rows. Required there when header is not a string. */
  label?: string;
  cell: (row: T, index: number) => ReactNode;
  align?: "start" | "end";
  /** Marks the cell that names its row. */
  rowHeader?: boolean;
  /** Return a comparable value to make the column sortable. Null sorts last. */
  sort?: (row: T) => number | string | null;
  footer?: ReactNode;
}

export interface TableSort {
  key: string;
  direction: "ascending" | "descending";
}

export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label: string;
  /** Show the label above the table. */
  showLabel?: boolean;
  columns: readonly DataColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T, index: number) => string | number;
  /** Narrow containers either stack each row or scroll beside a fixed first column. */
  layout?: "stack" | "scroll";
  defaultSort?: TableSort;
  locale?: string;
  empty?: ReactNode;
}

function compare(a: number | string | null, b: number | string | null, locale: string) {
  return typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b), locale, { numeric: true });
}

export function DataTable<T>({
  label,
  showLabel = false,
  columns,
  rows,
  getRowKey,
  layout = "stack",
  defaultSort,
  locale = "ro-RO",
  empty,
  className,
  ...props
}: DataTableProps<T>) {
  const [sort, setSort] = useState<TableSort | null>(defaultSort ?? null);
  const read = columns.find((c) => c.key === sort?.key)?.sort;
  const items = rows.map((row, index) => ({ row, index }));
  if (sort && read) {
    items.sort((a, b) => {
      const x = read(a.row);
      const y = read(b.row);
      if (x === null || y === null) return Number(x === null) - Number(y === null);
      return compare(x, y, locale) * (sort.direction === "ascending" ? 1 : -1);
    });
  }
  const text = (c: DataColumn<T>) => c.label ?? (typeof c.header === "string" ? c.header : c.key);
  const scrolls = layout === "scroll";

  // Explicit roles keep table semantics when narrow rows switch to grid boxes.
  return (
    <div
      data-slot="data-table"
      data-layout={layout}
      className={cn("pui-table-wrap", className)}
      {...props}
    >
      <div
        className={cn("pui-table-view", scrolls && "pui-scroll-cue-x")}
        {...(scrolls ? { role: "region", "aria-label": label, tabIndex: 0 } : {})}
      >
        <table role="table" className="pui-table">
          <caption className={showLabel ? undefined : "pui-sr-only"}>{label}</caption>
          <thead role="rowgroup">
            <tr role="row">
              {columns.map((c) => {
                const active = c.sort && sort?.key === c.key ? sort.direction : undefined;
                return (
                  <th
                    key={c.key}
                    role="columnheader"
                    scope="col"
                    data-align={c.align}
                    data-sortable={c.sort ? "true" : undefined}
                    aria-sort={active}
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        className="pui-sort"
                        onFocus={(e) => {
                          if (scrolls)
                            e.currentTarget.scrollIntoView?.({
                              block: "nearest",
                              inline: "nearest",
                            });
                        }}
                        onClick={() =>
                          setSort({
                            key: c.key,
                            direction: active === "ascending" ? "descending" : "ascending",
                          })
                        }
                      >
                        {c.header}
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                          <path data-half="up" d="m6 1.5 3 3.5H3z" />
                          <path data-half="down" d="M6 10.5 3 7h6z" />
                        </svg>
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {items.length ? (
              items.map(({ row, index }) => (
                <tr role="row" key={getRowKey(row, index)}>
                  {columns.map((c) =>
                    c.rowHeader ? (
                      <th key={c.key} role="rowheader" scope="row" data-align={c.align}>
                        {c.cell(row, index)}
                      </th>
                    ) : (
                      <td key={c.key} role="cell" data-align={c.align} data-label={text(c)}>
                        <div className="pui-cell">{c.cell(row, index)}</div>
                      </td>
                    ),
                  )}
                </tr>
              ))
            ) : (
              <tr role="row">
                <td role="cell" colSpan={columns.length} className="pui-table-empty">
                  {empty ?? "—"}
                </td>
              </tr>
            )}
          </tbody>
          {items.length > 0 && columns.some((c) => c.footer !== undefined) ? (
            <tfoot role="rowgroup">
              <tr role="row">
                {columns.map((c) =>
                  c.rowHeader ? (
                    <th key={c.key} role="rowheader" scope="row" data-align={c.align}>
                      {c.footer}
                    </th>
                  ) : (
                    <td
                      key={c.key}
                      role="cell"
                      data-align={c.align}
                      data-label={text(c)}
                      data-empty={c.footer === undefined ? "true" : undefined}
                    >
                      <div className="pui-cell">{c.footer}</div>
                    </td>
                  ),
                )}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
