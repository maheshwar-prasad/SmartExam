import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import {
  ActivatedRoute,
  Router
} from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { Syllabus } from '../../models/syllabus.model';
import { SyllabusService } from '../../services/syllabus.service';

@Component({
  selector: 'app-syllabus-view',
  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl: './syllabus-view.html',
  styleUrl: './syllabus-view.scss'
})
export class SyllabusViewComponent implements OnInit {

  private readonly syllabusService =
    inject(SyllabusService);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // DATA
  // =========================================================

  syllabus: Syllabus | null = null;

  syllabusId: number | null = null;


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  errorMessage = '';

  successMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (!id) {

      this.errorMessage =
        'Invalid syllabus ID.';

      return;
    }

    this.syllabusId =
      Number(id);

    this.loadSyllabus();
  }


  // =========================================================
  // LOAD
  // =========================================================

  private loadSyllabus(): void {

    if (!this.syllabusId) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.syllabusService
      .getById(this.syllabusId)
      .subscribe({

        next: (response: Syllabus) => {

          this.syllabus = response;

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error: any) => {

          console.error(
            'Failed to load syllabus:',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ||
            'Failed to load syllabus.';
        }

      });
  }


  // =========================================================
  // EDIT
  // =========================================================

  editSyllabus(): void {

    if (!this.syllabusId) {
      return;
    }

    this.router.navigate([
      '/academics/syllabus/edit',
      this.syllabusId
    ]);
  }


  // =========================================================
  // BACK
  // =========================================================

  goBack(): void {

    this.router.navigate([
      '/academics/syllabus'
    ]);
  }


  // =========================================================
  // STATUS
  // =========================================================

  toggleStatus(): void {

    if (!this.syllabus) {
      return;
    }

    this.errorMessage = '';

    this.successMessage = '';

    const request =
      this.syllabus.active
        ? this.syllabusService.deactivate(
            this.syllabus.id
          )
        : this.syllabusService.activate(
            this.syllabus.id
          );

    request.subscribe({

      next: () => {

        if (!this.syllabus) {
          return;
        }

        this.syllabus.active =
          !this.syllabus.active;

        this.successMessage =
          this.syllabus.active
            ? 'Syllabus activated successfully.'
            : 'Syllabus deactivated successfully.';

        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },

      error: (error: any) => {

        console.error(
          'Failed to update syllabus status:',
          error
        );

        this.errorMessage =
          error?.error?.message ||
          'Failed to update syllabus status.';
      }

    });
  }


  // =========================================================
  // DELETE
  // =========================================================

  deleteSyllabus(): void {

    if (!this.syllabus) {
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${this.syllabus.title}"?`
      );

    if (!confirmed) {
      return;
    }

    this.syllabusService
      .delete(this.syllabus.id)
      .subscribe({

        next: () => {

          this.router.navigate([
            '/academics/syllabus'
          ]);
        },

        error: (error: any) => {

          console.error(
            'Failed to delete syllabus:',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to delete syllabus.';
        }

      });
  }
}
