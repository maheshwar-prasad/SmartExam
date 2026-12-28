import { Component, OnInit , inject,  ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import {
  AcademicStructure,
  AcademicStructureRequest
} from '../../models/academic-structure.model';
import { AcademicStructureService } from '../../services/academic-structure.service';

import { AcademicSession } from '../../../../institution/academic-session/academic-session.model';
import { AcademicSessionService } from '../../../../institution/academic-session/academic-session.service';

import { ClassRoom } from '../../../class-room/models/class-room.model';
import { ClassRoomService } from '../../../class-room/services/class-room.service';

import { Section } from '../../../section/models/section.model';
import { SectionService } from '../../../section/services/section.service';

@Component({
  selector: 'app-academic-structure-form',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './academic-structure-form.html',
  styleUrl: './academic-structure-form.scss'
})
export class AcademicStructureFormComponent implements OnInit {
  // Read the tenant from the authenticated session; never hardcode an organization.
  organizationId = this.getAuthenticatedOrganizationId();
  structureId?: number;
  isEditMode = false;
  loading = false;
  saving = false;
  errorMessage = '';
  private readonly cdr = inject(ChangeDetectorRef);

  sessions: AcademicSession[] = [];
  classes: ClassRoom[] = [];
  sections: Section[] = [];
  filteredSections: Section[] = [];

  form: AcademicStructureRequest = {
    organizationId: this.organizationId,
    academicSessionId: 0,
    classRoomId: 0,
    sectionId: 0,
    name: '',
    code: '',
    description: '',
    active: true
  };

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly structureService: AcademicStructureService,
    private readonly sessionService: AcademicSessionService,
    private readonly classRoomService: ClassRoomService,
    private readonly sectionService: SectionService
  ) {}

  ngOnInit(): void {
    if (!this.organizationId) {
      this.errorMessage = 'Your login is not associated with an organization. Please sign in again.';
      return;
    }

    this.form.organizationId = this.organizationId;
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.structureId = Number(id);
      this.isEditMode = true;
    }

    this.loadDropdowns();
  }

  loadDropdowns(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.sessionService.getAcademicSessions().subscribe({
      next: data => {
        this.sessions = (data ?? []).filter(
          item => item.active === true &&
            Number((item as AcademicSession & { organizationId?: number }).organizationId) === this.organizationId
        );
        this.loadClasses();
      },
      error: () => this.handleLoadError()
    });
  }

  private loadClasses(): void {
    this.classRoomService.getClassRooms().subscribe({
      next: data => {
        this.classes = (data ?? []).filter(
          item => item.active === true &&
            Number(item.organizationId) === this.organizationId
        );
        this.loadSections();
        this.cdr.detectChanges();
      },
      error: () => this.handleLoadError()
    });
  }

  private loadSections(): void {
    this.sectionService.getSections().subscribe({
      next: data => {
        this.sections = (data ?? []).filter(
          item => item.active === true &&
            Number(item.organizationId) === this.organizationId
        );
        this.loading = false;
         this.cdr.detectChanges();
        if (this.isEditMode && this.structureId) {
          this.loadStructure(this.structureId);
        }
      },
      error: () => this.handleLoadError()
    });
  }

  onSessionChange(): void {
    // Reset dependent selections when the academic session changes.
    this.form.classRoomId = 0;
    this.form.sectionId = 0;
    this.filteredSections = [];
  }

  onClassChange(): void {
    this.filteredSections = this.sections.filter(section =>
      Number(section.classRoomId) === Number(this.form.classRoomId) &&
      Number(section.academicSessionId) === Number(this.form.academicSessionId) &&
      Number(section.organizationId) === this.organizationId
    );
    this.form.sectionId = 0;
  }

  private loadStructure(id: number): void {
    this.loading = true;

    this.structureService.getById(id).subscribe({
      next: structure => {
        this.form = {
          organizationId: this.organizationId,
          academicSessionId: structure.academicSessionId,
          classRoomId: structure.classRoomId,
          sectionId: structure.sectionId,
          name: structure.name,
          code: structure.code,
          description: structure.description ?? '',
          active: structure.active
        };

        this.filteredSections = this.sections.filter(section =>
          Number(section.classRoomId) === Number(structure.classRoomId) &&
          Number(section.academicSessionId) === Number(structure.academicSessionId) &&
          Number(section.organizationId) === this.organizationId
        );
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.handleLoadError()
    });
  }

  save(): void {
    this.errorMessage = '';

    if (
      !this.form.academicSessionId ||
      !this.form.classRoomId ||
      !this.form.sectionId ||
      !this.form.name.trim() ||
      !this.form.code.trim()
    ) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    this.saving = true;

    const request: AcademicStructureRequest = {
      ...this.form,
      organizationId: this.organizationId,
      academicSessionId: Number(this.form.academicSessionId),
      classRoomId: Number(this.form.classRoomId),
      sectionId: Number(this.form.sectionId),
      name: this.form.name.trim(),
      code: this.form.code.trim(),
      description: this.form.description?.trim()
    };

    const operation = this.isEditMode && this.structureId
      ? this.structureService.update(
          this.structureId,
          request as AcademicStructureRequest
        )
      : this.structureService.create(request);

    operation.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/academics/academic-structures']);
      },
      error: error => {
        this.saving = false;
        this.errorMessage =
          error?.error?.message ?? 'Unable to save academic structure.';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/academics/academic-structures']);
  }

  private handleLoadError(): void {
    this.loading = false;
    this.errorMessage = 'Unable to load academic structure data.';
    this.cdr.detectChanges();
  }

  private getAuthenticatedOrganizationId(): number {
    try {
      const rawUser = localStorage.getItem('smartexam_user');
      if (!rawUser) {
        return 0;
      }

      const user: { organizationId?: number | string | null } = JSON.parse(rawUser);
      const organizationId = Number(user?.organizationId);
      return Number.isInteger(organizationId) && organizationId > 0
        ? organizationId
        : 0;
    } catch {
      return 0;
    }
  }
}
