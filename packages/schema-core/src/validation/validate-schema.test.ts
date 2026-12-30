import { describe, expect, it } from "vitest";
import {
  addColumn,
  addForeignKey,
  addTable,
  createColumn,
  createForeignKey,
  createTable,
  getTable,
  updateColumn,
} from "../operations";
import { createBlogSchema } from "../testing/fixtures";
import { validateSchema } from "./index";
import type { IssueCode } from "./index";

function codes(input: unknown): IssueCode[] {
  return validateSchema(input).issues.map((i) => i.code);
}

describe("validateSchema", () => {
  it("accepts a correct schema with no issues", () => {
    expect(validateSchema(createBlogSchema())).toEqual({ valid: true, issues: [] });
  });

  it("reports structural problems", () => {
    const result = validateSchema({});
    expect(result.valid).toBe(false);
    expect(codes({})).toContain("invalid_structure");
  });

  it("rejects names that are not valid identifiers", () => {
    const schema = updateColumn(createBlogSchema(), "t_users", "c_users_email", {
      name: "1 bad name",
    });
    expect(codes(schema)).toContain("invalid_structure");
  });

  it("reports duplicate table names, ignoring case", () => {
    const schema = addTable(createBlogSchema(), createTable({ id: "t_other", name: "USERS" }));
    expect(codes(schema)).toContain("duplicate_table_name");
  });

  it("reports duplicate column names, ignoring case", () => {
    const schema = addColumn(
      createBlogSchema(),
      "t_users",
      createColumn({ id: "c_dup", name: "Email" }),
    );
    expect(codes(schema)).toContain("duplicate_column_name");
  });

  it("reports a nullable primary key", () => {
    const schema = updateColumn(createBlogSchema(), "t_users", "c_users_id", { nullable: true });
    expect(codes(schema)).toContain("primary_key_nullable");
  });

  it("reports a length on a column that is not varchar", () => {
    const schema = updateColumn(createBlogSchema(), "t_users", "c_users_email", {
      type: "text",
      length: 10,
    });
    expect(codes(schema)).toContain("length_not_allowed");
  });

  it("warns about a table without a primary key, but stays valid", () => {
    let schema = addTable(createBlogSchema(), createTable({ id: "t_logs", name: "logs" }));
    schema = addColumn(schema, "t_logs", createColumn({ id: "c_logs_msg", name: "message" }));
    const result = validateSchema(schema);
    expect(result.valid).toBe(true);
    expect(result.issues).toMatchObject([
      { severity: "warning", code: "table_without_primary_key", tableId: "t_logs" },
    ]);
  });

  it("reports a foreign key whose column types differ", () => {
    const schema = updateColumn(createBlogSchema(), "t_posts", "c_posts_author_id", {
      type: "text",
    });
    expect(codes(schema)).toContain("fk_type_mismatch");
  });

  it("reports a foreign key that targets a column that is not unique", () => {
    let schema = addColumn(
      createBlogSchema(),
      "t_users",
      createColumn({ id: "c_users_name", name: "name" }),
    );
    schema = addColumn(
      schema,
      "t_posts",
      createColumn({ id: "c_posts_author_name", name: "author_name" }),
    );
    schema = addForeignKey(
      schema,
      createForeignKey({
        id: "fk_by_name",
        fromTableId: "t_posts",
        fromColumnIds: ["c_posts_author_name"],
        toTableId: "t_users",
        toColumnIds: ["c_users_name"],
      }),
    );
    expect(codes(schema)).toContain("fk_target_not_unique");
  });

  it("accepts a foreign key that targets a unique column", () => {
    let schema = addColumn(
      createBlogSchema(),
      "t_posts",
      createColumn({
        id: "c_posts_author_email",
        name: "author_email",
        type: "varchar",
        length: 255,
      }),
    );
    schema = addForeignKey(
      schema,
      createForeignKey({
        id: "fk_by_email",
        fromTableId: "t_posts",
        fromColumnIds: ["c_posts_author_email"],
        toTableId: "t_users",
        toColumnIds: ["c_users_email"],
      }),
    );
    expect(validateSchema(schema).valid).toBe(true);
  });

  it("reports SET NULL on a column that is not nullable", () => {
    const schema = addForeignKey(
      createBlogSchema(),
      createForeignKey({
        id: "fk_set_null",
        fromTableId: "t_posts",
        fromColumnIds: ["c_posts_author_id"],
        toTableId: "t_users",
        toColumnIds: ["c_users_id"],
        onDelete: "set_null",
      }),
    );
    expect(codes(schema)).toContain("fk_set_null_on_non_nullable");
  });

  it("reports duplicate constraint names", () => {
    let schema = addForeignKey(
      createBlogSchema(),
      createForeignKey({
        id: "fk_a",
        name: "same_name",
        fromTableId: "t_posts",
        fromColumnIds: ["c_posts_author_id"],
        toTableId: "t_users",
        toColumnIds: ["c_users_id"],
      }),
    );
    schema = addForeignKey(
      schema,
      createForeignKey({
        id: "fk_b",
        name: "same_name",
        fromTableId: "t_posts",
        fromColumnIds: ["c_posts_author_id"],
        toTableId: "t_users",
        toColumnIds: ["c_users_id"],
      }),
    );
    expect(codes(schema)).toContain("duplicate_constraint_name");
  });

  it("reports a record key that does not match the entity id", () => {
    const schema = createBlogSchema();
    const users = getTable(schema, "t_users");
    if (!users) throw new Error("missing fixture table");
    const broken = { ...schema, tables: { ...schema.tables, wrong_key: users } };
    expect(codes(broken)).toContain("id_mismatch");
  });
});
