import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  CommonModule
} from '@angular/common';

import {
  MatIconModule
} from '@angular/material/icon';

import { AcademicSessionService } from '../academic-session.service';
import { AcademicSession } from '../academic-session.model';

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
  StudentPromotionService
} from './student-promotion.service';

import {
  EligibleStudent,
  StudentPromotionRequest,
  StudentPromotionResponse
} from './student-promotion.model';


@Component({
  selector: 'app-student-promotion',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule
  ],
  templateUrl: './student-promotion.html',
  styleUrl: './student-promotion.css'
})
export class StudentPromotion implements OnInit {

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly promotionService =
    inject(StudentPromotionService);

  private readonly academicSessionService =
    inject(AcademicSessionService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly sectionService =
    inject(SectionService);


  academicSessions: AcademicSession[] = [];

  classRooms: ClassRoom[] = [];

  sections: Section[] = [];

  eligibleStudents: EligibleStudent[] = [];


  sourceAcademicSessionId: number | null = null;

  sourceClassRoomId: number | null = null;

  sourceSectionId: number | null = null;


  targetAcademicSessionId: number | null = null;

  targetClassRoomId: number | null = null;

  targetSectionId: number | null = null;


  selectedStudentIds: number[] = [];

  loading = false;

  loadingStudents = false;

  promoting = false;

  errorMessage = '';

  successMessage = '';

  promotionResult: StudentPromotionResponse | null = null;




  ngOnInit(): void {

    this.loadAcademicSessions();

    this.loadClassRooms();

    this.loadSections();
  }

  getInitials(name?: string): string {

    if (!name) {
      return 'ST';
    }

    const parts = name
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }
  private loadAcademicSessions(): void {

    this.academicSessionService
      .getAcademicSessions()
      .subscribe({
        next: sessions => {

          console.log(
            'Academic sessions loaded:',
            sessions
          );

          this.academicSessions = sessions;

          console.log(
            'Academic session count:',
            this.academicSessions.length
          );
        },

        error: error => {

          console.error(
            'Failed to load academic sessions:',
            error
          );

          this.errorMessage =
            'Unable to load academic sessions.';
        }
      });
  }

  private loadClassRooms(): void {

    this.classRoomService
      .getClassRooms()
      .subscribe({
        next: response => {
          this.classRooms = response;
        },

        error: error => {
          console.error(
            'Failed to load classrooms',
            error
          );
        }
      });
  }


  private loadSections(): void {

    this.sectionService
      .getSections()
      .subscribe({
        next: response => {
          this.sections = response;
        },

        error: error => {
          console.error(
            'Failed to load sections',
            error
          );
        }
      });
  }


  get sourceSections(): Section[] {

    if (this.sourceClassRoomId == null) {
      return [];
    }

    return this.sections.filter(
      section =>
        section.classRoomId === this.sourceClassRoomId
    );
  }


  get targetSections(): Section[] {

    if (this.targetClassRoomId == null) {
      return [];
    }

    return this.sections.filter(
      section =>
        section.classRoomId === this.targetClassRoomId
    );
  }


  onSourceClassChange(): void {

    this.sourceSectionId = null;

    this.clearEligibleStudents();
  }


  onSourceSessionChange(): void {

    this.clearEligibleStudents();
  }


  onSourceSectionChange(): void {

    this.clearEligibleStudents();
  }


  loadEligibleStudents(): void {

    this.errorMessage = '';

    this.successMessage = '';

    this.promotionResult = null;

    this.selectedStudentIds = [];


    if (
      this.sourceAcademicSessionId == null ||
      this.sourceClassRoomId == null
    ) {

      this.errorMessage =
        'Please select source academic session and class.';

      return;
    }


    this.loadingStudents = true;


    this.promotionService
      .getEligibleStudents(
        this.sourceAcademicSessionId,
        this.sourceClassRoomId,
        this.sourceSectionId ?? undefined
      )
      .subscribe({

        next: response => {

          this.eligibleStudents = response;

          this.loadingStudents = false;
          // Force immediate UI refresh
         this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Failed to load eligible students',
            error
          );

          this.errorMessage =
            'Unable to load eligible students.';

          this.loadingStudents = false;
           this.cdr.detectChanges();
        }
      });
  }


  isStudentSelected(studentId: number): boolean {

    return this.selectedStudentIds.includes(studentId);
  }


  toggleStudent(studentId: number): void {

    const index =
      this.selectedStudentIds.indexOf(studentId);


    if (index >= 0) {

      this.selectedStudentIds.splice(index, 1);

    } else {

      this.selectedStudentIds.push(studentId);
    }
  }


  toggleAllStudents(): void {

    if (
      this.selectedStudentIds.length ===
      this.eligibleStudents.length
    ) {

      this.selectedStudentIds = [];

    } else {

      this.selectedStudentIds =
        this.eligibleStudents.map(
          student => student.studentId
        );
    }
  }
  get allStudentsSelected(): boolean {

    return (
      this.eligibleStudents.length > 0 &&
      this.selectedStudentIds.length ===
        this.eligibleStudents.length
    );
  }


  get selectedCount(): number {

    return this.selectedStudentIds.length;
  }


  promoteStudents(): void {

    this.errorMessage = '';

    this.successMessage = '';

    this.promotionResult = null;


    if (
      this.targetAcademicSessionId == null ||
      this.targetClassRoomId == null
    ) {

      this.errorMessage =
        'Please select target academic session and class.';

      return;
    }


    if (this.selectedStudentIds.length === 0) {

      this.errorMessage =
        'Please select at least one student.';

      return;
    }


    const request: StudentPromotionRequest = {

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


      studentIds:
        this.selectedStudentIds
    };


    this.promoting = true;


    this.promotionService
      .promoteStudents(request)
      .subscribe({

        next: response => {

          this.promotionResult = response;

          this.promoting = false;


          if (response.failedStudents === 0) {

            this.successMessage =
              `${response.promotedStudents} student(s) promoted successfully.`;

          } else {

            this.successMessage =
              `${response.promotedStudents} student(s) promoted. `
              + `${response.failedStudents} failed.`;
          }


          this.loadEligibleStudents();
        },

        error: error => {

          console.error(
            'Student promotion failed',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Student promotion failed.';

          this.promoting = false;
        }
      });
  }


  clearEligibleStudents(): void {

    this.eligibleStudents = [];

    this.selectedStudentIds = [];

    this.promotionResult = null;

    this.errorMessage = '';

    this.successMessage = '';
  }
}
