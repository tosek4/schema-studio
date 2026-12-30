import type { Schema } from "../model";
import { claimName, issue } from "./issues";
import type { ValidationIssue } from "./types";
import { isUniqueKey } from "./unique-key";

export function checkForeignKeys(
  schema: Schema,
  issues: ValidationIssue[],
  constraintNames: Set<string>,
): void {
  for (const [key, fk] of Object.entries(schema.foreignKeys)) {
    const refs = { foreignKeyId: fk.id };
    if (key !== fk.id) {
      issues.push(
        issue(
          "error",
          "id_mismatch",
          `Foreign key key "${key}" does not match id "${fk.id}"`,
          refs,
        ),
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
          refs,
        ),
      );
      continue;
    }
    if (fk.fromColumnIds.length !== fk.toColumnIds.length) {
      issues.push(
        issue(
          "error",
          "fk_column_count_mismatch",
          "Foreign key has a different number of columns on each side",
          refs,
        ),
      );
      continue;
    }

    let columnsExist = true;
    let anyNotNullable = false;
    for (let i = 0; i < fk.fromColumnIds.length; i++) {
      const fromId = fk.fromColumnIds[i];
      const toId = fk.toColumnIds[i];
      if (fromId === undefined || toId === undefined) continue;
      const fromColumn = from.columns[fromId];
      const toColumn = to.columns[toId];
      if (!fromColumn || !toColumn) {
        columnsExist = false;
        issues.push(
          issue(
            "error",
            "fk_column_missing",
            "Foreign key uses a column that does not exist",
            refs,
          ),
        );
        continue;
      }
      if (fromColumn.type !== toColumn.type) {
        issues.push(
          issue(
            "error",
            "fk_type_mismatch",
            `"${from.name}.${fromColumn.name}" is ${fromColumn.type} but "${to.name}.${toColumn.name}" is ${toColumn.type}`,
            refs,
          ),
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
          refs,
        ),
      );
    }
    if (
      columnsExist &&
      anyNotNullable &&
      (fk.onDelete === "set_null" || fk.onUpdate === "set_null")
    ) {
      issues.push(
        issue(
          "error",
          "fk_set_null_on_non_nullable",
          `"SET NULL" cannot be used because a column in "${from.name}" is not nullable`,
          refs,
        ),
      );
    }
  }
}
