import { apiRequest, apiRequestData } from "@/lib/api/client";
import type { Company, CompanyInput } from "../types/company";

type GetAccessToken = () => Promise<string | null>;

export const companiesApi = {
  list(getAccessToken: GetAccessToken) {
    return apiRequestData<Company[]>("/companies", { getAccessToken });
  },

  create(getAccessToken: GetAccessToken, input: CompanyInput) {
    return apiRequestData<Company>("/companies", {
      method: "POST",
      getAccessToken,
      json: input,
    });
  },

  update(
    getAccessToken: GetAccessToken,
    companyId: string,
    input: CompanyInput,
  ) {
    return apiRequestData<Company>(`/companies/${companyId}`, {
      method: "PATCH",
      getAccessToken,
      json: input,
    });
  },

  async remove(getAccessToken: GetAccessToken, companyId: string) {
    await apiRequest<void>(`/companies/${companyId}`, {
      method: "DELETE",
      getAccessToken,
    });
  },
};
