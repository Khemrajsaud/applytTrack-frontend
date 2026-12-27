"use client";

import { useState, type FormEvent } from "react";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { Company, CompanyInput } from "../types/company";

interface CompanyFormDrawerProps {
  open: boolean;
  company: Company | null;
  onOpenChange: (open: boolean) => void;
  onSave: (input: CompanyInput) => Promise<void>;
}

interface CompanyFormValues {
  name: string;
  website: string;
  location: string;
  industry: string;
}

const emptyValues: CompanyFormValues = {
  name: "",
  website: "",
  location: "",
  industry: "",
};

const inputClassName =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function CompanyFormDrawer({
  open,
  company,
  onOpenChange,
  onSave,
}: CompanyFormDrawerProps) {
  const [values, setValues] = useState<CompanyFormValues>(() =>
    company
      ? {
          name: company.name,
          website: company.website ?? "",
          location: company.location ?? "",
          industry: company.industry ?? "",
        }
      : emptyValues,
  );
  const [isSaving, setIsSaving] = useState(false);
  const isEditing = company !== null;

  function updateField(field: keyof CompanyFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await onSave({
        name: values.name.trim(),
        website: values.website.trim(),
        location: values.location.trim(),
        industry: values.industry.trim(),
      });
      toast.add({
        title: isEditing ? "Company updated" : "Company added",
        description: `${values.name.trim()} was saved.`,
        type: "success",
      });
      onOpenChange(false);
    } catch (error) {
      toast.add({
        title: "Could not save company",
        description: getErrorMessage(error),
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      swipeDirection="right"
    >
      <DrawerContent className="ml-auto h-dvh w-full max-w-lg border-l bg-background">
        <DrawerHeader className="border-b p-6 text-left">
          <DrawerTitle>{isEditing ? "Edit company" : "Add company"}</DrawerTitle>
          <DrawerDescription>
            Save company details to keep your job search organized.
          </DrawerDescription>
        </DrawerHeader>

        <form
          id="company-form"
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-5 overflow-y-auto p-6">
            <label className="grid gap-2 text-sm font-medium">
              Company name
              <input
                autoFocus
                required
                maxLength={200}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={inputClassName}
                placeholder="e.g. Acme Technologies"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Website
              <input
                maxLength={2048}
                value={values.website}
                onChange={(event) => updateField("website", event.target.value)}
                className={inputClassName}
                placeholder="https://example.com"
                inputMode="url"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Location
              <input
                maxLength={200}
                value={values.location}
                onChange={(event) => updateField("location", event.target.value)}
                className={inputClassName}
                placeholder="e.g. Kathmandu, Nepal"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Industry
              <input
                maxLength={200}
                value={values.industry}
                onChange={(event) => updateField("industry", event.target.value)}
                className={inputClassName}
                placeholder="e.g. Software"
              />
            </label>
          </div>

          <DrawerFooter className="flex-row justify-end border-t bg-background p-6">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="company-form"
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add company"}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
