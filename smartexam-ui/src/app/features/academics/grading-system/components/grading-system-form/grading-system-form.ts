import { Component, OnInit , inject, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  GradingSystem,
  GradingSystemGrade,
  GradingSystemRequest
} from '../../models/grading-system.model';
import { GradingSystemService } from '../../services/grading-system.service';
import { AuthService } from '../../../../../core/auth/auth';

@Component({
  selector: 'app-grading-system-form',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './grading-system-form.html',
  styleUrl: './grading-system-form.scss'
})
export class GradingSystemFormComponent implements OnInit {
  organizationId = 0;
  private readonly authService = inject(AuthService);
  gradingSystemId?: number;
  isEditMode = false;
  loading = false;
  saving = false;
  errorMessage = '';

  form: GradingSystemRequest = this.createEmptyForm();
  private readonly cdr = inject(ChangeDetectorRef);
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly gradingSystemService: GradingSystemService
  ) {}

  ngOnInit(): void {
    const organizationId = this.authService.getUser()?.organizationId;

    if (organizationId == null || !Number.isInteger(Number(organizationId)) ||
        Number(organizationId) <= 0) {
      this.errorMessage = 'Organization information is missing. Please log in again.';
      return;
    }

    this.organizationId = Number(organizationId);
    this.form.organizationId = this.organizationId;

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.gradingSystemId = Number(id);
      this.isEditMode = true;
      this.loadGradingSystem();
    } else {
      this.addGrade();
    }
  }

  private createEmptyForm(): GradingSystemRequest {
    return {
      organizationId: this.organizationId,
      name: '',
      code: '',
      description: '',
      active: true,
      grades: []
    };
  }

  private loadGradingSystem(): void {
    if (!this.gradingSystemId) return;

    this.loading = true;

    this.gradingSystemService.getById(this.gradingSystemId).subscribe({
      next: (system: GradingSystem) => {
        this.form = {
          organizationId: system.organizationId,
          name: system.name,
          code: system.code,
          description: system.description ?? '',
          active: system.active,
          grades: (system.grades ?? []).map(grade => ({ ...grade }))
        };

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to load grading system.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  addGrade(): void {
    this.form.grades.push({
      grade: '',
      minimumPercentage: 0,
      maximumPercentage: 0,
      gradePoint: 0,
      remarks: '',
      passing: true,
      displayOrder: this.form.grades.length + 1
    });
  }

  removeGrade(index: number): void {
    this.form.grades.splice(index, 1);
    this.updateDisplayOrder();
  }

  private updateDisplayOrder(): void {
    this.form.grades.forEach((grade, index) => {
      grade.displayOrder = index + 1;
    });
  }

  sortGrades(): void {
    this.form.grades.sort(
      (a, b) => a.minimumPercentage - b.minimumPercentage
    );
    this.updateDisplayOrder();
  }

  validateGrades(): string | null {
    if (this.form.grades.length === 0) {
      return 'Add at least one grade band.';
    }

    const gradeNames = new Set<string>();

    for (const grade of this.form.grades) {
      const normalizedGrade = grade.grade.trim().toUpperCase();

      if (!normalizedGrade) {
        return 'Every grade band must have a grade name.';
      }

      if (gradeNames.has(normalizedGrade)) {
        return `Duplicate grade: ${normalizedGrade}.`;
      }

      gradeNames.add(normalizedGrade);

      if (
        grade.minimumPercentage < 0 ||
        grade.maximumPercentage > 100 ||
        grade.minimumPercentage > grade.maximumPercentage
      ) {
        return `Invalid percentage range for grade ${normalizedGrade}.`;
      }

      if (
        grade.gradePoint !== null &&
        grade.gradePoint < 0
      ) {
        return `Grade points cannot be negative for ${normalizedGrade}.`;
      }
    }

    const sorted = [...this.form.grades].sort(
      (a, b) => a.minimumPercentage - b.minimumPercentage
    );

    for (let i = 1; i < sorted.length; i++) {
      if (
        sorted[i].minimumPercentage <= sorted[i - 1].maximumPercentage
      ) {
        return `Percentage ranges overlap between ${
          sorted[i - 1].grade
        } and ${sorted[i].grade}.`;
      }
    }

    return null;
  }

  save(): void {
    this.errorMessage = '';

    if (!this.form.name.trim() || !this.form.code.trim()) {
      this.errorMessage = 'Name and code are required.';
      return;
    }

    const validationError = this.validateGrades();

    if (validationError) {
      this.errorMessage = validationError;
      return;
    }

    this.saving = true;

    const request: GradingSystemRequest = {
      ...this.form,
      organizationId: this.organizationId,
      name: this.form.name.trim(),
      code: this.form.code.trim().toUpperCase(),
      description: this.form.description?.trim(),
      grades: this.form.grades.map((grade: GradingSystemGrade, index) => ({
        ...grade,
        grade: grade.grade.trim(),
        displayOrder: index + 1
      }))
    };

    const operation = this.isEditMode && this.gradingSystemId
      ? this.gradingSystemService.update(this.gradingSystemId, request)
      : this.gradingSystemService.create(request);

    operation.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/academics/grading-systems']);
      },
      error: error => {
        this.saving = false;
        this.errorMessage =
          error?.error?.message ?? 'Unable to save grading system.';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/academics/grading-systems']);
  }
}
