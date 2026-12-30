import { z } from 'zod';

declare const SCHEMA_VERSION = 1;
declare const COLUMN_TYPES: readonly ["uuid", "text", "varchar", "int", "bigint", "boolean", "timestamp", "timestamptz", "date", "json", "jsonb", "numeric", "float"];
declare const REFERENTIAL_ACTIONS: readonly ["no_action", "restrict", "cascade", "set_null", "set_default"];

/** A PostgreSQL-safe identifier: letters, digits, underscores, max 63 chars. */
declare const NameSchema: z.ZodString;
declare const ColumnTypeSchema: z.ZodEnum<{
    bigint: "bigint";
    boolean: "boolean";
    uuid: "uuid";
    text: "text";
    varchar: "varchar";
    int: "int";
    timestamp: "timestamp";
    timestamptz: "timestamptz";
    date: "date";
    json: "json";
    jsonb: "jsonb";
    numeric: "numeric";
    float: "float";
}>;
declare const ReferentialActionSchema: z.ZodEnum<{
    no_action: "no_action";
    restrict: "restrict";
    cascade: "cascade";
    set_null: "set_null";
    set_default: "set_default";
}>;
declare const PositionSchema: z.ZodObject<{
    x: z.ZodNumber;
    y: z.ZodNumber;
}, z.core.$strip>;
declare const ColumnSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    type: z.ZodEnum<{
        bigint: "bigint";
        boolean: "boolean";
        uuid: "uuid";
        text: "text";
        varchar: "varchar";
        int: "int";
        timestamp: "timestamp";
        timestamptz: "timestamptz";
        date: "date";
        json: "json";
        jsonb: "jsonb";
        numeric: "numeric";
        float: "float";
    }>;
    length: z.ZodNullable<z.ZodNumber>;
    nullable: z.ZodBoolean;
    primaryKey: z.ZodBoolean;
    unique: z.ZodBoolean;
    defaultValue: z.ZodNullable<z.ZodString>;
    order: z.ZodNumber;
}, z.core.$strip>;
declare const TableIndexSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    columnIds: z.ZodArray<z.ZodString>;
    unique: z.ZodBoolean;
}, z.core.$strip>;
declare const TableSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    position: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
    }, z.core.$strip>;
    columns: z.ZodRecord<z.ZodString, z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        type: z.ZodEnum<{
            bigint: "bigint";
            boolean: "boolean";
            uuid: "uuid";
            text: "text";
            varchar: "varchar";
            int: "int";
            timestamp: "timestamp";
            timestamptz: "timestamptz";
            date: "date";
            json: "json";
            jsonb: "jsonb";
            numeric: "numeric";
            float: "float";
        }>;
        length: z.ZodNullable<z.ZodNumber>;
        nullable: z.ZodBoolean;
        primaryKey: z.ZodBoolean;
        unique: z.ZodBoolean;
        defaultValue: z.ZodNullable<z.ZodString>;
        order: z.ZodNumber;
    }, z.core.$strip>>;
    indexes: z.ZodRecord<z.ZodString, z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        columnIds: z.ZodArray<z.ZodString>;
        unique: z.ZodBoolean;
    }, z.core.$strip>>;
}, z.core.$strip>;
declare const ForeignKeySchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodNullable<z.ZodString>;
    fromTableId: z.ZodString;
    fromColumnIds: z.ZodArray<z.ZodString>;
    toTableId: z.ZodString;
    toColumnIds: z.ZodArray<z.ZodString>;
    onDelete: z.ZodEnum<{
        no_action: "no_action";
        restrict: "restrict";
        cascade: "cascade";
        set_null: "set_null";
        set_default: "set_default";
    }>;
    onUpdate: z.ZodEnum<{
        no_action: "no_action";
        restrict: "restrict";
        cascade: "cascade";
        set_null: "set_null";
        set_default: "set_default";
    }>;
}, z.core.$strip>;
declare const SchemaSchema: z.ZodObject<{
    version: z.ZodLiteral<1>;
    tables: z.ZodRecord<z.ZodString, z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        position: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
        }, z.core.$strip>;
        columns: z.ZodRecord<z.ZodString, z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            type: z.ZodEnum<{
                bigint: "bigint";
                boolean: "boolean";
                uuid: "uuid";
                text: "text";
                varchar: "varchar";
                int: "int";
                timestamp: "timestamp";
                timestamptz: "timestamptz";
                date: "date";
                json: "json";
                jsonb: "jsonb";
                numeric: "numeric";
                float: "float";
            }>;
            length: z.ZodNullable<z.ZodNumber>;
            nullable: z.ZodBoolean;
            primaryKey: z.ZodBoolean;
            unique: z.ZodBoolean;
            defaultValue: z.ZodNullable<z.ZodString>;
            order: z.ZodNumber;
        }, z.core.$strip>>;
        indexes: z.ZodRecord<z.ZodString, z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            columnIds: z.ZodArray<z.ZodString>;
            unique: z.ZodBoolean;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    foreignKeys: z.ZodRecord<z.ZodString, z.ZodObject<{
        id: z.ZodString;
        name: z.ZodNullable<z.ZodString>;
        fromTableId: z.ZodString;
        fromColumnIds: z.ZodArray<z.ZodString>;
        toTableId: z.ZodString;
        toColumnIds: z.ZodArray<z.ZodString>;
        onDelete: z.ZodEnum<{
            no_action: "no_action";
            restrict: "restrict";
            cascade: "cascade";
            set_null: "set_null";
            set_default: "set_default";
        }>;
        onUpdate: z.ZodEnum<{
            no_action: "no_action";
            restrict: "restrict";
            cascade: "cascade";
            set_null: "set_null";
            set_default: "set_default";
        }>;
    }, z.core.$strip>>;
}, z.core.$strip>;

type ColumnType = z.infer<typeof ColumnTypeSchema>;
type ReferentialAction = z.infer<typeof ReferentialActionSchema>;
type Position = z.infer<typeof PositionSchema>;
type Column = z.infer<typeof ColumnSchema>;
type TableIndex = z.infer<typeof TableIndexSchema>;
type Table = z.infer<typeof TableSchema>;
type ForeignKey = z.infer<typeof ForeignKeySchema>;
type Schema = z.infer<typeof SchemaSchema>;

declare class SchemaOperationError extends Error {
    constructor(message: string);
}

/** A column that has not been placed in a table yet, so it has no order. */
type NewColumn = Omit<Column, "order">;
type ColumnPatch = Partial<Omit<Column, "id" | "order">>;
interface TablePatch {
    name?: string;
    position?: Position;
}
interface CreateTableInput {
    id?: string;
    name: string;
    position?: Position;
}
interface CreateColumnInput {
    id?: string;
    name: string;
    type?: ColumnType;
    length?: number | null;
    nullable?: boolean;
    primaryKey?: boolean;
    unique?: boolean;
    defaultValue?: string | null;
}
interface CreateForeignKeyInput {
    id?: string;
    name?: string | null;
    fromTableId: string;
    fromColumnIds: string[];
    toTableId: string;
    toColumnIds: string[];
    onDelete?: ReferentialAction;
    onUpdate?: ReferentialAction;
}
interface CreateIndexInput {
    id?: string;
    name: string;
    columnIds: string[];
    unique?: boolean;
}

declare function createEmptySchema(): Schema;
declare function createTable(input: CreateTableInput): Table;
declare function createColumn(input: CreateColumnInput): NewColumn;
declare function createForeignKey(input: CreateForeignKeyInput): ForeignKey;
declare function createIndex(input: CreateIndexInput): TableIndex;

declare function getTable(schema: Schema, tableId: string): Table | undefined;
declare function sortedColumns(table: Table): Column[];
declare function nextColumnOrder(table: Table): number;

declare function addTable(schema: Schema, table: Table): Schema;
declare function updateTable(schema: Schema, tableId: string, patch: TablePatch): Schema;
/** Removes the table and every foreign key that points from or to it. */
declare function removeTable(schema: Schema, tableId: string): Schema;

/** Appends the column at the end of the table. */
declare function addColumn(schema: Schema, tableId: string, column: NewColumn): Schema;
declare function updateColumn(schema: Schema, tableId: string, columnId: string, patch: ColumnPatch): Schema;
declare function moveColumn(schema: Schema, tableId: string, columnId: string, order: number): Schema;
/**
 * Removes the column, plus every foreign key that uses it and every index
 * that contains it, so the schema never keeps dangling references.
 */
declare function removeColumn(schema: Schema, tableId: string, columnId: string): Schema;

/**
 * Checks that the referenced tables and columns exist. Type and uniqueness
 * rules are reported by validateSchema, not enforced here, so the UI can
 * connect columns first and show problems afterwards.
 */
declare function addForeignKey(schema: Schema, fk: ForeignKey): Schema;
declare function removeForeignKey(schema: Schema, foreignKeyId: string): Schema;

declare function addIndex(schema: Schema, tableId: string, index: TableIndex): Schema;
declare function removeIndex(schema: Schema, tableId: string, indexId: string): Schema;

type IssueSeverity = "error" | "warning";
type IssueCode = "invalid_structure" | "id_mismatch" | "duplicate_table_name" | "duplicate_column_name" | "duplicate_constraint_name" | "primary_key_nullable" | "length_not_allowed" | "table_without_primary_key" | "index_column_missing" | "index_duplicate_column" | "fk_table_missing" | "fk_column_missing" | "fk_column_count_mismatch" | "fk_type_mismatch" | "fk_target_not_unique" | "fk_set_null_on_non_nullable";
/** Which entities an issue is about, so the UI can highlight them. */
interface IssueRefs {
    tableId?: string;
    columnId?: string;
    foreignKeyId?: string;
}
interface ValidationIssue extends IssueRefs {
    severity: IssueSeverity;
    code: IssueCode;
    message: string;
}
interface ValidationResult {
    /** True when there are no errors. Warnings do not make a schema invalid. */
    valid: boolean;
    issues: ValidationIssue[];
}

/** Checks both the shape (Zod) and the rules (references, types, uniqueness). */
declare function validateSchema(input: unknown): ValidationResult;

/** Generates a short, URL-safe id for tables, columns, indexes and foreign keys. */
declare function newId(): string;

declare const CORE_VERSION = "0.0.0";

export { COLUMN_TYPES, CORE_VERSION, ColumnSchema, ColumnTypeSchema, ForeignKeySchema, NameSchema, PositionSchema, REFERENTIAL_ACTIONS, ReferentialActionSchema, SCHEMA_VERSION, SchemaOperationError, SchemaSchema, TableIndexSchema, TableSchema, addColumn, addForeignKey, addIndex, addTable, createColumn, createEmptySchema, createForeignKey, createIndex, createTable, getTable, moveColumn, newId, nextColumnOrder, removeColumn, removeForeignKey, removeIndex, removeTable, sortedColumns, updateColumn, updateTable, validateSchema };
export type { Column, ColumnPatch, ColumnType, CreateColumnInput, CreateForeignKeyInput, CreateIndexInput, CreateTableInput, ForeignKey, IssueCode, IssueRefs, IssueSeverity, NewColumn, Position, ReferentialAction, Schema, Table, TableIndex, TablePatch, ValidationIssue, ValidationResult };
