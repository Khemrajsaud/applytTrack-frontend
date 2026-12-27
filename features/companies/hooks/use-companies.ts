"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { companiesApi } from "../api/companies-api";
import type { Company, CompanyInput } from "../types/company";

type GetAccessToken = () => Promise<string | null>;

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function sortCompanies(companies: Company[]): Company[] {
  return [...companies].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
}

export function useCompanies(
  getAccessToken: GetAccessToken,
  userId: string | null,
) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loadedForUser, setLoadedForUser] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const getAccessTokenRef = useRef(getAccessToken);

  useEffect(() => {
    getAccessTokenRef.current = getAccessToken;
  }, [getAccessToken]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;
    void companiesApi
      .list(getAccessTokenRef.current)
      .then((result) => {
        if (active) {
          setCompanies(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoadedForUser(userId);
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const refresh = useCallback(async () => {
    if (!userId) {
      return;
    }

    setError(null);
    setLoadedForUser(null);

    try {
      setCompanies(await companiesApi.list(getAccessTokenRef.current));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadedForUser(userId);
    }
  }, [userId]);

  const createCompany = useCallback(async (input: CompanyInput) => {
    const company = await companiesApi.create(
      getAccessTokenRef.current,
      input,
    );
    setCompanies((current) => sortCompanies([...current, company]));
    return company;
  }, []);

  const updateCompany = useCallback(
    async (companyId: string, input: CompanyInput) => {
      const company = await companiesApi.update(
        getAccessTokenRef.current,
        companyId,
        input,
      );
      setCompanies((current) =>
        sortCompanies(
          current.map((item) => (item.id === company.id ? company : item)),
        ),
      );
      return company;
    },
    [],
  );

  const deleteCompany = useCallback(async (companyId: string) => {
    await companiesApi.remove(getAccessTokenRef.current, companyId);
    setCompanies((current) =>
      current.filter((company) => company.id !== companyId),
    );
  }, []);

  return {
    companies,
    isLoading: Boolean(userId && loadedForUser !== userId),
    error,
    refresh,
    createCompany,
    updateCompany,
    deleteCompany,
  };
}
