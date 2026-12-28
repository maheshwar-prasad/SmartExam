export interface Organization {

  id: number;

  name: string;

  code: string;

  email: string;

  mobile?: string | null;

  address?: string | null;

  active: boolean;

  logoPath?: string | null;

  logoContentType?: string | null;

  logoOriginalFileName?: string | null;

}


/**
 * Request used for creating an organization.
 */
  export interface OrganizationCreateRequest {

    name: string;

    code: string;

    email: string;

    mobile?: string;

    address?: string;

  }


/**
 * Request used for updating an organization.
 */
    export interface OrganizationUpdateRequest {

      name: string;

      code: string;

      email: string;

      mobile?: string;

      address?: string;

    }



/**
 * Generic paginated response.
 */
    export interface PageResponse<T> {

      content: T[];

      totalElements: number;

      totalPages: number;

      size: number;

      number: number;

      first?: boolean;

      last?: boolean;

      numberOfElements?: number;

      empty?: boolean;

    }
