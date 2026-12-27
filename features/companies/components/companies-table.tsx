"use client";

import { Building2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Company } from "../types/company";
import { CompaniesLoading } from "./companies-loading";

interface CompaniesTableProps {
  companies: Company[];
  isLoading: boolean;
  emptyMessage: string;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
}

function CompanyActions({
  company,
  onEdit,
  onDelete,
}: Pick<CompaniesTableProps, "onEdit" | "onDelete"> & {
  company: Company;
}) {
  return (
    <div className="flex justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Edit ${company.name}`}
        onClick={() => onEdit(company)}
      >
        <Pencil />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${company.name}`}
        className="text-destructive hover:text-destructive"
        onClick={() => onDelete(company)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

export function CompaniesTable({
  companies,
  isLoading,
  emptyMessage,
  onEdit,
  onDelete,
}: CompaniesTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>Company</TableHead>
            <TableHead>Website</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Industry</TableHead>
            <TableHead className="w-24 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={5} className="h-36">
                <CompaniesLoading />
              </TableCell>
            </TableRow>
          ) : companies.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-36 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Building2 className="size-5" />
                  <span>{emptyMessage}</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell className="font-medium text-foreground">
                  {company.name}
                </TableCell>
                <TableCell className="max-w-56 truncate text-muted-foreground">
                  {company.website || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {company.location || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {company.industry || "—"}
                </TableCell>
                <TableCell>
                  <CompanyActions
                    company={company}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
