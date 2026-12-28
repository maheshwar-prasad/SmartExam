import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { ProgramService } from '../services/program.service';

import { Program } from '../models/program.model';

@Component({
  selector: 'app-program-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './program-view.html',
  styleUrl: './program-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgramViewComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly programService = inject(ProgramService);
   private readonly cdr =
      inject(ChangeDetectorRef);

  program: Program | null = null;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id || Number.isNaN(Number(id))) {
      this.errorMessage = 'Invalid program ID.';
      return;
    }

    this.loadProgram(Number(id));
  }

  private getOrganizationId(): number {
    return Number(
      localStorage.getItem('organizationId') ?? 1
    );
  }

  private loadProgram(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.programService
      .getProgramById(
        id,
        this.getOrganizationId()
      )
      .subscribe({
        next: response => {
          this.program = response;
          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Failed to load program details',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Unable to load program details.';

          this.loading = false;
        }
      });
  }

  getProgramTypeLabel(
    type: string | null | undefined
  ): string {
    if (!type) {
      return '-';
    }

    const typeMap: Record<string, string> = {
      UNDERGRADUATE: 'Undergraduate',
      POSTGRADUATE: 'Postgraduate',
      DIPLOMA: 'Diploma',
      CERTIFICATE: 'Certificate',
      PHD: 'PhD',
      OTHER: 'Other'
    };

    return typeMap[type] ?? type;
  }

  getDurationLabel(): string {
    if (
      !this.program ||
      this.program.duration === null ||
      this.program.duration === undefined ||
      !this.program.durationUnit
    ) {
      return '-';
    }

    const unitMap: Record<string, string> = {
      MONTHS: 'Month',
      YEARS: 'Year',
      SEMESTERS: 'Semester'
    };

    const unit =
      unitMap[this.program.durationUnit] ??
      this.program.durationUnit;

    return this.program.duration === 1
      ? `${this.program.duration} ${unit}`
      : `${this.program.duration} ${unit}s`;
  }

  editProgram(): void {
    if (!this.program) {
      return;
    }

    this.router.navigate([
      '/institution/programs/edit',
      this.program.id
    ]);
  }

  goBack(): void {
    this.router.navigate([
      '/institution/programs'
    ]);
  }
}
