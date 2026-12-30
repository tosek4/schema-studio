import type { Column, ColumnType, Position, ReferentialAction } from "../model";

/** A column that has not been placed in a table yet, so it has no order. */
export type NewColumn = Omit<Column, "order">;
export type ColumnPatch = Partial<Omit<Column, "id" | "order">>;

export interface TablePatch {
  name?: string;
  position?: Position;
}

export interface CreateTableInput {
  id?: string;
  name: string;
  position?: Position;
}

export interface CreateColumnInput {
  id?: string;
  name: string;
  type?: ColumnType;
  length?: number | null;
  nullable?: boolean;
  primaryKey?: boolean;
  unique?: boolean;
  defaultValue?: string | null;
}

export interface CreateForeignKeyInput {
  id?: string;
  name?: string | null;
  fromTableId: string;
  fromColumnIds: string[];
  toTableId: string;
  toColumnIds: string[];
  onDelete?: ReferentialAction;
  onUpdate?: ReferentialAction;
}

export interface CreateIndexInput {
  id?: string;
  name: string;
  columnIds: string[];
  unique?: boolean;
}
