"use client";

import * as React from "react";
import {
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const adminTableFeatures = tableFeatures({});

export type AdminTableFeatures = typeof adminTableFeatures;

export interface AdminTableProps<TData extends RowData> {
  data: TData[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<AdminTableFeatures, TData, any>[];
  loading?: boolean;
  loadingRows?: number;
  emptyState?: React.ReactNode;
  caption?: string;
  className?: string;
}

export function AdminTable<TData extends RowData>({
  data,
  columns,
  loading = false,
  loadingRows = 5,
  emptyState,
  caption,
  className,
}: AdminTableProps<TData>) {
  const table = useTable({
    features: adminTableFeatures,
    columns,
    data,
  });

  if (loading) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-card",
          className,
        )}
      >
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: loadingRows }).map((_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div
      className={cn(
        "relative w-full min-w-0 max-w-full overflow-x-auto rounded-lg border border-border bg-card",
        className,
      )}
    >
      <table className="w-full border-collapse text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="border-b border-border bg-muted/60 text-xs font-medium text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  scope="col"
                  className="px-4 py-3 text-start whitespace-nowrap"
                >
                  {header.isPlaceholder ? null : (
                    <table.FlexRender header={header} />
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-border">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="transition-colors hover:bg-muted/40 dark:hover:bg-elevated/70"
            >
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 align-middle text-start">
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
