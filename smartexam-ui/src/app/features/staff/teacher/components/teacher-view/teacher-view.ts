import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { TeacherService } from '../../services/teacher.service';
import { Teacher } from '../../models/teacher.model';
import { environment } from '../../../../../../environments/environment';
@Component({
  selector: 'app-teacher-view',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './teacher-view.html',
  styleUrl: './teacher-view.scss'
})
export class TeacherViewComponent implements OnInit {

  private readonly teacherService = inject(TeacherService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  teacher: Teacher | null = null;
  photoDeleting = false;

  loading = false;
  errorMessage = '';

  ngOnInit(): void {

    const id =
      this.route.snapshot.paramMap.get('id');

    if (!id) {

      this.errorMessage =
        'Teacher ID is missing.';

      return;
    }

    this.loadTeacher(Number(id));
  }

  // ============================================================
  // LOAD TEACHER
  // ============================================================

  private loadTeacher(id: number): void {

    this.loading = true;
    this.errorMessage = '';

    this.teacherService
      .getTeacherById(id)
      .subscribe({

        next: (teacher) => {

          this.teacher = teacher;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load teacher:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ??
            'Failed to load teacher.';

          this.cdr.detectChanges();
        }
      });
  }

  // ============================================================
  // NAVIGATION
  // ============================================================

  backToList(): void {

    this.router.navigate([
      '/staff/teachers'
    ]);
  }

  editTeacher(): void {

    if (!this.teacher) {
      return;
    }

    this.router.navigate([
      '/staff/teachers/edit',
      this.teacher.id
    ]);
  }

  // ============================================================
  // HELPERS
  // ============================================================

  getFullName(): string {

    if (!this.teacher) {
      return '';
    }

    return `${this.teacher.firstName ?? ''} ${
      this.teacher.lastName ?? ''
    }`.trim();
  }

  getGenderLabel(
    gender: string | undefined
  ): string {

    if (!gender) {
      return '-';
    }

    return gender.charAt(0) +
      gender.slice(1).toLowerCase();
  }

  getStatusLabel(
    active: boolean | undefined
  ): string {

    return active
      ? 'Active'
      : 'Inactive';
  }

  formatDate(
    value: string | undefined
  ): string {

    if (!value) {
      return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  }
  deletePhoto(): void {

    if (!this.teacher?.id) {
      return;
    }

    if (!confirm('Are you sure you want to delete the teacher photo?')) {
      return;
    }

    this.photoDeleting = true;

    this.teacherService
      .deletePhoto(this.teacher.id)
      .subscribe({

        next: () => {

          this.photoDeleting = false;

          if (this.teacher) {
            this.teacher = {
              ...this.teacher,
              photoUrl: undefined
            };
          }
        },

        error: (error) => {

          this.photoDeleting = false;

          console.error(
            'Failed to delete teacher photo',
            error
          );

          alert('Failed to delete teacher photo.');
        }
      });
  }
  getPhotoUrl(photoUrl?: string): string {
    console.log('getPhotoUrl CALLED:', photoUrl);
    console.log('environment.apiUrl:', environment.apiUrl);

    if (!photoUrl) {
      return '';
    }

    if (
      photoUrl.startsWith('http://') ||
      photoUrl.startsWith('https://')
    ) {
      return photoUrl;
    }

    const url = `${environment.apiUrl}${photoUrl}`;

    console.log('FINAL PHOTO URL:', url);

    return url;
  }
printTeacher(): void {

  const printElement =
    document.querySelector('.teacher-print-document') as HTMLElement | null;

  if (!printElement) {
    console.error('Teacher print document not found.');
    return;
  }

  const printWindow = window.open(
    '',
    '_blank',
    'width=900,height=1000'
  );

  if (!printWindow) {
    alert('Please allow pop-ups to print the teacher profile.');
    return;
  }

  const printStyles = `
    <style>

      @page {
        size: A4 portrait;
        margin: 12mm;
      }

      * {
        box-sizing: border-box;
      }

      html,
      body {
        margin: 0;
        padding: 0;
        width: 100%;
        background: #ffffff;
        color: #000000;
        font-family: Arial, Helvetica, sans-serif;
      }

      body {
        padding: 0;
      }

      .teacher-print-document {
        display: block;
        width: 100%;
        margin: 0;
        padding: 0;
        background: #ffffff;
      }

      /* =====================================================
         HEADER
         ===================================================== */

      .print-title {
        text-align: center;
        margin-bottom: 18px;
        padding-bottom: 10px;
        border-bottom: 2px solid #222222;
      }

      .print-title h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 700;
      }

      .print-title h2 {
        margin: 5px 0 0;
        font-size: 18px;
        font-weight: 500;
      }

      /* =====================================================
         PROFILE
         ===================================================== */

      .print-profile {
        display: flex;
        align-items: center;
        gap: 20px;

        width: 100%;

        margin-bottom: 15px;
        padding: 15px;

        border: 1px solid #999999;

        break-inside: avoid;
        page-break-inside: avoid;
      }

      .print-photo {
        width: 120px;
        height: 120px;

        flex: 0 0 120px;

        overflow: hidden;

        border: 1px solid #999999;
      }

      .print-photo img {
        width: 100%;
        height: 100%;

        display: block;

        object-fit: cover;
        object-position: center;
      }

      .print-no-photo {
        width: 100%;
        height: 100%;

        display: flex;
        align-items: center;
        justify-content: center;

        font-size: 12px;
        color: #555555;
      }

      .print-profile-info {
        flex: 1;
      }

      .print-profile-info h2 {
        margin: 0 0 8px;

        font-size: 20px;
      }

      .print-profile-info div {
        margin-bottom: 5px;

        font-size: 13px;
      }

      /* =====================================================
         SECTIONS
         ===================================================== */

      .print-section {
        width: 100%;

        margin-bottom: 12px;

        border: 1px solid #999999;

        break-inside: avoid;
        page-break-inside: avoid;
      }

      .print-section h3 {
        margin: 0;

        padding: 8px 10px;

        background: #eeeeee;

        border-bottom: 1px solid #999999;

        font-size: 14px;
        font-weight: 700;
      }

      /* =====================================================
         GRID
         ===================================================== */

      .print-grid {
        display: grid;

        grid-template-columns: 1fr 1fr;

        width: 100%;
      }

      .print-grid > div {
        min-height: 42px;

        padding: 8px 10px;

        border-bottom: 1px solid #dddddd;
      }

      .print-grid > div:nth-child(odd) {
        border-right: 1px solid #dddddd;
      }

      .print-grid .full-width {
        grid-column: 1 / -1;

        border-right: none;
      }

      .print-grid label {
        display: block;

        margin-bottom: 4px;

        font-size: 9px;
        font-weight: 700;

        text-transform: uppercase;
      }

      .print-grid span {
        display: block;

        font-size: 12px;

        line-height: 1.4;

        word-break: break-word;
      }

      /* =====================================================
         FOOTER
         ===================================================== */

      .print-footer {
        display: flex;

        justify-content: space-between;

        margin-top: 15px;
        padding-top: 8px;

        border-top: 1px solid #999999;

        font-size: 10px;
      }

    </style>
  `;

  printWindow.document.open();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Teacher Profile - ${this.getFullName()}</title>
        ${printStyles}
      </head>

      <body>

        ${printElement.outerHTML}

      </body>
    </html>
  `);

  printWindow.document.close();

  /*
   * Wait for the teacher photo to load before printing.
   */
  const images = printWindow.document.images;

  if (images.length === 0) {

    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 300);

  } else {

    let loadedImages = 0;

    const printWhenReady = () => {

      loadedImages++;

      if (loadedImages >= images.length) {

        printWindow.focus();

        setTimeout(() => {
          printWindow.print();
        }, 300);

      }

    };

    Array.from(images).forEach((image: HTMLImageElement) => {

      if (image.complete) {
        printWhenReady();
      } else {
        image.onload = printWhenReady;
        image.onerror = printWhenReady;
      }

    });

  }

  /*
   * Close print window after printing.
   */
  printWindow.onafterprint = () => {
    printWindow.close();
  };
}
}
