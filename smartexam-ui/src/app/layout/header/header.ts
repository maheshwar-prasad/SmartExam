
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';

import { AuthService, LoggedInUser } from '../../core/auth/auth';
import { OrganizationBrandingService } from
  '../../core/organization/organization-branding.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MatIconModule, FormsModule, AsyncPipe],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class HeaderComponent {

  @Output() readonly menuToggle = new EventEmitter<void>();

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly brandingService =
    inject(OrganizationBrandingService);

  readonly branding$ = this.brandingService.branding$;

  showUserMenu = false;
  searchText = '';

  constructor() {
    this.brandingService.loadForCurrentUser();
  }

  get user(): LoggedInUser | null {
    return this.authService.getUser();
  }

  get displayName(): string {
    const user = this.user;

    if (!user) return 'Admin User';

    const fullName =
      `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

    if (fullName) return fullName;

    return user.username?.split('@')[0]?.replace(/[._-]/g, ' ')
      || 'Admin User';
  }

  get initials(): string {
    const parts = this.displayName.split(/\s+/).filter(Boolean);

    return parts.length > 1
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : this.displayName.slice(0, 2).toUpperCase();
  }

  get role(): string {
    return this.user?.role
      ?.replace(/^ROLE_/, '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      || 'School Administrator';
  }

  get organizationName(): string {
    const user = this.user as
      (LoggedInUser & {
        organizationName?: string;
        tenantName?: string
      }) | null;

    return user?.organizationName || user?.tenantName || 'MEDHA School';
  }

  get tenantCode(): string {
    const user = this.user;
    return user?.organizationId
      ? `medha-${user.organizationId}`
      : 'medha-school';
  }

  get tenantId(): string {
    return String(this.user?.organizationId ?? '—');
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  profile(): void {
    this.showUserMenu = false;
    this.router.navigate(['/profile']);
  }

  logout(): void {
    this.showUserMenu = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onSearch(): void {
    const value = this.searchText.trim();

    if (!value) return;

    // Global search will be connected when its API/route is available.
  }
}
