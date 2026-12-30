// Public API of the operations module. Internal helpers are not exported.
export { SchemaOperationError } from "./errors";
export type {
  ColumnPatch,
  CreateColumnInput,
  CreateForeignKeyInput,
  CreateIndexInput,
  CreateTableInput,
  NewColumn,
  TablePatch,
} from "./types";
export {
  createColumn,
  createEmptySchema,
  createForeignKey,
  createIndex,
  createTable,
} from "./factories";
export { getTable, nextColumnOrder, sortedColumns } from "./selectors";
export { addTable, removeTable, updateTable } from "./tables";
export { addColumn, moveColumn, removeColumn, updateColumn } from "./columns";
export { addForeignKey, removeForeignKey } from "./foreign-keys";
export { addIndex, removeIndex } from "./indexes";
