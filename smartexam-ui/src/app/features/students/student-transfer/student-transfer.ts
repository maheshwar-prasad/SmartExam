import {
  ChangeDetectorRef,
  Component,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';

import {
  AcademicSession
} from '../academic-session.model';

import {
  AcademicSessionService
} from '../academic-session.service';

import {
  ClassRoom
} from '../class-room.model';

import {
  ClassRoomService
} from '../class-room.service';

import {
  Section
} from '../section.model';

import {
  SectionService
} from '../section.service';

import {
  EligibleTransferStudent,
  StudentTransferRequest,
  StudentTransferResponse
} from './student-transfer.model';

import {
  StudentTransferService
} from './student-transfer.service';


@Component({
  selector: 'app-student-transfer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './student-transfer.html',
  styleUrl: './student-transfer.css'
})
export class StudentTransfer {

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly sectionService =
    inject(SectionService);

  private readonly studentTransferService =
    inject(StudentTransferService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];

  sections: Section[] = [];


  sourceSections: Section[] = [];

  targetSections: Section[] = [];


  eligibleStudents: EligibleTransferStudent[] = [];


  sourceAcademicSessionId: number | null = null;

  sourceClassRoomId: number | null = null;

  sourceSectionId: number | null = null;


  targetAcademicSessionId: number | null = null;

  targetClassRoomId: number | null = null;

  targetSectionId: number | null = null;


  selectedStudentId: number | null = null;


  transferDate: string =
    new Date().toISOString().split('T')[0];

  reason = '';

  remarks = '';


  loading = false;

  loadingStudents = false;

  saving = false;

  errorMessage = '';

  successMessage = '';


  previewVisible = false;

  transferResponse: StudentTransferResponse | null = null;


  ngOnInit(): void {

    this.loadMasterData();
  }


  loadMasterData(): void {

    this.loading = true;

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({
        next: sessions => {

          this.academicSessions = sessions;

          this.classRoomService
            .getClassRooms()
            .subscribe({
              next: classRooms => {

                this.classRooms = classRooms;

                this.sectionService
                  .getSections()
                  .subscribe({
                    next: sections => {

                      this.sections = sections;

                      this.loading = false;

                      this.cdr.detectChanges();
                    },
                    error: error => {

                      console.error(
                        'Failed to load sections',
                        error
                      );

                      this.loading = false;
                    }
                  });
              },
              error: error => {

                console.error(
                  'Failed to load classrooms',
                  error
                );

                this.loading = false;
              }
            });
        },
        error: error => {

          console.error(
            'Failed to load academic sessions',
            error
          );

          this.loading = false;
        }
      });
  }


  onSourceSessionChange(): void {

    this.sourceClassRoomId = null;

    this.sourceSectionId = null;

    this.sourceSections = [];

    this.eligibleStudents = [];

    if (this.sourceAcademicSessionId === null) {
      return;
    }

    // sourceClassRooms is derived from the original master list.
    // Do not mutate this.classRooms when the selected session changes.
  }


  onSourceClassChange(): void {

    this.sourceSectionId = null;

    this.eligibleStudents = [];

    if (this.sourceClassRoomId === null) {
      this.sourceSections = [];
      return;
    }

    this.sourceSections =
      this.sections.filter(
        section =>
          Number(section.classRoomId) === Number(this.sourceClassRoomId)
      );
  }


  loadEligibleStudents(): void {

    this.errorMessage = '';

    this.successMessage = '';

    this.selectedStudentId = null;

    this.eligibleStudents = [];

    if (
      this.sourceAcademicSessionId === null ||
      this.sourceClassRoomId === null
    ) {
      this.errorMessage =
        'Please select source academic session and class.';

      return;
    }

    this.loadingStudents = true;

    this.studentTransferService
      .getEligibleStudents(
        this.sourceAcademicSessionId,
        this.sourceClassRoomId,
        this.sourceSectionId ?? undefined
      )
      .subscribe({
        next: students => {

          this.eligibleStudents = students;

          this.loadingStudents = false;

          this.cdr.detectChanges();
        },
        error: error => {

          console.error(
            'Failed to load eligible students',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Failed to load eligible students.';

          this.loadingStudents = false;

          this.cdr.detectChanges();
        }
      });
  }


  onTargetSessionChange(): void {

    this.targetClassRoomId = null;

    this.targetSectionId = null;

    this.targetSections = [];
  }


  onTargetClassChange(): void {

    this.targetSectionId = null;

    if (this.targetClassRoomId === null) {

      this.targetSections = [];

      return;
    }

    this.targetSections =
      this.sections.filter(
        section =>
          Number(section.classRoomId) === Number(this.targetClassRoomId)
          && section.active === true
      );
  }


  loadSourceClassRooms(): void {
    // Intentionally do not filter or overwrite this.classRooms.
    // The sourceClassRooms getter applies the selected-session filter
    // while retaining inactive classes that may contain current enrollments.
  }


  get sourceClassRooms(): ClassRoom[] {

    if (this.sourceAcademicSessionId === null) {
      return [];
    }

    return this.classRooms.filter(
      classRoom =>
        Number(classRoom.academicSessionId) ===
        Number(this.sourceAcademicSessionId)
    );
  }


  get targetClassRooms(): ClassRoom[] {

    if (this.targetAcademicSessionId === null) {
      return [];
    }

    return this.classRooms.filter(
      classRoom =>
        Number(classRoom.academicSessionId) ===
        Number(this.targetAcademicSessionId)
        && classRoom.active === true
    );
  }


  selectStudent(studentId: number): void {

    this.selectedStudentId = studentId;
  }


  canPreview(): boolean {

    return !!(
      this.selectedStudentId &&
      this.sourceAcademicSessionId &&
      this.sourceClassRoomId &&
      this.targetAcademicSessionId &&
      this.targetClassRoomId &&
      this.targetSectionId &&
      this.transferDate
    );
  }


  previewTransfer(): void {

    if (!this.canPreview()) {

      this.errorMessage =
        'Please complete all required fields.';

      return;
    }

    this.errorMessage = '';

    this.previewVisible = true;
  }


  confirmTransfer(): void {

    if (!this.canPreview()) {
      return;
    }

    const request: StudentTransferRequest = {

      studentId:
        this.selectedStudentId!,

      sourceAcademicSessionId:
        this.sourceAcademicSessionId!,

      sourceClassRoomId:
        this.sourceClassRoomId!,

      sourceSectionId:
        this.sourceSectionId ?? undefined,

      targetAcademicSessionId:
        this.targetAcademicSessionId!,

      targetClassRoomId:
        this.targetClassRoomId!,

      targetSectionId:
        this.targetSectionId ?? undefined,

      transferDate:
        this.transferDate,

      reason:
        this.reason.trim() || undefined,

      remarks:
        this.remarks.trim() || undefined
    };


    this.saving = true;

    this.errorMessage = '';

    this.successMessage = '';


    this.studentTransferService
      .transferStudent(request)
      .subscribe({

        next: response => {

          this.transferResponse = response;

          this.saving = false;

          this.successMessage =
            'Student transferred successfully.';

          this.previewVisible = false;

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Student transfer failed',
            error
          );

          this.errorMessage =
            error?.error?.message ||
            'Student transfer failed.';

          this.saving = false;

          this.cdr.detectChanges();
        }
      });
  }


  reset(): void {

    this.sourceAcademicSessionId = null;

    this.sourceClassRoomId = null;

    this.sourceSectionId = null;

    this.targetAcademicSessionId = null;

    this.targetClassRoomId = null;

    this.targetSectionId = null;

    this.selectedStudentId = null;

    this.sourceSections = [];

    this.targetSections = [];

    this.eligibleStudents = [];

    this.transferDate =
      new Date().toISOString().split('T')[0];

    this.reason = '';

    this.remarks = '';

    this.errorMessage = '';

    this.successMessage = '';

    this.previewVisible = false;

    this.transferResponse = null;
  }
}
