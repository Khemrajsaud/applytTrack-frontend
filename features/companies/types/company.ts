export interface Company {
  id: string;
  userId: string;
  name: string;
  website: string | null;
  location: string | null;
  industry: string | null;
}

export interface CompanyInput {
  name: string;
  website?: string;
  location?: string;
  industry?: string;
}
