import type { Schema, TableIndex } from "../model";
import { SchemaOperationError } from "./errors";
import { omitKey, requireColumn, requireTable, withTable } from "./internal";

export function addIndex(schema: Schema, tableId: string, index: TableIndex): Schema {
  const table = requireTable(schema, tableId);
  if (table.indexes[index.id]) {
    throw new SchemaOperationError(`Index already exists: ${tableId}.${index.id}`);
  }
  for (const columnId of index.columnIds) requireColumn(table, columnId);
  return withTable(schema, { ...table, indexes: { ...table.indexes, [index.id]: index } });
}

export function removeIndex(schema: Schema, tableId: string, indexId: string): Schema {
  const table = requireTable(schema, tableId);
  if (!table.indexes[indexId]) {
    throw new SchemaOperationError(`Index not found: ${tableId}.${indexId}`);
  }
  return withTable(schema, { ...table, indexes: omitKey(table.indexes, indexId) });
}
