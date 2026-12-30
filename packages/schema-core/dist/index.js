// src/model/constants.ts
var SCHEMA_VERSION = 1;
var COLUMN_TYPES = [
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
  "float"
];
var REFERENTIAL_ACTIONS = [
  "no_action",
  "restrict",
  "cascade",
  "set_null",
  "set_default"
];

// src/model/schemas.ts
import { z } from "zod";
var IdSchema = z.string().min(1);
var NameSchema = z.string().min(1).max(63).regex(
  /^[A-Za-z_][A-Za-z0-9_]*$/,
  "Use letters, digits and underscores, and do not start with a digit"
);
var ColumnTypeSchema = z.enum(COLUMN_TYPES);
var ReferentialActionSchema = z.enum(REFERENTIAL_ACTIONS);
var PositionSchema = z.object({ x: z.number(), y: z.number() });
var ColumnSchema = z.object({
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
  order: z.number()
});
var TableIndexSchema = z.object({
  id: IdSchema,
  name: NameSchema,
  columnIds: z.array(IdSchema).min(1),
  unique: z.boolean()
});
var TableSchema = z.object({
  id: IdSchema,
  name: NameSchema,
  position: PositionSchema,
  columns: z.record(z.string(), ColumnSchema),
  indexes: z.record(z.string(), TableIndexSchema)
});
var ForeignKeySchema = z.object({
  id: IdSchema,
  /** null means the exporter generates the constraint name. */
  name: NameSchema.nullable(),
  fromTableId: IdSchema,
  fromColumnIds: z.array(IdSchema).min(1),
  toTableId: IdSchema,
  toColumnIds: z.array(IdSchema).min(1),
  onDelete: ReferentialActionSchema,
  onUpdate: ReferentialActionSchema
});
var SchemaSchema = z.object({
  version: z.literal(SCHEMA_VERSION),
  tables: z.record(z.string(), TableSchema),
  foreignKeys: z.record(z.string(), ForeignKeySchema)
});

// src/operations/errors.ts
var SchemaOperationError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "SchemaOperationError";
  }
};

// src/utils/ids.ts
import { nanoid } from "nanoid";
function newId() {
  return nanoid(12);
}

// src/operations/factories.ts
function createEmptySchema() {
  return { version: 1, tables: {}, foreignKeys: {} };
}
function createTable(input) {
  return {
    id: input.id ?? newId(),
    name: input.name,
    position: input.position ?? { x: 0, y: 0 },
    columns: {},
    indexes: {}
  };
}
function createColumn(input) {
  const primaryKey = input.primaryKey ?? false;
  return {
    id: input.id ?? newId(),
    name: input.name,
    type: input.type ?? "text",
    length: input.length ?? null,
    // A primary key can never be null, so it is never created nullable.
    nullable: primaryKey ? false : input.nullable ?? true,
    primaryKey,
    unique: input.unique ?? false,
    defaultValue: input.defaultValue ?? null
  };
}
function createForeignKey(input) {
  return {
    id: input.id ?? newId(),
    name: input.name ?? null,
    fromTableId: input.fromTableId,
    fromColumnIds: input.fromColumnIds,
    toTableId: input.toTableId,
    toColumnIds: input.toColumnIds,
    onDelete: input.onDelete ?? "no_action",
    onUpdate: input.onUpdate ?? "no_action"
  };
}
function createIndex(input) {
  return {
    id: input.id ?? newId(),
    name: input.name,
    columnIds: input.columnIds,
    unique: input.unique ?? false
  };
}

// src/operations/internal.ts
function omitKey(record, key) {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}
function compareStrings(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
function requireTable(schema, tableId) {
  const table = schema.tables[tableId];
  if (!table) throw new SchemaOperationError(`Table not found: ${tableId}`);
  return table;
}
function requireColumn(table, columnId) {
  const column = table.columns[columnId];
  if (!column) throw new SchemaOperationError(`Column not found: ${table.id}.${columnId}`);
  return column;
}
function withTable(schema, table) {
  return { ...schema, tables: { ...schema.tables, [table.id]: table } };
}
function foreignKeyUsesColumn(fk, tableId, columnId) {
  return fk.fromTableId === tableId && fk.fromColumnIds.includes(columnId) || fk.toTableId === tableId && fk.toColumnIds.includes(columnId);
}

// src/operations/selectors.ts
function getTable(schema, tableId) {
  return schema.tables[tableId];
}
function sortedColumns(table) {
  return Object.values(table.columns).sort(
    (a, b) => a.order - b.order || compareStrings(a.id, b.id)
  );
}
function nextColumnOrder(table) {
  const orders = Object.values(table.columns).map((c) => c.order);
  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}

// src/operations/tables.ts
function addTable(schema, table) {
  if (schema.tables[table.id]) {
    throw new SchemaOperationError(`Table already exists: ${table.id}`);
  }
  return withTable(schema, table);
}
function updateTable(schema, tableId, patch) {
  const table = requireTable(schema, tableId);
  return withTable(schema, { ...table, ...patch });
}
function removeTable(schema, tableId) {
  requireTable(schema, tableId);
  return {
    ...schema,
    tables: omitKey(schema.tables, tableId),
    foreignKeys: Object.fromEntries(
      Object.entries(schema.foreignKeys).filter(
        ([, fk]) => fk.fromTableId !== tableId && fk.toTableId !== tableId
      )
    )
  };
}

// src/operations/columns.ts
function addColumn(schema, tableId, column) {
  const table = requireTable(schema, tableId);
  if (table.columns[column.id]) {
    throw new SchemaOperationError(`Column already exists: ${tableId}.${column.id}`);
  }
  const placed = { ...column, order: nextColumnOrder(table) };
  return withTable(schema, { ...table, columns: { ...table.columns, [column.id]: placed } });
}
function updateColumn(schema, tableId, columnId, patch) {
  const table = requireTable(schema, tableId);
  const column = requireColumn(table, columnId);
  const next = { ...column, ...patch };
  if (patch.primaryKey === true && patch.nullable === void 0) {
    next.nullable = false;
  }
  if (patch.type !== void 0 && patch.type !== "varchar" && patch.length === void 0) {
    next.length = null;
  }
  return withTable(schema, { ...table, columns: { ...table.columns, [columnId]: next } });
}
function moveColumn(schema, tableId, columnId, order) {
  const table = requireTable(schema, tableId);
  const column = requireColumn(table, columnId);
  return withTable(schema, {
    ...table,
    columns: { ...table.columns, [columnId]: { ...column, order } }
  });
}
function removeColumn(schema, tableId, columnId) {
  const table = requireTable(schema, tableId);
  requireColumn(table, columnId);
  const nextTable = {
    ...table,
    columns: omitKey(table.columns, columnId),
    indexes: Object.fromEntries(
      Object.entries(table.indexes).filter(([, index]) => !index.columnIds.includes(columnId))
    )
  };
  return {
    ...withTable(schema, nextTable),
    foreignKeys: Object.fromEntries(
      Object.entries(schema.foreignKeys).filter(
        ([, fk]) => !foreignKeyUsesColumn(fk, tableId, columnId)
      )
    )
  };
}

// src/operations/foreign-keys.ts
function addForeignKey(schema, fk) {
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
function removeForeignKey(schema, foreignKeyId) {
  if (!schema.foreignKeys[foreignKeyId]) {
    throw new SchemaOperationError(`Foreign key not found: ${foreignKeyId}`);
  }
  return { ...schema, foreignKeys: omitKey(schema.foreignKeys, foreignKeyId) };
}

// src/operations/indexes.ts
function addIndex(schema, tableId, index) {
  const table = requireTable(schema, tableId);
  if (table.indexes[index.id]) {
    throw new SchemaOperationError(`Index already exists: ${tableId}.${index.id}`);
  }
  for (const columnId of index.columnIds) requireColumn(table, columnId);
  return withTable(schema, { ...table, indexes: { ...table.indexes, [index.id]: index } });
}
function removeIndex(schema, tableId, indexId) {
  const table = requireTable(schema, tableId);
  if (!table.indexes[indexId]) {
    throw new SchemaOperationError(`Index not found: ${tableId}.${indexId}`);
  }
  return withTable(schema, { ...table, indexes: omitKey(table.indexes, indexId) });
}

// src/validation/issues.ts
function issue(severity, code, message, refs = {}) {
  return { severity, code, message, ...refs };
}
function claimName(used, name, issues, refs) {
  if (name === null) return;
  const lower = name.toLowerCase();
  if (used.has(lower)) {
    issues.push(
      issue("error", "duplicate_constraint_name", `The name "${name}" is already used`, refs)
    );
  }
  used.add(lower);
}

// src/validation/unique-key.ts
function sameColumns(a, b) {
  const wanted = new Set(b);
  return a.length === wanted.size && a.every((id) => wanted.has(id));
}
function isUniqueKey(table, columnIds) {
  const primaryKey = Object.values(table.columns).filter((c) => c.primaryKey).map((c) => c.id);
  if (primaryKey.length > 0 && sameColumns(columnIds, primaryKey)) return true;
  const only = columnIds[0];
  if (columnIds.length === 1 && only !== void 0 && table.columns[only]?.unique === true) {
    return true;
  }
  return Object.values(table.indexes).some(
    (index) => index.unique && sameColumns(columnIds, index.columnIds)
  );
}

// src/validation/check-foreign-keys.ts
function checkForeignKeys(schema, issues, constraintNames) {
  for (const [key, fk] of Object.entries(schema.foreignKeys)) {
    const refs = { foreignKeyId: fk.id };
    if (key !== fk.id) {
      issues.push(
        issue(
          "error",
          "id_mismatch",
          `Foreign key key "${key}" does not match id "${fk.id}"`,
          refs
        )
      );
    }
    claimName(constraintNames, fk.name, issues, refs);
    const from = schema.tables[fk.fromTableId];
    const to = schema.tables[fk.toTableId];
    if (!from || !to) {
      issues.push(
        issue(
          "error",
          "fk_table_missing",
          "Foreign key points to a table that does not exist",
          refs
        )
      );
      continue;
    }
    if (fk.fromColumnIds.length !== fk.toColumnIds.length) {
      issues.push(
        issue(
          "error",
          "fk_column_count_mismatch",
          "Foreign key has a different number of columns on each side",
          refs
        )
      );
      continue;
    }
    let columnsExist = true;
    let anyNotNullable = false;
    for (let i = 0; i < fk.fromColumnIds.length; i++) {
      const fromId = fk.fromColumnIds[i];
      const toId = fk.toColumnIds[i];
      if (fromId === void 0 || toId === void 0) continue;
      const fromColumn = from.columns[fromId];
      const toColumn = to.columns[toId];
      if (!fromColumn || !toColumn) {
        columnsExist = false;
        issues.push(
          issue(
            "error",
            "fk_column_missing",
            "Foreign key uses a column that does not exist",
            refs
          )
        );
        continue;
      }
      if (fromColumn.type !== toColumn.type) {
        issues.push(
          issue(
            "error",
            "fk_type_mismatch",
            `"${from.name}.${fromColumn.name}" is ${fromColumn.type} but "${to.name}.${toColumn.name}" is ${toColumn.type}`,
            refs
          )
        );
      }
      if (!fromColumn.nullable) anyNotNullable = true;
    }
    if (columnsExist && !isUniqueKey(to, fk.toColumnIds)) {
      issues.push(
        issue(
          "error",
          "fk_target_not_unique",
          `The referenced columns in "${to.name}" must be its primary key or unique`,
          refs
        )
      );
    }
    if (columnsExist && anyNotNullable && (fk.onDelete === "set_null" || fk.onUpdate === "set_null")) {
      issues.push(
        issue(
          "error",
          "fk_set_null_on_non_nullable",
          `"SET NULL" cannot be used because a column in "${from.name}" is not nullable`,
          refs
        )
      );
    }
  }
}

// src/validation/check-table.ts
function checkTable(table, issues, constraintNames) {
  const columnNames = /* @__PURE__ */ new Set();
  const columns = Object.entries(table.columns);
  for (const [key, column] of columns) {
    const refs = { tableId: table.id, columnId: column.id };
    if (key !== column.id) {
      issues.push(
        issue("error", "id_mismatch", `Column key "${key}" does not match id "${column.id}"`, refs)
      );
    }
    const lower = column.name.toLowerCase();
    if (columnNames.has(lower)) {
      issues.push(
        issue(
          "error",
          "duplicate_column_name",
          `Table "${table.name}" has two columns named "${column.name}"`,
          refs
        )
      );
    }
    columnNames.add(lower);
    if (column.primaryKey && column.nullable) {
      issues.push(
        issue(
          "error",
          "primary_key_nullable",
          `Primary key column "${column.name}" cannot be nullable`,
          refs
        )
      );
    }
    if (column.length !== null && column.type !== "varchar") {
      issues.push(
        issue(
          "error",
          "length_not_allowed",
          `Column "${column.name}" has a length, but only varchar supports one`,
          refs
        )
      );
    }
  }
  if (columns.length > 0 && !columns.some(([, column]) => column.primaryKey)) {
    issues.push(
      issue("warning", "table_without_primary_key", `Table "${table.name}" has no primary key`, {
        tableId: table.id
      })
    );
  }
  for (const [key, index] of Object.entries(table.indexes)) {
    const refs = { tableId: table.id };
    if (key !== index.id) {
      issues.push(
        issue("error", "id_mismatch", `Index key "${key}" does not match id "${index.id}"`, refs)
      );
    }
    claimName(constraintNames, index.name, issues, refs);
    const seen = /* @__PURE__ */ new Set();
    for (const columnId of index.columnIds) {
      if (!table.columns[columnId]) {
        issues.push(
          issue(
            "error",
            "index_column_missing",
            `Index "${index.name}" uses a column that does not exist`,
            refs
          )
        );
      }
      if (seen.has(columnId)) {
        issues.push(
          issue(
            "error",
            "index_duplicate_column",
            `Index "${index.name}" lists the same column twice`,
            refs
          )
        );
      }
      seen.add(columnId);
    }
  }
}

// src/validation/validate-schema.ts
function checkSemantics(schema) {
  const issues = [];
  const tableNames = /* @__PURE__ */ new Set();
  const constraintNames = /* @__PURE__ */ new Set();
  for (const [key, table] of Object.entries(schema.tables)) {
    const refs = { tableId: table.id };
    if (key !== table.id) {
      issues.push(
        issue("error", "id_mismatch", `Table key "${key}" does not match id "${table.id}"`, refs)
      );
    }
    const lower = table.name.toLowerCase();
    if (tableNames.has(lower)) {
      issues.push(
        issue("error", "duplicate_table_name", `Two tables are named "${table.name}"`, refs)
      );
    }
    tableNames.add(lower);
    checkTable(table, issues, constraintNames);
  }
  checkForeignKeys(schema, issues, constraintNames);
  return issues;
}
function validateSchema(input) {
  const parsed = SchemaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      issues: parsed.error.issues.map(
        (zodIssue) => issue(
          "error",
          "invalid_structure",
          `${zodIssue.path.map(String).join(".") || "schema"}: ${zodIssue.message}`
        )
      )
    };
  }
  const issues = checkSemantics(parsed.data);
  return { valid: !issues.some((i) => i.severity === "error"), issues };
}

// src/index.ts
var CORE_VERSION = "0.0.0";
export {
  COLUMN_TYPES,
  CORE_VERSION,
  ColumnSchema,
  ColumnTypeSchema,
  ForeignKeySchema,
  NameSchema,
  PositionSchema,
  REFERENTIAL_ACTIONS,
  ReferentialActionSchema,
  SCHEMA_VERSION,
  SchemaOperationError,
  SchemaSchema,
  TableIndexSchema,
  TableSchema,
  addColumn,
  addForeignKey,
  addIndex,
  addTable,
  createColumn,
  createEmptySchema,
  createForeignKey,
  createIndex,
  createTable,
  getTable,
  moveColumn,
  newId,
  nextColumnOrder,
  removeColumn,
  removeForeignKey,
  removeIndex,
  removeTable,
  sortedColumns,
  updateColumn,
  updateTable,
  validateSchema
};
//# sourceMappingURL=index.js.map