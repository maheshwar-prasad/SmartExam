import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

@Component({
  selector: 'app-teacher-attendance-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './teacher-attendance-form.html',
  styleUrl: './teacher-attendance-form.css'
})
export class TeacherAttendanceFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);

  attendanceForm!: FormGroup;

  loading = false;
  submitted = false;

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.attendanceForm = this.fb.group({
      teacherId: [null, Validators.required],
      attendanceDate: [
        new Date().toISOString().substring(0, 10),
        Validators.required
      ],
      status: ['PRESENT', Validators.required],
      checkInTime: [''],
      checkOutTime: [''],
      remarks: ['', Validators.maxLength(500)]
    });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.attendanceForm.invalid) {
      this.attendanceForm.markAllAsTouched();
      return;
    }

    // Connect to Employee Attendance API after resolving employeeId.
    console.log('Teacher attendance form:', this.attendanceForm.value);
  }

  onCancel(): void {
    this.attendanceForm.reset({
      attendanceDate: new Date().toISOString().substring(0, 10),
      status: 'PRESENT'
    });

    this.submitted = false;
  }
}
