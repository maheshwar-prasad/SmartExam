import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  ParentGuardian,
  ParentGuardianRelation,
  StudentParentGuardian
} from './parent-guardian.model';

import {
  ParentGuardianService
} from './parent-guardian.service';

import {
  StudentService
} from '../students/student.service';

import {
  Student
} from '../students/student.model';

@Component({
  selector: 'app-parent-guardian',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './parent-guardians.html',
  styleUrl: './parent-guardians.scss'
})
export class ParentGuardianView implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ParentGuardianService);
  private readonly studentService = inject(StudentService);
  private readonly cdr = inject(ChangeDetectorRef);

  parentGuardian: ParentGuardian | null = null;

  associatedStudents: StudentParentGuardian[] = [];

  students: Student[] = [];

  parentGuardianId = 0;

  loading = false;

  loadingStudents = false;

  savingMapping = false;

  showMappingForm = false;

  errorMessage = '';

  successMessage = '';

  // =========================================================
  // Mapping Form
  // =========================================================

  selectedStudentId: number | null = null;

  selectedRelation: ParentGuardianRelation = 'FATHER';

  primaryContact = false;

  emergencyContact = false;

  remarks = '';

  relations: ParentGuardianRelation[] = [
    'FATHER',
    'MOTHER',
    'GUARDIAN',
    'GRANDFATHER',
    'GRANDMOTHER',
    'UNCLE',
    'AUNT',
    'SIBLING',
    'OTHER'
  ];

  // =========================================================
  // Init
  // =========================================================

  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (!id) {

      this.router.navigate([
        '/parent-guardians'
      ]);

      return;
    }

    this.parentGuardianId = id;

    this.loadParentGuardian();

    this.loadAssociatedStudents();

    this.loadStudents();
  }

  // =========================================================
  // Parent
  // =========================================================

  loadParentGuardian(): void {

    this.loading = true;

    this.service
      .getParentGuardian(
        this.parentGuardianId
      )
      .subscribe({

        next: response => {

          this.parentGuardian = response;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(error);

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to load parent/guardian.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Associated Students
  // =========================================================

  loadAssociatedStudents(): void {

    this.service
      .getStudentParentGuardians(
        this.parentGuardianId
      )
      .subscribe({

        next: response => {

          this.associatedStudents =
            response ?? [];

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to load associated students.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Students
  // =========================================================

  loadStudents(): void {

    this.loadingStudents = true;

    this.studentService
      .getStudents(0, 1000)
      .subscribe({

        next: response => {

          this.students =
            (response.content ?? [])
              .filter(student => student.active);

          this.loadingStudents = false;

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(error);

          this.loadingStudents = false;

          this.errorMessage =
            'Unable to load students.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Open Mapping
  // =========================================================

  openMappingForm(): void {

    this.showMappingForm = true;

    this.resetMappingForm();

  }

  // =========================================================
  // Close Mapping
  // =========================================================

  closeMappingForm(): void {

    this.showMappingForm = false;

    this.resetMappingForm();
  }

  // =========================================================
  // Save Mapping
  // =========================================================

  saveMapping(): void {

    if (!this.selectedStudentId) {

      this.errorMessage =
        'Please select a student.';

      return;
    }

    this.savingMapping = true;

    this.errorMessage = '';

    this.successMessage = '';

    const request = {

      studentId:
        this.selectedStudentId,

      parentGuardianId:
        this.parentGuardianId,

      relation:
        this.selectedRelation,

      primaryContact:
        this.primaryContact,

      emergencyContact:
        this.emergencyContact,

      remarks:
        this.remarks.trim() || undefined
    };

    this.service
      .createStudentParentGuardian(request)
      .subscribe({

        next: response => {

          this.associatedStudents = [
            ...this.associatedStudents,
            response
          ];

          this.savingMapping = false;

          this.successMessage =
            'Student successfully mapped with parent/guardian.';

          this.showMappingForm = false;

          this.resetMappingForm();

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(error);

          this.savingMapping = false;

          this.errorMessage =
            error?.error?.message ??
            'Unable to map student with parent/guardian.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Remove Mapping
  // =========================================================

  removeMapping(
    relationship: StudentParentGuardian
  ): void {

    if (!confirm(
      `Remove ${relationship.studentName ?? 'this student'} from this parent/guardian?`
    )) {
      return;
    }

    this.service
      .deactivateStudentParentGuardian(
        relationship.id
      )
      .subscribe({

        next: () => {

          this.associatedStudents =
            this.associatedStudents.filter(
              item =>
                item.id !== relationship.id
            );

          this.successMessage =
            'Student mapping removed successfully.';

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(error);

          this.errorMessage =
            error?.error?.message ??
            'Unable to remove student mapping.';

          this.cdr.detectChanges();
        }
      });
  }

  // =========================================================
  // Edit Parent
  // =========================================================

  editParentGuardian(): void {

    this.router.navigate([
      '/parent-guardians',
      this.parentGuardianId,
      'edit'
    ]);
  }

  // =========================================================
  // Back
  // =========================================================

  back(): void {

    this.router.navigate([
      '/parent-guardians'
    ]);
  }

  // =========================================================
  // Reset
  // =========================================================

  private resetMappingForm(): void {

    this.selectedStudentId = null;

    this.selectedRelation = 'FATHER';

    this.primaryContact = false;

    this.emergencyContact = false;

    this.remarks = '';
  }
}
