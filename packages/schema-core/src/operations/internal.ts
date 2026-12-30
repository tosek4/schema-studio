import type { Column, ForeignKey, Schema, Table } from "../model";
import { SchemaOperationError } from "./errors";

// Helpers shared by the operation files. Not part of the public API.

export function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}

export function compareStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function requireTable(schema: Schema, tableId: string): Table {
  const table = schema.tables[tableId];
  if (!table) throw new SchemaOperationError(`Table not found: ${tableId}`);
  return table;
}

export function requireColumn(table: Table, columnId: string): Column {
  const column = table.columns[columnId];
  if (!column) throw new SchemaOperationError(`Column not found: ${table.id}.${columnId}`);
  return column;
}

export function withTable(schema: Schema, table: Table): Schema {
  return { ...schema, tables: { ...schema.tables, [table.id]: table } };
}

export function foreignKeyUsesColumn(fk: ForeignKey, tableId: string, columnId: string): boolean {
  return (
    (fk.fromTableId === tableId && fk.fromColumnIds.includes(columnId)) ||
    (fk.toTableId === tableId && fk.toColumnIds.includes(columnId))
  );
}
