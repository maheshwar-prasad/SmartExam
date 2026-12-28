
export interface Campus {

  id: number;

  organizationId: number;

  name: string;

  code: string;

  address?: string;

  city?: string;

  state?: string;

  postalCode?: string;

  contactNumber?: string;

  email?: string;

  description?: string;

  active: boolean;

  createdAt?: string;

  updatedAt?: string;

}


export interface CampusCreateRequest {

  organizationId: number;

  name: string;

  code: string;

  address?: string;

  city?: string;

  state?: string;

  postalCode?: string;

  contactNumber?: string;

  email?: string;

  description?: string;

  active: boolean;

}


export interface CampusUpdateRequest
  extends CampusCreateRequest {}


export interface PageResponse<T> {

  content: T[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

}
