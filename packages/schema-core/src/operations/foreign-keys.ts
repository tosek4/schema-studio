import type { ForeignKey, Schema } from "../model";
import { SchemaOperationError } from "./errors";
import { omitKey, requireColumn, requireTable } from "./internal";

/**
 * Checks that the referenced tables and columns exist. Type and uniqueness
 * rules are reported by validateSchema, not enforced here, so the UI can
 * connect columns first and show problems afterwards.
 */
export function addForeignKey(schema: Schema, fk: ForeignKey): Schema {
  if (schema.foreignKeys[fk.id]) {
    throw new SchemaOperationError(`Foreign key already exists: ${fk.id}`);
  }
  if (fk.fromColumnIds.length !== fk.toColumnIds.length) {
    throw new SchemaOperationError("A foreign key needs the same number of columns on both sides");
  }
  const from = requireTable(schema, fk.fromTableId);
  const to = requireTable(schema, fk.toTableId);
  for (const columnId of fk.fromColumnIds) requireColumn(from, columnId);
  for (const columnId of fk.toColumnIds) requireColumn(to, columnId);
  return { ...schema, foreignKeys: { ...schema.foreignKeys, [fk.id]: fk } };
}

export function removeForeignKey(schema: Schema, foreignKeyId: string): Schema {
  if (!schema.foreignKeys[foreignKeyId]) {
    throw new SchemaOperationError(`Foreign key not found: ${foreignKeyId}`);
  }
  return { ...schema, foreignKeys: omitKey(schema.foreignKeys, foreignKeyId) };
}
