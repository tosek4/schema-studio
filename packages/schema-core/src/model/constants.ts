export const SCHEMA_VERSION = 1;

export const COLUMN_TYPES = [
  "uuid",
  "text",
  "varchar",
  "int",
  "bigint",
  "boolean",
  "timestamp",
  "timestamptz",
  "date",
  "json",
  "jsonb",
  "numeric",
  "float",
] as const;

export const REFERENTIAL_ACTIONS = [
  "no_action",
  "restrict",
  "cascade",
  "set_null",
  "set_default",
] as const;
