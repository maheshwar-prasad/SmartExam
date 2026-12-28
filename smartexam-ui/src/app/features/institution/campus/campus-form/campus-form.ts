
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  finalize,
  firstValueFrom
} from 'rxjs';

import {
  Campus,
  CampusCreateRequest,
  CampusUpdateRequest
} from '../campus.model';

import {
  CampusService
} from '../campus.service';

import {
  OrganizationService
} from '../../organization-profile/organization.service';

import {
  Organization,
  PageResponse
} from '../../organization-profile/organization.model';


@Component({
  selector: 'app-campus-form',

  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule
  ],

  templateUrl: './campus-form.html',

  styleUrls: ['./campus-form.scss']
})
export class CampusFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  private readonly campusService =
    inject(CampusService);

  private readonly organizationService =
    inject(OrganizationService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  // =========================================================
  // STATE
  // =========================================================

  organizations: Organization[] = [];

  isEditMode = false;

  campusId: number | null = null;

  loading = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // FORM
  // =========================================================

  campusForm = this.fb.group({

    organizationId: [
      null as number | null,
      Validators.required
    ],

    name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(150)
      ]
    ],

    code: [
      {
        value: '',
        disabled: true
      }
    ],

    address: [
      '',
      Validators.maxLength(500)
    ],

    city: [
      '',
      Validators.maxLength(100)
    ],

    state: [
      '',
      Validators.maxLength(100)
    ],

    postalCode: [
      '',
      Validators.maxLength(20)
    ],

    contactNumber: [
      '',
      [
        Validators.maxLength(20)
      ]
    ],

    email: [
      '',
      [
        Validators.email,
        Validators.maxLength(150)
      ]
    ],

    description: [
      '',
      Validators.maxLength(1000)
    ],

    active: [
      true
    ]

  });


  // =========================================================
  // GETTERS
  // =========================================================

  get organizationId() {
    return this.campusForm.controls.organizationId;
  }

  get name() {
    return this.campusForm.controls.name;
  }

  get code() {
    return this.campusForm.controls.code;
  }

  get address() {
    return this.campusForm.controls.address;
  }

  get city() {
    return this.campusForm.controls.city;
  }

  get state() {
    return this.campusForm.controls.state;
  }

  get postalCode() {
    return this.campusForm.controls.postalCode;
  }

  get contactNumber() {
    return this.campusForm.controls.contactNumber;
  }

  get email() {
    return this.campusForm.controls.email;
  }

  get description() {
    return this.campusForm.controls.description;
  }

  get active() {
    return this.campusForm.controls.active;
  }


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    this.loadOrganizations();

    this.setupOrganizationChange();

    this.setupCampusNameChange();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {

      this.isEditMode = true;

      this.campusId = Number(id);

      this.loadCampus(this.campusId);

    }

  }


  // =========================================================
  // LOAD ORGANIZATIONS
  // =========================================================

  loadOrganizations(): void {

    this.loading = true;

    this.errorMessage = '';

    this.organizationService
      .getOrganizations(0, 100)
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({

        next: (response: PageResponse<Organization>) => {

          this.organizations =
            response.content ?? [];

          if (this.organizations.length === 0) {

            this.errorMessage =
              'No organizations found. Please create an organization first.';

          }

        },

        error: (error: HttpErrorResponse) => {

          console.error(
            'Organization Load Error:',
            error
          );

          this.errorMessage =
            'Unable to load organizations. Please try again.';

        }

      });

  }


  // =========================================================
  // ORGANIZATION CHANGE
  // =========================================================

  setupOrganizationChange(): void {

    this.organizationId.valueChanges.subscribe(
      (organizationId) => {

        this.generateCampusCode();

      }
    );

  }


  // =========================================================
  // CAMPUS NAME CHANGE
  // =========================================================

  setupCampusNameChange(): void {

    this.name.valueChanges.subscribe(
      () => {

        this.generateCampusCode();

      }
    );

  }


  // =========================================================
  // AUTO GENERATE CAMPUS CODE
  // =========================================================

  generateCampusCode(): void {

    const organizationId =
      this.organizationId.value;

    const campusName =
      this.name.value?.trim() ?? '';

    if (!organizationId || !campusName) {

      this.code.setValue('', {
        emitEvent: false
      });

      return;

    }

    const organization =
      this.organizations.find(
        (org: Organization) =>
          org.id === Number(organizationId)
      );

    if (!organization) {

      return;

    }

    const organizationCode =
      organization.code?.trim();

    if (!organizationCode) {

      this.code.setValue('', {
        emitEvent: false
      });

      return;

    }

    const campusCode =
      this.slugify(organizationCode)
      + '-'
      + this.slugify(campusName);

    this.code.setValue(
      campusCode,
      {
        emitEvent: false
      }
    );

  }


  // =========================================================
  // SLUGIFY
  // =========================================================

  private slugify(value: string): string {

    return value
      .toUpperCase()
      .trim()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  }


  // =========================================================
  // LOAD CAMPUS FOR EDIT
  // =========================================================

  loadCampus(id: number): void {

    this.loading = true;

    this.errorMessage = '';

    this.campusService
      .getById(id)
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({

        next: (campus: Campus) => {

          this.campusForm.patchValue({

            organizationId: campus.organizationId,

            name: campus.name,

            code: campus.code,

            address: campus.address,

            city: campus.city,

            state: campus.state,

            postalCode: campus.postalCode,

            contactNumber: campus.contactNumber,

            email: campus.email,

            description: campus.description,

            active: campus.active

          });

        },

        error: (error: HttpErrorResponse) => {

          console.error(
            'Campus Load Error:',
            error
          );

          this.errorMessage =
            'Unable to load campus details.';

        }

      });

  }


  // =========================================================
  // SAVE CAMPUS
  // =========================================================

  async saveCampus(): Promise<void> {

    this.errorMessage = '';

    this.successMessage = '';

    if (this.campusForm.invalid) {

      this.campusForm.markAllAsTouched();

      this.errorMessage =
        'Please fill all required fields correctly.';

      return;

    }

    const organizationId =
      this.organizationId.value;

    const campusName =
      this.name.value?.trim() ?? '';

    const campusCode =
      this.code.getRawValue()?.trim() ?? '';

    if (!organizationId) {

      this.errorMessage =
        'Please select an organization.';

      return;

    }

    if (!campusCode) {

      this.errorMessage =
        'Campus code could not be generated. Please select an organization and enter campus name.';

      return;

    }

    this.saving = true;

    const formValue =
      this.campusForm.getRawValue();


    // =======================================================
    // CREATE REQUEST
    // =======================================================

    const request: CampusCreateRequest = {

      organizationId: Number(organizationId),

      name: campusName,

      code: campusCode,

      address: formValue.address?.trim() || '',

      city: formValue.city?.trim() || '',

      state: formValue.state?.trim() || '',

      postalCode: formValue.postalCode?.trim() || '',

      contactNumber:
        formValue.contactNumber?.trim() || '',

      email: formValue.email?.trim() || '',

      description:
        formValue.description?.trim() || '',

      active: formValue.active ?? true

    };


    try {

      if (this.isEditMode && this.campusId) {

        const updateRequest: CampusUpdateRequest = {
          ...request
        };

        const response =
          await firstValueFrom(
            this.campusService.update(
              this.campusId,
              updateRequest
            )
          );

        console.log(
          'Campus Updated:',
          response
        );

        this.successMessage =
          'Campus updated successfully.';

      } else {

        const response =
          await firstValueFrom(
            this.campusService.create(request)
          );

        console.log(
          'Campus Created:',
          response
        );

        this.successMessage =
          'Campus created successfully.';

      }

      setTimeout(() => {

        this.router.navigate([
          '/institution/campuses'
        ]);

      }, 1000);

    } catch (error) {

      console.error(
        'Campus Save Error:',
        error
      );

      const httpError =
        error as HttpErrorResponse;

      if (httpError.status === 404) {

        this.errorMessage =
          'Campus API not found. Please verify the backend URL and endpoint.';

      } else if (httpError.status === 400) {

        this.errorMessage =
          httpError.error?.message ||
          'Invalid campus data. Please check the form.';

      } else if (httpError.status === 409) {

        this.errorMessage =
          'Campus code or name already exists.';

      } else {

        this.errorMessage =
          httpError.error?.message ||
          'Unable to save campus. Please try again.';

      }

    } finally {

      this.saving = false;

    }

  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/institution/campuses'
    ]);

  }

}
