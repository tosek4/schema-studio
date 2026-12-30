import type { ForeignKey, Schema, Table, TableIndex } from "../model";
import { newId } from "../utils/ids";
import type {
  CreateColumnInput,
  CreateForeignKeyInput,
  CreateIndexInput,
  CreateTableInput,
  NewColumn,
} from "./types";

export function createEmptySchema(): Schema {
  return { version: 1, tables: {}, foreignKeys: {} };
}

export function createTable(input: CreateTableInput): Table {
  return {
    id: input.id ?? newId(),
    name: input.name,
    position: input.position ?? { x: 0, y: 0 },
    columns: {},
    indexes: {},
  };
}

export function createColumn(input: CreateColumnInput): NewColumn {
  const primaryKey = input.primaryKey ?? false;
  return {
    id: input.id ?? newId(),
    name: input.name,
    type: input.type ?? "text",
    length: input.length ?? null,
    // A primary key can never be null, so it is never created nullable.
    nullable: primaryKey ? false : (input.nullable ?? true),
    primaryKey,
    unique: input.unique ?? false,
    defaultValue: input.defaultValue ?? null,
  };
}

export function createForeignKey(input: CreateForeignKeyInput): ForeignKey {
  return {
    id: input.id ?? newId(),
    name: input.name ?? null,
    fromTableId: input.fromTableId,
    fromColumnIds: input.fromColumnIds,
    toTableId: input.toTableId,
    toColumnIds: input.toColumnIds,
    onDelete: input.onDelete ?? "no_action",
    onUpdate: input.onUpdate ?? "no_action",
  };
}

export function createIndex(input: CreateIndexInput): TableIndex {
  return {
    id: input.id ?? newId(),
    name: input.name,
    columnIds: input.columnIds,
    unique: input.unique ?? false,
  };
}
