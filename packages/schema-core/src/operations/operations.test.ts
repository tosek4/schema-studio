import { describe, expect, it } from "vitest";
import type { Schema } from "../model";
import {
  SchemaOperationError,
  addColumn,
  addForeignKey,
  addIndex,
  addTable,
  createColumn,
  createForeignKey,
  createIndex,
  createTable,
  getTable,
  moveColumn,
  removeColumn,
  removeForeignKey,
  removeTable,
  sortedColumns,
  updateColumn,
  updateTable,
} from "./index";
import { createBlogSchema } from "../testing/fixtures";

function columnNames(schema: Schema, tableId: string): string[] {
  const table = getTable(schema, tableId);
  if (!table) throw new Error(`missing table ${tableId}`);
  return sortedColumns(table).map((column) => column.name);
}

describe("tables and columns", () => {
  it("appends columns in the order they were added", () => {
    expect(columnNames(createBlogSchema(), "t_users")).toEqual(["id", "email", "created_at"]);
  });

  it("moves a column by changing its order", () => {
    const schema = moveColumn(createBlogSchema(), "t_users", "c_users_created_at", -1);
    expect(columnNames(schema, "t_users")).toEqual(["created_at", "id", "email"]);
  });

  it("renames and moves a table", () => {
    const schema = updateTable(createBlogSchema(), "t_users", {
      name: "accounts",
      position: { x: 10, y: 20 },
    });
    expect(getTable(schema, "t_users")).toMatchObject({
      name: "accounts",
      position: { x: 10, y: 20 },
    });
  });

  it("rejects duplicate ids and unknown tables", () => {
    const schema = createBlogSchema();
    expect(() => addTable(schema, createTable({ id: "t_users", name: "again" }))).toThrow(
      SchemaOperationError,
    );
    expect(() => addColumn(schema, "nope", createColumn({ name: "x" }))).toThrow(
      SchemaOperationError,
    );
  });

  it("makes a column not null when it becomes a primary key", () => {
    let schema = addColumn(
      createBlogSchema(),
      "t_users",
      createColumn({ id: "c_extra", name: "extra" }),
    );
    schema = updateColumn(schema, "t_users", "c_extra", { primaryKey: true });
    expect(getTable(schema, "t_users")?.columns["c_extra"]).toMatchObject({
      primaryKey: true,
      nullable: false,
    });
  });

  it("clears the length when a column stops being varchar", () => {
    const schema = updateColumn(createBlogSchema(), "t_users", "c_users_email", { type: "text" });
    expect(getTable(schema, "t_users")?.columns["c_users_email"]?.length).toBeNull();
  });

  it("never mutates its input", () => {
    const schema = createBlogSchema();
    const before = JSON.stringify(schema);
    updateColumn(schema, "t_users", "c_users_email", { name: "mail" });
    removeColumn(schema, "t_posts", "c_posts_author_id");
    removeTable(schema, "t_users");
    expect(JSON.stringify(schema)).toBe(before);
  });
});

describe("removing things keeps references clean", () => {
  it("removes foreign keys that use a removed column", () => {
    const schema = removeColumn(createBlogSchema(), "t_posts", "c_posts_author_id");
    expect(schema.foreignKeys).toEqual({});
    expect(columnNames(schema, "t_posts")).toEqual(["id", "title", "body"]);
  });

  it("removes foreign keys that point at a removed column", () => {
    const schema = removeColumn(createBlogSchema(), "t_users", "c_users_id");
    expect(schema.foreignKeys).toEqual({});
  });

  it("removes indexes that contain a removed column", () => {
    let schema = addIndex(
      createBlogSchema(),
      "t_users",
      createIndex({ id: "i_email", name: "users_email_idx", columnIds: ["c_users_email"] }),
    );
    schema = removeColumn(schema, "t_users", "c_users_email");
    expect(getTable(schema, "t_users")?.indexes).toEqual({});
  });

  it("removes foreign keys on both sides when a table is removed", () => {
    const schema = removeTable(createBlogSchema(), "t_users");
    expect(Object.keys(schema.tables)).toEqual(["t_posts"]);
    expect(schema.foreignKeys).toEqual({});
  });

  it("removes a single foreign key", () => {
    const schema = removeForeignKey(createBlogSchema(), "fk_posts_author");
    expect(schema.foreignKeys).toEqual({});
  });
});

describe("foreign key checks", () => {
  it("requires the same number of columns on both sides", () => {
    const fk = createForeignKey({
      fromTableId: "t_posts",
      fromColumnIds: ["c_posts_id", "c_posts_title"],
      toTableId: "t_users",
      toColumnIds: ["c_users_id"],
    });
    expect(() => addForeignKey(createBlogSchema(), fk)).toThrow(SchemaOperationError);
  });

  it("requires the columns to exist", () => {
    const fk = createForeignKey({
      fromTableId: "t_posts",
      fromColumnIds: ["missing"],
      toTableId: "t_users",
      toColumnIds: ["c_users_id"],
    });
    expect(() => addForeignKey(createBlogSchema(), fk)).toThrow(SchemaOperationError);
  });
});
