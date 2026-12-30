import { nanoid } from "nanoid";

/** Generates a short, URL-safe id for tables, columns, indexes and foreign keys. */
export function newId(): string {
  return nanoid(12);
}
