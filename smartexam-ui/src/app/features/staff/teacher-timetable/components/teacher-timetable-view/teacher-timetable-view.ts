/*
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';

import { TeacherTimetable } from '../../models/teacher-timetable.model';
import { TeacherTimetableService } from '../../services/teacher-timetable.service';

@Component({
  selector: 'app-teacher-timetable-view',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './teacher-timetable-view.html',
  styleUrl: './teacher-timetable-view.scss'
})
export class TeacherTimetableViewComponent implements OnInit {

   */
/**
   * This component is shared by Staff > Teacher Timetable
   * and Academics > Class Timetable.
   *//*

  get isClassTimetableMode(): boolean {
    return this.router.url.includes('/academics/class-timetable');
  }

  get pageTitle(): string {
    return this.isClassTimetableMode
      ? 'Class Timetable'
      : 'Teacher Timetable';
  }

  get pageDescription(): string {
    return this.isClassTimetableMode
      ? 'View the complete class timetable information.'
      : 'View the complete teacher timetable information.';
  }

  get loadingMessage(): string {
    return this.isClassTimetableMode
      ? 'Loading class timetable...'
      : 'Loading teacher timetable...';
  }

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly timetableService = inject(TeacherTimetableService);
  private readonly cdr = inject(ChangeDetectorRef);
  timetable: TeacherTimetable | null = null;

  loading = false;

  errorMessage = '';

  timetableId: number | null = null;


  ngOnInit(): void {
    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!id || Number.isNaN(id)) {
      this.errorMessage = 'Invalid timetable ID.';
      return;
    }

    this.timetableId = id;

    this.loadTimetable();
  }


  loadTimetable(): void {

    if (!this.timetableId) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.timetableService
      .getTimetableById(this.timetableId)
      .subscribe({

        next: response => {
          this.timetable = response;
          this.loading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Error loading timetable:',
            error
          );

          this.loading = false;
          this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ??
            'Unable to load timetable.';
        }

      });
  }


  editTimetable(): void {

    if (!this.timetableId) {
      return;
    }

    this.router.navigate(
      this.isClassTimetableMode
        ? ['/academics/class-timetable/edit', this.timetableId]
        : ['/staff/teacher-timetable/edit', this.timetableId]
    );
  }


  goBack(): void {

    this.router.navigate(
      this.isClassTimetableMode
        ? ['/academics/class-timetable']
        : ['/staff/teacher-timetable']
    );
  }


  getTeacherName(): string {

    if (!this.timetable) {
      return 'N/A';
    }

    return this.timetable.teacherName ??
      this.timetable.teacherCode ??
      'N/A';
  }


  getSubjectName(): string {

    if (!this.timetable) {
      return 'N/A';
    }

    return this.timetable.subjectName ??
      this.timetable.subjectCode ??
      'N/A';
  }


  getClassName(): string {

    if (!this.timetable) {
      return 'N/A';
    }

    return this.timetable.classRoomName ??
      this.timetable.classRoomCode ??
      'N/A';
  }


  getSectionName(): string {

    if (!this.timetable) {
      return 'N/A';
    }

    return this.timetable.sectionName ??
      this.timetable.sectionCode ??
      'N/A';
  }


  formatDay(day?: string | null): string {

    if (!day) {
      return 'N/A';
    }

    return day.charAt(0) +
      day.slice(1).toLowerCase();
  }


  formatTime(time?: string | null): string {

    if (!time) {
      return '-';
    }

    const parts = time.split(':');

    if (parts.length < 2) {
      return time;
    }

    const hour = Number(parts[0]);

    const minute = parts[1];

    if (Number.isNaN(hour)) {
      return time;
    }

    const period =
      hour >= 12 ? 'PM' : 'AM';

    const displayHour =
      hour % 12 || 12;

    return `${displayHour}:${minute} ${period}`;
  }


  getTimeRange(): string {

    if (!this.timetable) {
      return '-';
    }

    return `${this.formatTime(this.timetable.startTime)} - ${this.formatTime(this.timetable.endTime)}`;
  }

}
 */
 import { CommonModule } from '@angular/common';
 import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
 import { MatIconModule } from '@angular/material/icon';
 import { ActivatedRoute, Router } from '@angular/router';

 import { TeacherTimetable } from '../../models/teacher-timetable.model';
 import { TeacherTimetableService } from '../../services/teacher-timetable.service';

 @Component({
   selector: 'app-teacher-timetable-view',
   standalone: true,
   imports: [
     CommonModule,
     MatIconModule
   ],
   templateUrl: './teacher-timetable-view.html',
   styleUrl: './teacher-timetable-view.scss'
 })
 export class TeacherTimetableViewComponent implements OnInit {

   /** Shared by Teacher, Class and Room Timetable screens. */
   get isRoomTimetableMode(): boolean {
     return this.router.url.includes('/academics/room-timetable');
   }

   get isClassTimetableMode(): boolean {
     return this.router.url.includes('/academics/class-timetable');
   }

   get timetableModeLabel(): string {
     if (this.isRoomTimetableMode) return 'Room Timetable';
     if (this.isClassTimetableMode) return 'Class Timetable';
     return 'Teacher Timetable';
   }

   get pageTitle(): string {
     return this.timetableModeLabel;
   }

   get pageDescription(): string {
     if (this.isRoomTimetableMode) return 'View the complete room schedule information.';
     return this.isClassTimetableMode
       ? 'View the complete class timetable information.'
       : 'View the complete teacher timetable information.';
   }

   get loadingMessage(): string {
     return `Loading ${this.timetableModeLabel.toLowerCase()}...`;
   }

   private readonly route = inject(ActivatedRoute);
   private readonly router = inject(Router);
   private readonly timetableService = inject(TeacherTimetableService);
   private readonly cdr = inject(ChangeDetectorRef);
   timetable: TeacherTimetable | null = null;

   loading = false;

   errorMessage = '';

   timetableId: number | null = null;


   ngOnInit(): void {
     const id = Number(
       this.route.snapshot.paramMap.get('id')
     );

     if (!id || Number.isNaN(id)) {
       this.errorMessage = 'Invalid timetable ID.';
       return;
     }

     this.timetableId = id;

     this.loadTimetable();
   }


   loadTimetable(): void {

     if (!this.timetableId) {
       return;
     }

     this.loading = true;
     this.errorMessage = '';

     this.timetableService
       .getTimetableById(this.timetableId)
       .subscribe({

         next: response => {
           this.timetable = response;
           this.loading = false;
           this.cdr.detectChanges();
         },

         error: error => {

           console.error(
             'Error loading timetable:',
             error
           );

           this.loading = false;
           this.cdr.detectChanges();
           this.errorMessage =
             error?.error?.message ??
             'Unable to load timetable.';
         }

       });
   }


   editTimetable(): void {

     if (!this.timetableId) {
       return;
     }

     const baseRoute = this.isRoomTimetableMode
       ? '/academics/room-timetable'
       : (this.isClassTimetableMode ? '/academics/class-timetable' : '/staff/teacher-timetable');
     this.router.navigate([baseRoute, 'edit', this.timetableId]);
   }


   goBack(): void {

     this.router.navigate([
       this.isRoomTimetableMode
         ? '/academics/room-timetable'
         : (this.isClassTimetableMode ? '/academics/class-timetable' : '/staff/teacher-timetable')
     ]);
   }


   getTeacherName(): string {

     if (!this.timetable) {
       return 'N/A';
     }

     return this.timetable.teacherName ??
       this.timetable.teacherCode ??
       'N/A';
   }


   getSubjectName(): string {

     if (!this.timetable) {
       return 'N/A';
     }

     return this.timetable.subjectName ??
       this.timetable.subjectCode ??
       'N/A';
   }


   getClassName(): string {

     if (!this.timetable) {
       return 'N/A';
     }

     return this.timetable.classRoomName ??
       this.timetable.classRoomCode ??
       'N/A';
   }


   getSectionName(): string {

     if (!this.timetable) {
       return 'N/A';
     }

     return this.timetable.sectionName ??
       this.timetable.sectionCode ??
       'N/A';
   }


   formatDay(day?: string | null): string {

     if (!day) {
       return 'N/A';
     }

     return day.charAt(0) +
       day.slice(1).toLowerCase();
   }


   formatTime(time?: string | null): string {

     if (!time) {
       return '-';
     }

     const parts = time.split(':');

     if (parts.length < 2) {
       return time;
     }

     const hour = Number(parts[0]);

     const minute = parts[1];

     if (Number.isNaN(hour)) {
       return time;
     }

     const period =
       hour >= 12 ? 'PM' : 'AM';

     const displayHour =
       hour % 12 || 12;

     return `${displayHour}:${minute} ${period}`;
   }


   getTimeRange(): string {

     if (!this.timetable) {
       return '-';
     }

     return `${this.formatTime(this.timetable.startTime)} - ${this.formatTime(this.timetable.endTime)}`;
   }

 }


