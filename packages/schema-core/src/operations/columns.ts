import type { Column, Schema, Table } from "../model";
import { SchemaOperationError } from "./errors";
import { foreignKeyUsesColumn, omitKey, requireColumn, requireTable, withTable } from "./internal";
import { nextColumnOrder } from "./selectors";
import type { ColumnPatch, NewColumn } from "./types";

/** Appends the column at the end of the table. */
export function addColumn(schema: Schema, tableId: string, column: NewColumn): Schema {
  const table = requireTable(schema, tableId);
  if (table.columns[column.id]) {
    throw new SchemaOperationError(`Column already exists: ${tableId}.${column.id}`);
  }
  const placed: Column = { ...column, order: nextColumnOrder(table) };
  return withTable(schema, { ...table, columns: { ...table.columns, [column.id]: placed } });
}

export function updateColumn(
  schema: Schema,
  tableId: string,
  columnId: string,
  patch: ColumnPatch,
): Schema {
  const table = requireTable(schema, tableId);
  const column = requireColumn(table, columnId);
  const next: Column = { ...column, ...patch };
  // Making a column a primary key also makes it not null, unless said otherwise.
  if (patch.primaryKey === true && patch.nullable === undefined) {
    next.nullable = false;
  }
  // Length only applies to varchar, so leaving varchar clears it.
  if (patch.type !== undefined && patch.type !== "varchar" && patch.length === undefined) {
    next.length = null;
  }
  return withTable(schema, { ...table, columns: { ...table.columns, [columnId]: next } });
}

export function moveColumn(
  schema: Schema,
  tableId: string,
  columnId: string,
  order: number,
): Schema {
  const table = requireTable(schema, tableId);
  const column = requireColumn(table, columnId);
  return withTable(schema, {
    ...table,
    columns: { ...table.columns, [columnId]: { ...column, order } },
  });
}

/**
 * Removes the column, plus every foreign key that uses it and every index
 * that contains it, so the schema never keeps dangling references.
 */
export function removeColumn(schema: Schema, tableId: string, columnId: string): Schema {
  const table = requireTable(schema, tableId);
  requireColumn(table, columnId);
  const nextTable: Table = {
    ...table,
    columns: omitKey(table.columns, columnId),
    indexes: Object.fromEntries(
      Object.entries(table.indexes).filter(([, index]) => !index.columnIds.includes(columnId)),
    ),
  };
  return {
    ...withTable(schema, nextTable),
    foreignKeys: Object.fromEntries(
      Object.entries(schema.foreignKeys).filter(
        ([, fk]) => !foreignKeyUsesColumn(fk, tableId, columnId),
      ),
    ),
  };
}
