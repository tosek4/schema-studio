export type IssueSeverity = "error" | "warning";

export type IssueCode =
  | "invalid_structure"
  | "id_mismatch"
  | "duplicate_table_name"
  | "duplicate_column_name"
  | "duplicate_constraint_name"
  | "primary_key_nullable"
  | "length_not_allowed"
  | "table_without_primary_key"
  | "index_column_missing"
  | "index_duplicate_column"
  | "fk_table_missing"
  | "fk_column_missing"
  | "fk_column_count_mismatch"
  | "fk_type_mismatch"
  | "fk_target_not_unique"
  | "fk_set_null_on_non_nullable";

/** Which entities an issue is about, so the UI can highlight them. */
export interface IssueRefs {
  tableId?: string;
  columnId?: string;
  foreignKeyId?: string;
}

export interface ValidationIssue extends IssueRefs {
  severity: IssueSeverity;
  code: IssueCode;
  message: string;
}

export interface ValidationResult {
  /** True when there are no errors. Warnings do not make a schema invalid. */
  valid: boolean;
  issues: ValidationIssue[];
}
