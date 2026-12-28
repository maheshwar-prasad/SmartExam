import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import { FeeAssignmentService } from './fee-assignment.service';
import {
  EligibleStudent, FeeStructureOption, LookupOption, StudentFeeAssignment
} from './fee-assignment.model';

@Component({
  selector: 'app-fee-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fee-assignment.component.html',
  styleUrl: './fee-assignment.component.scss'
})
export class FeeAssignmentComponent implements OnInit {
  academicSessionId: number | null = null;
  classRoomId: number | null = null;
  sectionId: number | null = null;
  feeStructureId: number | null = null;

  academicSessions: LookupOption[] = [];
  classRooms: LookupOption[] = [];
  allSections: LookupOption[] = [];
  sections: LookupOption[] = [];

  students: EligibleStudent[] = [];
  allStructures: FeeStructureOption[] = [];
  structures: FeeStructureOption[] = [];
  assignments: StudentFeeAssignment[] = [];
  selectedEnrollmentIds = new Set<number>();

  loadingLookups = false;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly service: FeeAssignmentService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLookups();
    this.loadAssignments();
  }

  private rows<T>(response: any): T[] {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.items)) return response.items;
    return [];
  }

  private toOption(item: any, type: 'session' | 'class' | 'section'): LookupOption {
    const name = item?.name
      ?? item?.sessionName
      ?? item?.academicSessionName
      ?? item?.classRoomName
      ?? item?.className
      ?? item?.sectionName
      ?? `${type} #${item?.id}`;
    return { ...item, id: Number(item?.id), name: String(name) };
  }

  loadLookups(): void {
    this.loadingLookups = true;
    this.errorMessage = '';

    forkJoin({
      sessions: this.service.getAcademicSessions(),
      classes: this.service.getClassRooms(),
      sections: this.service.getSections(),
      structures: this.service.getFeeStructures()
    }).pipe(finalize(() => {
      this.loadingLookups = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: result => {
        this.academicSessions = this.rows<any>(result.sessions)
          .map(x => this.toOption(x, 'session'));
        this.classRooms = this.rows<any>(result.classes)
          .map(x => this.toOption(x, 'class'));
        this.allSections = this.rows<any>(result.sections)
          .map(x => this.toOption(x, 'section'));
        this.allStructures = this.rows<FeeStructureOption>(result.structures)
          .filter(x => x.active !== false);
        this.filterSections();
        this.filterStructures();
        this.cdr.markForCheck();
      },
      error: err => {
        this.errorMessage = err?.error?.message
          ?? 'Unable to load academic sessions, classes, sections or fee structures. Check the lookup API endpoints.';
      }
    });
  }

  onSessionChange(): void {
    this.classRoomId = null;
    this.sectionId = null;
    this.feeStructureId = null;
    this.sections = [];
    this.structures = [];
    this.clearStudents();
    this.filterStructures();
  }

  onClassChange(): void {
    this.sectionId = null;
    this.feeStructureId = null;
    this.clearStudents();
    this.filterSections();
    this.filterStructures();
  }

  onSectionChange(): void {
    this.feeStructureId = null;
    this.clearStudents();
    this.filterStructures();
  }

  private filterSections(): void {
    if (!this.classRoomId) {
      this.sections = [];
      return;
    }
    this.sections = this.allSections.filter(section => {
      const sectionClassId = Number(
        section['classRoomId'] ?? section['classroomId'] ??
        section['classRoom']?.id ?? section['classroom']?.id
      );
      return !sectionClassId || sectionClassId === this.classRoomId;
    });
  }

  private filterStructures(): void {
    this.structures = this.allStructures.filter(item => {
      const sessionId = Number(item.academicSessionId ?? (item as any)['academicSession']?.id);
      const classId = Number(item.classRoomId ?? (item as any)['classRoom']?.id);
      const structureSectionId = item.sectionId ?? (item as any)['section']?.id ?? null;

      if (this.academicSessionId && sessionId !== this.academicSessionId) return false;
      if (this.classRoomId && classId !== this.classRoomId) return false;
      if (this.sectionId && structureSectionId != null &&
          Number(structureSectionId) !== this.sectionId) return false;
      if (this.sectionId && structureSectionId == null) return true;
      return true;
    });

    if (this.feeStructureId &&
        !this.structures.some(x => x.id === this.feeStructureId)) {
      this.feeStructureId = null;
    }
  }

  private clearStudents(): void {
    this.students = [];
    this.selectedEnrollmentIds.clear();
    this.errorMessage = '';
    this.successMessage = '';
  }

  loadStudents(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.students = [];
    this.selectedEnrollmentIds.clear();

    if (!this.academicSessionId || !this.classRoomId) {
      this.errorMessage = 'Select an academic session and class.';
      return;
    }

    this.loading = true;
    this.service.getEligibleStudents(this.academicSessionId, this.classRoomId, this.sectionId)
      .pipe(finalize(() => {
        this.loading = false;
        this.cdr.markForCheck();
      }))
      .subscribe({
        next: rows => {
          this.students = rows;
          if (!rows.length) this.successMessage = 'No eligible students found for the selected filters.';
          this.cdr.markForCheck();
        },
        error: err => {
          this.errorMessage = err?.error?.message ?? 'Unable to load eligible students.';
        }
      });
  }

  toggleStudent(id: number, checked: boolean): void {
    checked ? this.selectedEnrollmentIds.add(id) : this.selectedEnrollmentIds.delete(id);
  }

  toggleAll(checked: boolean): void {
    this.selectedEnrollmentIds.clear();
    if (checked) this.students.forEach(s => this.selectedEnrollmentIds.add(s.enrollmentId));
  }

  isSelected(id: number): boolean {
    return this.selectedEnrollmentIds.has(id);
  }

  assign(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.feeStructureId) {
      this.errorMessage = 'Select a matching fee structure.';
      return;
    }
    if (!this.selectedEnrollmentIds.size) {
      this.errorMessage = 'Select at least one student.';
      return;
    }

    this.saving = true;
    this.service.assign({
      feeStructureId: this.feeStructureId,
      enrollmentIds: [...this.selectedEnrollmentIds]
    }).pipe(finalize(() => {
      this.saving = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: rows => {
        this.successMessage = `${rows.length} student fee assignment(s) created successfully.`;
        this.selectedEnrollmentIds.clear();
        this.loadAssignments();
        this.loadStudents();
      },
      error: err => {
        this.errorMessage = err?.error?.message ?? 'Fee assignment failed.';
      }
    });
  }

  loadAssignments(): void {
    this.service.getAssignments().subscribe({
      next: rows => {
        this.assignments = rows;
        this.cdr.markForCheck();
      },
      error: () => this.errorMessage = 'Unable to load assignments.'
    });
  }

  trackById(_: number, item: { id?: number; enrollmentId?: number }): number {
    return item.id ?? item.enrollmentId ?? _;
  }
}
