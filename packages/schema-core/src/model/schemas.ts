import { z } from "zod";
import { COLUMN_TYPES, REFERENTIAL_ACTIONS, SCHEMA_VERSION } from "./constants";

const IdSchema = z.string().min(1);

/** A PostgreSQL-safe identifier: letters, digits, underscores, max 63 chars. */
export const NameSchema = z
  .string()
  .min(1)
  .max(63)
  .regex(
    /^[A-Za-z_][A-Za-z0-9_]*$/,
    "Use letters, digits and underscores, and do not start with a digit",
  );

export const ColumnTypeSchema = z.enum(COLUMN_TYPES);
export const ReferentialActionSchema = z.enum(REFERENTIAL_ACTIONS);

export const PositionSchema = z.object({ x: z.number(), y: z.number() });

export const ColumnSchema = z.object({
  id: IdSchema,
  name: NameSchema,
  type: ColumnTypeSchema,
  /** Only meaningful for varchar. */
  length: z.number().int().positive().nullable(),
  nullable: z.boolean(),
  primaryKey: z.boolean(),
  unique: z.boolean(),
  /** Raw SQL expression, for example "now()" or "'active'". */
  defaultValue: z.string().nullable(),
  /** Sort position inside the table. Ties are broken by id. */
  order: z.number(),
});

export const TableIndexSchema = z.object({
  id: IdSchema,
  name: NameSchema,
  columnIds: z.array(IdSchema).min(1),
  unique: z.boolean(),
});

export const TableSchema = z.object({
  id: IdSchema,
  name: NameSchema,
  position: PositionSchema,
  columns: z.record(z.string(), ColumnSchema),
  indexes: z.record(z.string(), TableIndexSchema),
});

export const ForeignKeySchema = z.object({
  id: IdSchema,
  /** null means the exporter generates the constraint name. */
  name: NameSchema.nullable(),
  fromTableId: IdSchema,
  fromColumnIds: z.array(IdSchema).min(1),
  toTableId: IdSchema,
  toColumnIds: z.array(IdSchema).min(1),
  onDelete: ReferentialActionSchema,
  onUpdate: ReferentialActionSchema,
});

export const SchemaSchema = z.object({
  version: z.literal(SCHEMA_VERSION),
  tables: z.record(z.string(), TableSchema),
  foreignKeys: z.record(z.string(), ForeignKeySchema),
});
