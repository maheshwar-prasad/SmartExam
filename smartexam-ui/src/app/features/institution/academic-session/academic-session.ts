import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  AcademicSession
} from './academic-session.model';

import {
  AcademicSessionService
} from './academic-session.service';

@Component({
  selector: 'app-academic-session',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './academic-session.html',
  styleUrl: './academic-session.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AcademicSessionComponent implements OnInit {

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly router =
    inject(Router);

  private readonly cdr =
    inject(ChangeDetectorRef);

  academicSessions: AcademicSession[] = [];

  filteredAcademicSessions: AcademicSession[] = [];

  currentAcademicSession: AcademicSession | null = null;

  loading = false;

  actionLoading = false;

  errorMessage = '';

  successMessage = '';

  searchText = '';

  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  ngOnInit(): void {
    this.loadAcademicSessions();
  }

  loadAcademicSessions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({
        next: sessions => {
          this.academicSessions = sessions || [];

          this.setCurrentAcademicSession();

          this.applyFilters();

          this.loading = false;

          this.cdr.markForCheck();
        },

        error: error => {
          console.error(
            'Unable to load academic sessions:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to load academic sessions.';

          this.cdr.markForCheck();
        }
      });
  }

  setCurrentAcademicSession(): void {
    this.currentAcademicSession =
      this.academicSessions.find(
        session => session.currentSession === true
      ) || null;
  }

  applyFilters(): void {
    const searchValue =
      this.searchText.trim().toLowerCase();

    this.filteredAcademicSessions =
      this.academicSessions.filter(session => {

        const matchesSearch =
          !searchValue ||
          session.name
            ?.toLowerCase()
            .includes(searchValue);

        const matchesStatus =
          this.statusFilter === 'ALL' ||
          (
            this.statusFilter === 'ACTIVE' &&
            session.active === true
          ) ||
          (
            this.statusFilter === 'INACTIVE' &&
            session.active === false
          );

        return matchesSearch && matchesStatus;
      });
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = 'ALL';

    this.applyFilters();
  }

  openCreateForm(): void {
    this.router.navigate([
      '/institution/academic-sessions/new'
    ]);
  }

  openEditForm(
    session: AcademicSession
  ): void {

    if (!session?.id) {
      return;
    }

    this.router.navigate([
      '/institution/academic-sessions',
      session.id,
      'edit'
    ]);
  }

  activateSession(
    session: AcademicSession
  ): void {

    if (!session?.id || this.actionLoading) {
      return;
    }

    this.actionLoading = true;
    this.clearMessages();

    this.academicSessionService
      .activateAcademicSession(session.id)
      .subscribe({
        next: () => {
          session.active = true;

          this.actionLoading = false;

          this.successMessage =
            'Academic session activated successfully.';

          this.applyFilters();

          this.cdr.markForCheck();
        },

        error: error => {
          console.error(
            'Unable to activate academic session:',
            error
          );

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to activate academic session.';

          this.cdr.markForCheck();
        }
      });
  }

  deactivateSession(
    session: AcademicSession
  ): void {

    if (!session?.id || this.actionLoading) {
      return;
    }

    this.actionLoading = true;
    this.clearMessages();

    this.academicSessionService
      .deactivateAcademicSession(session.id)
      .subscribe({
        next: () => {
          session.active = false;

          if (
            this.currentAcademicSession?.id === session.id
          ) {
            this.currentAcademicSession = null;
          }

          this.actionLoading = false;

          this.successMessage =
            'Academic session deactivated successfully.';

          this.applyFilters();

          this.cdr.markForCheck();
        },

        error: error => {
          console.error(
            'Unable to deactivate academic session:',
            error
          );

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to deactivate academic session.';

          this.cdr.markForCheck();
        }
      });
  }

  deleteSession(
    session: AcademicSession
  ): void {

    if (!session?.id || this.actionLoading) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete academic session "${session.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.actionLoading = true;
    this.clearMessages();

    this.academicSessionService
      .deleteAcademicSession(session.id)
      .subscribe({
        next: () => {
          this.academicSessions =
            this.academicSessions.filter(
              item => item.id !== session.id
            );

          this.setCurrentAcademicSession();

          this.applyFilters();

          this.actionLoading = false;

          this.successMessage =
            'Academic session deleted successfully.';

          this.cdr.markForCheck();
        },

        error: error => {
          console.error(
            'Unable to delete academic session:',
            error
          );

          this.actionLoading = false;

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            'Unable to delete academic session.';

          this.cdr.markForCheck();
        }
      });
  }

  formatDate(
    date: string | null | undefined
  ): string {

    if (!date) {
      return '—';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(parsedDate);
  }

  trackBySessionId(
    _index: number,
    session: AcademicSession
  ): number {

    return session.id;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  createAcademicSession(): void {
    this.router.navigate([
      '/institution/academic-sessions/new'
    ]);
  }

  editAcademicSession(id: number): void {
    this.router.navigate([
      '/institution/academic-sessions/edit',
      id
    ]);
  }
}
