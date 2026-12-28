import { CommonModule } from '@angular/common';
import { Component, OnInit, inject ,ChangeDetectorRef} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CourseService } from '../services/course.service';
import { Course } from '../models/course.model';

@Component({
  selector: 'app-course-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './courses-view.html',
  styleUrl: './courses-view.scss'
})
export class CourseViewComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly cdr = inject(ChangeDetectorRef);
  course: Course | null = null;

  loading = true;
  errorMessage = '';

  readonly organizationId = 1;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      this.loading = false;
      this.errorMessage = 'Course ID is missing.';
      return;
    }

    const courseId = Number(idParam);

    if (Number.isNaN(courseId)) {
      this.loading = false;
      this.errorMessage = 'Invalid course ID.';
      return;
    }

    this.courseService
      .getCourseById(courseId, this.organizationId)
      .subscribe({
        next: (response) => {
          this.course = response;
          this.loading = false;
           this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Error loading course:', error);

          this.loading = false;
           this.cdr.detectChanges();
          this.errorMessage =
            error?.error?.message ||
            'Unable to load course details.';
        }
      });
  }

  editCourse(): void {
    if (!this.course?.id) {
      return;
    }

    this.router.navigate([
      '/institution/courses/edit',
      this.course.id
    ]);
  }

  goBack(): void {
    this.router.navigate([
      '/institution/courses'
    ]);
  }

  getCourseTypeLabel(type: string | null | undefined): string {
    if (!type) {
      return '-';
    }

    return type
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }
}
