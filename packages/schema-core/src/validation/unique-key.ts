import type { Table } from "../model";

function sameColumns(a: readonly string[], b: readonly string[]): boolean {
  const wanted = new Set(b);
  return a.length === wanted.size && a.every((id) => wanted.has(id));
}

/** True when the columns are the primary key, a unique column, or a unique index. */
export function isUniqueKey(table: Table, columnIds: readonly string[]): boolean {
  const primaryKey = Object.values(table.columns)
    .filter((c) => c.primaryKey)
    .map((c) => c.id);
  if (primaryKey.length > 0 && sameColumns(columnIds, primaryKey)) return true;

  const only = columnIds[0];
  if (columnIds.length === 1 && only !== undefined && table.columns[only]?.unique === true) {
    return true;
  }
  return Object.values(table.indexes).some(
    (index) => index.unique && sameColumns(columnIds, index.columnIds),
  );
}
