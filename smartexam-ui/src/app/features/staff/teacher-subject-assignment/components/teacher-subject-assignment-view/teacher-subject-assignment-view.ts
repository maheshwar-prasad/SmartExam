import { CommonModule } from '@angular/common';
import { Component, OnInit, inject , ChangeDetectorRef} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';

import { TeacherSubjectAssignment } from '../../models/teacher-subject-assignment.model';
import { TeacherSubjectAssignmentService } from '../../services/teacher-subject-assignment.service';

@Component({
  selector: 'app-teacher-subject-assignment-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './teacher-subject-assignment-view.html',
  styleUrl: './teacher-subject-assignment-view.scss'
})
export class TeacherSubjectAssignmentViewComponent
  implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly assignmentService =
    inject(TeacherSubjectAssignmentService);
   private readonly cdr = inject(ChangeDetectorRef);

  // =========================================================
  // STATE
  // =========================================================

  assignment: TeacherSubjectAssignment | null = null;

  assignmentId: number | null = null;

  loading = false;

  errorMessage = '';


  // =========================================================
  // INIT
  // =========================================================

  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (!id || Number.isNaN(id)) {

      this.errorMessage =
        'Invalid teacher subject assignment ID.';

      return;
    }

    this.assignmentId = id;

    this.loadAssignment(id);
  }


  // =========================================================
  // LOAD ASSIGNMENT
  // =========================================================

  private loadAssignment(id: number): void {

    this.loading = true;

    this.errorMessage = '';

    this.assignmentService
      .getAssignmentById(id)
      .subscribe({

        next: (assignment) => {

          this.assignment = assignment;

          this.loading = false;
          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Error loading teacher subject assignment:',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ??
            'Unable to load teacher subject assignment.';
        }

      });
  }


  // =========================================================
  // EDIT
  // =========================================================

  editAssignment(): void {

    if (!this.assignmentId) {
      return;
    }

    this.router.navigate([
      '/staff/teacher-subject-assignments/edit',
      this.assignmentId
    ]);
  }


  // =========================================================
  // BACK
  // =========================================================

  goBack(): void {

    this.router.navigate([
      '/staff/teacher-subject-assignments'
    ]);
  }

}
