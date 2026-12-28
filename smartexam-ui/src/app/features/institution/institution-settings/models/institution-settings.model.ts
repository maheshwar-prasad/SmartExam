  export interface InstitutionSettings {
    id?: number;
    organizationId: number;

    institutionName: string;
    institutionCode: string;

    email: string;
    phone: string;
    website: string;

    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;

    logoUrl: string;
    active: boolean;

    createdAt?: string;
    updatedAt?: string;
  }

  export interface CreateInstitutionSettingsRequest {
    organizationId: number;

    institutionName: string;
    institutionCode: string;

    email: string;
    phone: string;
    website: string;

    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;

    logoUrl: string;
    active: boolean;
  }

  export interface UpdateInstitutionSettingsRequest {
    organizationId: number;
    institutionName: string;
    institutionCode: string;

    email: string;
    phone: string;
    website: string;

    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;

    logoUrl: string;
    active: boolean;
  }

  export interface LogoUploadResponse {
    logoUrl: string;
  }
