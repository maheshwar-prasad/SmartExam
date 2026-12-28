import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  InstitutionSettings
} from '../models/institution-settings.model';

@Component({
  selector: 'app-institution-setting-view',

  standalone: true,

  imports: [
    CommonModule
  ],

  templateUrl: './institution-setting-view.html',

  styleUrl: './institution-setting-view.scss'
})
export class InstitutionSettingViewComponent {

  @Input()
  settings: InstitutionSettings | null = null;

  @Input()
  isSaving = false;

  @Output()
  edit = new EventEmitter<void>();

  @Output()
  activate = new EventEmitter<void>();

  @Output()
  deactivate = new EventEmitter<void>();

  @Output()
  deleteInstitution = new EventEmitter<void>();

  /**
   * Backend base URL.
   *
   * Backend returns values such as:
   *
   * uploads/organization-logos/1/logo.jpg
   */
  private readonly backendBaseUrl =
    'http://localhost:8080';

  getLogoUrl(
    logoUrl: string | null | undefined
  ): string {

    if (!logoUrl) {
      return '';
    }

    if (
      logoUrl.startsWith('http://') ||
      logoUrl.startsWith('https://') ||
      logoUrl.startsWith('data:')
    ) {
      return logoUrl;
    }

    const normalizedLogoUrl = logoUrl.startsWith('/')
      ? logoUrl
      : `/${logoUrl}`;

    return `${this.backendBaseUrl}${normalizedLogoUrl}`;
  }

  get isActive(): boolean {
    return this.settings?.active === true;
  }

  onEdit(): void {
    this.edit.emit();
  }

  onActivate(): void {
    this.activate.emit();
  }

  onDeactivate(): void {
    this.deactivate.emit();
  }

  onDelete(): void {
    this.deleteInstitution.emit();
  }
}
