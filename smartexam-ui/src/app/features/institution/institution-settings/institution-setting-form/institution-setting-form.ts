import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ElementRef,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CommonModule } from '@angular/common';

import {
  InstitutionSettings,
  CreateInstitutionSettingsRequest,
  UpdateInstitutionSettingsRequest
} from '../models/institution-settings.model';

@Component({
  selector: 'app-institution-setting-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './institution-setting-form.html',
  styleUrls: ['./institution-setting-form.scss']
})
export class InstitutionSettingForm implements OnChanges {

  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly organizationId = 1;
  @Input() institutionSettings: InstitutionSettings | null = null;
  @Input() loading = false;
  @Input() saving = false;

  @Output() save = new EventEmitter<
    CreateInstitutionSettingsRequest | UpdateInstitutionSettingsRequest
  >();

  @Output() cancel = new EventEmitter<void>();

  @Output() uploadLogo = new EventEmitter<File>();

  @ViewChild('logoInput')
  logoInput!: ElementRef<HTMLInputElement>;

  selectedLogoFile: File | null = null;

  existingLogoUrl = '';
  logoPreviewUrl = '';

  readonly form = this.fb.nonNullable.group({
    institutionName: [
      '',
      [
        Validators.required,
        Validators.maxLength(150)
      ]
    ],

    institutionCode: [
      '',
      [
        Validators.required,
        Validators.maxLength(50)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]
    ],

    website: [
      '',
      [
        Validators.pattern(
          /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/
        )
      ]
    ],

    address: [
      '',
      [
        Validators.required,
        Validators.maxLength(250)
      ]
    ],

    city: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    state: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    country: [
      'India',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    postalCode: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{6}$/)
      ]
    ],

    logoUrl: [
      ''
    ],

    active: [
      true
    ]
  });

  ngOnChanges(changes: SimpleChanges): void {

    if (
      changes['institutionSettings'] &&
      this.institutionSettings
    ) {
      this.loadInstitutionSettings(
        this.institutionSettings
      );
    }
  }

  private loadInstitutionSettings(
    settings: InstitutionSettings
  ): void {

    this.form.patchValue({
      institutionName: settings.institutionName ?? '',
      institutionCode: settings.institutionCode ?? '',
      email: settings.email ?? '',
      phone: settings.phone ?? '',
      website: settings.website ?? '',
      address: settings.address ?? '',
      city: settings.city ?? '',
      state: settings.state ?? '',
      country: settings.country ?? 'India',
      postalCode: settings.postalCode ?? '',
      logoUrl: settings.logoUrl ?? '',
      active: settings.active ?? true
    });

    this.existingLogoUrl = settings.logoUrl ?? '';
    this.logoPreviewUrl = this.existingLogoUrl;

    this.selectedLogoFile = null;
    this.cdr.detectChanges();
    this.clearFileInput();
  }

  onLogoSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      this.clearFileInput();
      return;
    }

    const maxFileSize = 2 * 1024 * 1024;

    if (file.size > maxFileSize) {
      alert('Logo image size must be less than 2 MB.');
      this.clearFileInput();
      return;
    }

    this.selectedLogoFile = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.logoPreviewUrl = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  resetLogo(): void {

    this.selectedLogoFile = null;

    this.logoPreviewUrl = this.existingLogoUrl;

    this.form.patchValue({
      logoUrl: this.existingLogoUrl
    });

    this.clearFileInput();
  }

  removeLogo(): void {

    this.selectedLogoFile = null;
    this.logoPreviewUrl = '';

    this.form.patchValue({
      logoUrl: ''
    });

    this.clearFileInput();
  }

  private clearFileInput(): void {

    if (this.logoInput) {
      this.logoInput.nativeElement.value = '';
    }
  }

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();

    const request:
      CreateInstitutionSettingsRequest |
      UpdateInstitutionSettingsRequest = {

      ...formValue,

      organizationId: this.organizationId

    };

    this.save.emit(request);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  get isEditMode(): boolean {
    return !!this.institutionSettings?.id;
  }

  get logoSelected(): boolean {
    return !!this.selectedLogoFile;
  }
}
