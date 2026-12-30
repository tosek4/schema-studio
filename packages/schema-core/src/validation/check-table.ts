import type { Table } from "../model";
import { claimName, issue } from "./issues";
import type { ValidationIssue } from "./types";

export function checkTable(
  table: Table,
  issues: ValidationIssue[],
  constraintNames: Set<string>,
): void {
  const columnNames = new Set<string>();
  const columns = Object.entries(table.columns);

  for (const [key, column] of columns) {
    const refs = { tableId: table.id, columnId: column.id };
    if (key !== column.id) {
      issues.push(
        issue("error", "id_mismatch", `Column key "${key}" does not match id "${column.id}"`, refs),
      );
    }
    const lower = column.name.toLowerCase();
    if (columnNames.has(lower)) {
      issues.push(
        issue(
          "error",
          "duplicate_column_name",
          `Table "${table.name}" has two columns named "${column.name}"`,
          refs,
        ),
      );
    }
    columnNames.add(lower);
    if (column.primaryKey && column.nullable) {
      issues.push(
        issue(
          "error",
          "primary_key_nullable",
          `Primary key column "${column.name}" cannot be nullable`,
          refs,
        ),
      );
    }
    if (column.length !== null && column.type !== "varchar") {
      issues.push(
        issue(
          "error",
          "length_not_allowed",
          `Column "${column.name}" has a length, but only varchar supports one`,
          refs,
        ),
      );
    }
  }

  if (columns.length > 0 && !columns.some(([, column]) => column.primaryKey)) {
    issues.push(
      issue("warning", "table_without_primary_key", `Table "${table.name}" has no primary key`, {
        tableId: table.id,
      }),
    );
  }

  for (const [key, index] of Object.entries(table.indexes)) {
    const refs = { tableId: table.id };
    if (key !== index.id) {
      issues.push(
        issue("error", "id_mismatch", `Index key "${key}" does not match id "${index.id}"`, refs),
      );
    }
    claimName(constraintNames, index.name, issues, refs);
    const seen = new Set<string>();
    for (const columnId of index.columnIds) {
      if (!table.columns[columnId]) {
        issues.push(
          issue(
            "error",
            "index_column_missing",
            `Index "${index.name}" uses a column that does not exist`,
            refs,
          ),
        );
      }
      if (seen.has(columnId)) {
        issues.push(
          issue(
            "error",
            "index_duplicate_column",
            `Index "${index.name}" lists the same column twice`,
            refs,
          ),
        );
      }
      seen.add(columnId);
    }
  }
}
