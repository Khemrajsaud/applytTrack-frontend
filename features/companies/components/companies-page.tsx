"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { useCompanies } from "../hooks/use-companies";
import type { Company, CompanyInput } from "../types/company";
import { CompanyFormDrawer } from "./company-form-drawer";
import { CompaniesTable } from "./companies-table";
import { DeleteCompanyDialog } from "./delete-company-dialog";

export function CompaniesPage() {
  const { getAccessToken, isRestoring, userId } = useAuth();
  const {
    companies,
    isLoading,
    error,
    refresh,
    createCompany,
    updateCompany,
    deleteCompany,
  } = useCompanies(getAccessToken, userId);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return companies;
    }

    return companies.filter((company) =>
      [company.name, company.website, company.location, company.industry]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(query)),
    );
  }, [companies, search]);

  function openCreateDrawer() {
    setEditingCompany(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(company: Company) {
    setEditingCompany(company);
    setDrawerOpen(true);
  }

  async function saveCompany(input: CompanyInput) {
    if (editingCompany) {
      await updateCompany(editingCompany.id, input);
      return;
    }

    await createCompany(input);
  }

  async function removeCompany(companyId: string) {
    await deleteCompany(companyId);
  }


  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Companies
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep the companies you’re interested in organized.
          </p>
        </div>
        <Button onClick={openCreateDrawer}>
          <Plus />
          Add company
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search companies..."
            aria-label="Search companies"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {companies.length} {companies.length === 1 ? "company" : "companies"}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">{error}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void refresh()}
          >
            Try again
          </Button>
        </div>
      )}

      <CompaniesTable
        companies={filteredCompanies}
        isLoading={isRestoring || isLoading}
        emptyMessage={
          search.trim()
            ? "No companies match your search."
            : "No companies yet. Add a company to get started."
        }
        onEdit={openEditDrawer}
        onDelete={setCompanyToDelete}
      />

      {drawerOpen && (
        <CompanyFormDrawer
          open={drawerOpen}
          company={editingCompany}
          onOpenChange={setDrawerOpen}
          onSave={saveCompany}
        />
      )}

      <DeleteCompanyDialog
        company={companyToDelete}
        onClose={() => setCompanyToDelete(null)}
        onConfirm={removeCompany}
      />

    </section>
  );
}
