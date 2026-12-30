import type { z } from "zod";
import type {
  ColumnSchema,
  ColumnTypeSchema,
  ForeignKeySchema,
  PositionSchema,
  ReferentialActionSchema,
  SchemaSchema,
  TableIndexSchema,
  TableSchema,
} from "./schemas";

export type ColumnType = z.infer<typeof ColumnTypeSchema>;
export type ReferentialAction = z.infer<typeof ReferentialActionSchema>;
export type Position = z.infer<typeof PositionSchema>;
export type Column = z.infer<typeof ColumnSchema>;
export type TableIndex = z.infer<typeof TableIndexSchema>;
export type Table = z.infer<typeof TableSchema>;
export type ForeignKey = z.infer<typeof ForeignKeySchema>;
export type Schema = z.infer<typeof SchemaSchema>;
