import type { Column, Schema, Table } from "../model";
import { compareStrings } from "./internal";

export function getTable(schema: Schema, tableId: string): Table | undefined {
  return schema.tables[tableId];
}

export function sortedColumns(table: Table): Column[] {
  return Object.values(table.columns).sort(
    (a, b) => a.order - b.order || compareStrings(a.id, b.id),
  );
}

export function nextColumnOrder(table: Table): number {
  const orders = Object.values(table.columns).map((c) => c.order);
  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}
