"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Company } from "../types/company";

interface DeleteCompanyDialogProps {
  company: Company | null;
  onClose: () => void;
  onConfirm: (companyId: string) => Promise<void>;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function DeleteCompanyDialog({
  company,
  onClose,
  onConfirm,
}: DeleteCompanyDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!company) {
      return;
    }

    setIsDeleting(true);
    try {
      await onConfirm(company.id);
      toast.add({
        title: "Company deleted",
        description: `${company.name} was removed from your companies.`,
        type: "success",
      });
      onClose();
    } catch (error) {
      toast.add({
        title: "Could not delete company",
        description: getErrorMessage(error),
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog
      open={company !== null}
      onOpenChange={(open) => {
        if (!open && !isDeleting) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete company?</AlertDialogTitle>
          <AlertDialogDescription>
            {company
              ? `This will permanently delete ${company.name}. This action cannot be undone.`
              : "This action cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting || company === null}
            onClick={handleDelete}
          >
            {isDeleting ? "Deleting..." : "Delete company"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
