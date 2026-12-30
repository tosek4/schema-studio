import type { Schema, Table } from "../model";
import { SchemaOperationError } from "./errors";
import { omitKey, requireTable, withTable } from "./internal";
import type { TablePatch } from "./types";

export function addTable(schema: Schema, table: Table): Schema {
  if (schema.tables[table.id]) {
    throw new SchemaOperationError(`Table already exists: ${table.id}`);
  }
  return withTable(schema, table);
}

export function updateTable(schema: Schema, tableId: string, patch: TablePatch): Schema {
  const table = requireTable(schema, tableId);
  return withTable(schema, { ...table, ...patch });
}

/** Removes the table and every foreign key that points from or to it. */
export function removeTable(schema: Schema, tableId: string): Schema {
  requireTable(schema, tableId);
  return {
    ...schema,
    tables: omitKey(schema.tables, tableId),
    foreignKeys: Object.fromEntries(
      Object.entries(schema.foreignKeys).filter(
        ([, fk]) => fk.fromTableId !== tableId && fk.toTableId !== tableId,
      ),
    ),
  };
}
