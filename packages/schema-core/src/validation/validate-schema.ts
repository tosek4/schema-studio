import { SchemaSchema } from "../model";
import type { Schema } from "../model";
import { checkForeignKeys } from "./check-foreign-keys";
import { checkTable } from "./check-table";
import { issue } from "./issues";
import type { ValidationIssue, ValidationResult } from "./types";

function checkSemantics(schema: Schema): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const tableNames = new Set<string>();
  const constraintNames = new Set<string>();

  for (const [key, table] of Object.entries(schema.tables)) {
    const refs = { tableId: table.id };
    if (key !== table.id) {
      issues.push(
        issue("error", "id_mismatch", `Table key "${key}" does not match id "${table.id}"`, refs),
      );
    }
    const lower = table.name.toLowerCase();
    if (tableNames.has(lower)) {
      issues.push(
        issue("error", "duplicate_table_name", `Two tables are named "${table.name}"`, refs),
      );
    }
    tableNames.add(lower);
    checkTable(table, issues, constraintNames);
  }

  checkForeignKeys(schema, issues, constraintNames);
  return issues;
}

/** Checks both the shape (Zod) and the rules (references, types, uniqueness). */
export function validateSchema(input: unknown): ValidationResult {
  const parsed = SchemaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      issues: parsed.error.issues.map((zodIssue) =>
        issue(
          "error",
          "invalid_structure",
          `${zodIssue.path.map(String).join(".") || "schema"}: ${zodIssue.message}`,
        ),
      ),
    };
  }
  const issues = checkSemantics(parsed.data);
  return { valid: !issues.some((i) => i.severity === "error"), issues };
}
