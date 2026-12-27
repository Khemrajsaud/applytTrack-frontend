import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CompaniesLoading } from "@/features/companies/components/companies-loading";

export default function Loading() {
  return (
    <section className="mx-auto max-w-7xl space-y-6" aria-busy="true">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Companies
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep the companies you’re interested in organized.
        </p>
      </div>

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
            <TableRow>
              <TableCell colSpan={5} className="h-36">
                <CompaniesLoading />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
