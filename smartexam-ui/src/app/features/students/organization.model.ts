export interface Organization {
  id: number;
  name: string;
  code: string;
  email?: string;
  mobile?: string;
  address?: string;
  active: boolean;
}

export interface OrganizationPageResponse {
  content: Organization[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}
