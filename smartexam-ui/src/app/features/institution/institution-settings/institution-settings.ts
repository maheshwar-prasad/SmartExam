import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';

import {
  InstitutionSettings,
  CreateInstitutionSettingsRequest,
  UpdateInstitutionSettingsRequest
} from './models/institution-settings.model';

import { InstitutionSettingsService } from './services/institution-settings.service';

import { InstitutionSettingForm } from './institution-setting-form/institution-setting-form';

import { InstitutionSettingViewComponent } from './institution-setting-view/institution-setting-view';


@Component({
  selector: 'app-institution-settings',

  standalone: true,

  imports: [
    CommonModule,
    InstitutionSettingForm,
    InstitutionSettingViewComponent
  ],

  templateUrl: './institution-settings.html',

  styleUrls: ['./institution-settings.scss']
})
export class InstitutionSettingsComponent implements OnInit {

  private readonly service =
    inject(InstitutionSettingsService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  institutionSettings:
    InstitutionSettings | null = null;


  readonly organizationId = 1;


  loading = false;

  saving = false;


  errorMessage = '';

  successMessage = '';


  /**
   * true  = open edit form
   * false = open view page
   */
  isEditing = true;


  ngOnInit(): void {

    this.loadInstitutionSettings();

  }


  loadInstitutionSettings(): void {

    this.loading = true;

    this.errorMessage = '';

    this.service
      .getInstitutionSettings()
      .pipe(

        finalize(() => {

          this.loading = false;

          this.cdr.detectChanges();

        })

      )
      .subscribe({

        next: (response) => {

          this.institutionSettings = response;

        },

        error: (error) => {

          console.error(
            'Unable to load institution settings:',
            error
          );

          if (error.status === 404) {

            this.institutionSettings = null;

          } else {

            this.errorMessage =
              'Unable to load institution settings.';

          }

        }

      });

  }


  onSave(
    request:
      CreateInstitutionSettingsRequest |
      UpdateInstitutionSettingsRequest
  ): void {

    this.saving = true;

    this.errorMessage = '';

    this.successMessage = '';


    const requestWithOrganization = {

      ...request,

      organizationId: this.organizationId

    };


    if (this.institutionSettings?.id) {

      this.service
        .updateInstitutionSettings(
          requestWithOrganization as
            UpdateInstitutionSettingsRequest
        )
        .pipe(

          finalize(() => {

            this.saving = false;

          })

        )
        .subscribe({

          next: (response) => {

            this.institutionSettings = response;

            this.successMessage =
              'Institution settings updated successfully.';

            /**
             * Keep edit page open after update.
             */
            this.isEditing = true;

          },

          error: (error) => {

            console.error(
              'Unable to update institution settings:',
              error
            );

            this.errorMessage =
              'Unable to update institution settings.';

          }

        });

    } else {

      this.service
        .createInstitutionSettings(
          requestWithOrganization as
            CreateInstitutionSettingsRequest
        )
        .pipe(

          finalize(() => {

            this.saving = false;

          })

        )
        .subscribe({

          next: (response) => {

            this.institutionSettings = response;

            this.successMessage =
              'Institution settings created successfully.';

            /**
             * Keep edit page open after create.
             */
            this.isEditing = true;

          },

          error: (error) => {

            console.error(
              'Unable to create institution settings:',
              error
            );

            this.errorMessage =
              'Unable to create institution settings.';

          }

        });

    }

  }


  onEdit(): void {

    this.isEditing = true;

  }


  onCancel(): void {

    /**
     * If data exists, go to view page.
     */
    if (this.institutionSettings) {

      this.isEditing = false;

    }

  }


  onActivate(): void {

    if (!this.institutionSettings) {

      return;

    }

    console.log(
      'Activate institution:',
      this.institutionSettings.organizationId
    );

    /**
     * Connect your activate API here.
     */
    this.successMessage =
      'Activate API is not connected yet.';

  }


  onDeactivate(): void {

    if (!this.institutionSettings) {

      return;

    }

    console.log(
      'Deactivate institution:',
      this.institutionSettings.organizationId
    );

    /**
     * Connect your deactivate API here.
     */
    this.successMessage =
      'Deactivate API is not connected yet.';

  }


  onDelete(): void {

    if (!this.institutionSettings) {

      return;

    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this institution?'
    );


    if (!confirmed) {

      return;

    }


    console.log(
      'Delete institution:',
      this.institutionSettings.organizationId
    );

    /**
     * Connect your delete API here.
     */
    this.successMessage =
      'Delete API is not connected yet.';

  }

}
