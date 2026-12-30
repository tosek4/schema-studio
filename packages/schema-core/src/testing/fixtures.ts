import type { Schema } from "../model";
import {
  addColumn,
  addForeignKey,
  addTable,
  createColumn,
  createEmptySchema,
  createForeignKey,
  createTable,
} from "../operations";

/** users (id, email, created_at) and posts (id, author_id, title, body), posts.author_id -> users.id */
export function createBlogSchema(): Schema {
  let schema = createEmptySchema();

  schema = addTable(schema, createTable({ id: "t_users", name: "users" }));
  schema = addColumn(
    schema,
    "t_users",
    createColumn({ id: "c_users_id", name: "id", type: "uuid", primaryKey: true }),
  );
  schema = addColumn(
    schema,
    "t_users",
    createColumn({
      id: "c_users_email",
      name: "email",
      type: "varchar",
      length: 255,
      nullable: false,
      unique: true,
    }),
  );
  schema = addColumn(
    schema,
    "t_users",
    createColumn({
      id: "c_users_created_at",
      name: "created_at",
      type: "timestamptz",
      nullable: false,
      defaultValue: "now()",
    }),
  );

  schema = addTable(
    schema,
    createTable({ id: "t_posts", name: "posts", position: { x: 320, y: 0 } }),
  );
  schema = addColumn(
    schema,
    "t_posts",
    createColumn({ id: "c_posts_id", name: "id", type: "uuid", primaryKey: true }),
  );
  schema = addColumn(
    schema,
    "t_posts",
    createColumn({ id: "c_posts_author_id", name: "author_id", type: "uuid", nullable: false }),
  );
  schema = addColumn(
    schema,
    "t_posts",
    createColumn({ id: "c_posts_title", name: "title", type: "text", nullable: false }),
  );
  schema = addColumn(schema, "t_posts", createColumn({ id: "c_posts_body", name: "body" }));

  schema = addForeignKey(
    schema,
    createForeignKey({
      id: "fk_posts_author",
      fromTableId: "t_posts",
      fromColumnIds: ["c_posts_author_id"],
      toTableId: "t_users",
      toColumnIds: ["c_users_id"],
      onDelete: "cascade",
    }),
  );

  return schema;
}
