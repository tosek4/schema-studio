// Public API of the validation module. The check-* files are internal.
export type {
  IssueCode,
  IssueRefs,
  IssueSeverity,
  ValidationIssue,
  ValidationResult,
} from "./types";
export { validateSchema } from "./validate-schema";
