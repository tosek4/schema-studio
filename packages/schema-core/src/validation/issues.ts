import type { IssueCode, IssueRefs, IssueSeverity, ValidationIssue } from "./types";

export function issue(
  severity: IssueSeverity,
  code: IssueCode,
  message: string,
  refs: IssueRefs = {},
): ValidationIssue {
  return { severity, code, message, ...refs };
}

/** Index and foreign key names share one namespace, which keeps exports simple. */
export function claimName(
  used: Set<string>,
  name: string | null,
  issues: ValidationIssue[],
  refs: IssueRefs,
): void {
  if (name === null) return;
  const lower = name.toLowerCase();
  if (used.has(lower)) {
    issues.push(
      issue("error", "duplicate_constraint_name", `The name "${name}" is already used`, refs),
    );
  }
  used.add(lower);
}
