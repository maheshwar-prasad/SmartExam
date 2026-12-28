import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { GradingSystem } from '../../models/grading-system.model';
import { GradingSystemService } from '../../services/grading-system.service';

@Component({
  selector: 'app-grading-system-view',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './grading-system-view.html',
  styleUrl: './grading-system-view.scss'
})
export class GradingSystemViewComponent implements OnInit {
  gradingSystem?: GradingSystem;
  loading = false;
  errorMessage = '';
  private readonly cdr = inject(ChangeDetectorRef);
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly gradingSystemService: GradingSystemService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || Number.isNaN(id)) {
      this.errorMessage = 'Invalid grading system ID.';
      return;
    }

    this.loadGradingSystem(id);
  }

  loadGradingSystem(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.gradingSystemService.getById(id).subscribe({
      next: data => {
        this.gradingSystem = {
          ...data,
          grades: [...(data.grades ?? [])].sort(
            (a, b) => a.displayOrder - b.displayOrder
          )
        };
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage =
          error?.error?.message ?? 'Unable to load grading system details.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get passingGradesCount(): number {
    return this.gradingSystem?.grades.filter(g => g.passing).length ?? 0;
  }

  get failingGradesCount(): number {
    return this.gradingSystem?.grades.filter(g => !g.passing).length ?? 0;
  }

  edit(): void {
    if (this.gradingSystem) {
      this.router.navigate([
        '/academics/grading-systems/edit',
        this.gradingSystem.id
      ]);
    }
  }

  backToList(): void {
    this.router.navigate(['/academics/grading-systems']);
  }
}
