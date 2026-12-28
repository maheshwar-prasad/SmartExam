import {  Component,  OnInit,  OnDestroy,  ChangeDetectorRef,  inject} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {  ActivatedRoute,  Router,  RouterLink } from '@angular/router';

import { MatIconModule } from '@angular/material/icon';

import { StudentService } from '../student.service';
import { OrganizationService } from '../organization.service';
import { ClassRoomService } from '../class-room.service';
import { SectionService } from '../section.service';

import { Organization } from '../organization.model';
import { ClassRoom } from '../class-room.model';
import { Section } from '../section.model';


@Component({
  selector: 'app-student-admission',
  standalone: true,

  imports: [
    FormsModule,
    RouterLink,
    MatIconModule
  ],

  templateUrl: './student-admission.html',
  styleUrl: './student-admission.css'
})
export class StudentAdmission implements OnInit, OnDestroy {

  // =========================================================
  // SERVICES
  // =========================================================

  private readonly studentService =
    inject(StudentService);

  private readonly organizationService =
    inject(OrganizationService);

  private readonly classRoomService =
    inject(ClassRoomService);

  private readonly sectionService =
    inject(SectionService);

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);

    private readonly cdr = inject(ChangeDetectorRef);


  // =========================================================
  // STATE
  // =========================================================

  loading = false;

  loadingOrganizations = false;

  loadingClasses = false;

  loadingSections = false;

  errorMessage = '';

  submitted = false;

  studentId: number | null = null;

  editMode = false;


  // =========================================================
  // DROPDOWN DATA
  // =========================================================

  organizations: Organization[] = [];

  classRooms: ClassRoom[] = [];

  sections: Section[] = [];

  filteredClassRooms: ClassRoom[] = [];

  filteredSections: Section[] = [];


  // =========================================================
  // FORM
  // =========================================================

  student = {

    firstName: '',

    lastName: '',

    dateOfBirth: '',

    gender: '',

    bloodGroup: '',

    fatherName: '',

    motherName: '',

    guardianName: '',

    mobile: '',

    email: '',

    address: '',

    photoUrl: '',

    organizationId: null as number | null,

    classId: null as number | null,

    sectionId: null as number | null

  };


  // =========================================================
  // PHOTO
  // =========================================================

  selectedPhoto: File | null = null;

  photoPreview: string | null = null;


  // =========================================================
  // INIT
  // =========================================================

//   ngOnInit(): void {
//
//     const id =
//       this.route.snapshot.paramMap.get('id');
//
//
//     // ---------------------------------------------------------
//     // EDIT MODE
//     // ---------------------------------------------------------
//
//     if (id) {
//
//       const parsedId =
//         Number(id);
//
//       if (
//         Number.isNaN(parsedId) ||
//         parsedId <= 0
//       ) {
//
//         this.errorMessage =
//           'Invalid student ID.';
//
//         return;
//       }
//
//       this.studentId = parsedId;
//
//       this.editMode = true;
//
//       this.loadStudent(parsedId);
//
//     }
//
//     // ---------------------------------------------------------
//     // CREATE MODE
//     // ---------------------------------------------------------
//
//     else {
//
//       this.studentId = null;
//
//       this.editMode = false;
//
//       this.initializeNewStudent();
//     }
//
//
//     // ---------------------------------------------------------
//     // LOAD DROPDOWNS
//     // ---------------------------------------------------------
//
//     this.loadOrganizations();
//
//     this.loadClassRooms();
//
//     this.loadSections();
//   }
ngOnInit(): void {

  this.loadOrganizations();
  this.loadClassRooms();
  this.loadSections();

  const id = this.route.snapshot.paramMap.get('id');
  if (id) {
     const parsedId = Number(id);
     if (
          Number.isNaN(parsedId) ||
          parsedId <= 0
        ) {

          this.errorMessage = 'Invalid student ID.';
          return;
        }
     this.studentId = parsedId;
     this.editMode = true;
     this.loadStudent(parsedId);

   // this.loadStudent(this.studentId);
  } else {

        this.studentId = null;
        this.editMode = false;

        this.initializeNewStudent();
  }
}

  // =========================================================
  // DESTROY
  // =========================================================

  ngOnDestroy(): void {

    if (this.photoPreview?.startsWith('blob:')) {

      URL.revokeObjectURL(
        this.photoPreview
      );
    }
  }


  // =========================================================
  // ORGANIZATIONS
  // =========================================================

  loadOrganizations(): void {

    this.loadingOrganizations = true;

    this.organizationService
      .getOrganizations()
      .subscribe({

        next: (response) => {

          this.organizations =
            response.content.filter(
              organization =>
                organization.active
            );

          this.loadingOrganizations = false;

          // Important for edit mode
          this.filterClassRooms();
        },

        error: (error) => {

          console.error(
            'Failed to load organizations:',
            error
          );

          this.loadingOrganizations = false;

          this.errorMessage =
            'Unable to load organizations.';
        }

      });
  }


  // =========================================================
  // CLASS ROOMS
  // =========================================================

  loadClassRooms(): void {

    this.loadingClasses = true;

    this.classRoomService
      .getClassRooms()
      .subscribe({

        next: (classRooms) => {

          this.classRooms =
            classRooms.filter(
              classRoom =>
                classRoom.active
            );

          this.loadingClasses = false;

          this.filterClassRooms();
        },

        error: (error) => {

          console.error(
            'Failed to load classes:',
            error
          );

          this.loadingClasses = false;

          this.errorMessage =
            'Unable to load classes.';
        }

      });
  }


  // =========================================================
  // SECTIONS
  // =========================================================

  loadSections(): void {

    this.loadingSections = true;

    this.sectionService
      .getSections()
      .subscribe({

        next: (sections) => {

          this.sections =
            sections.filter(
              section =>
                section.active
            );

          this.loadingSections = false;

          this.filterSections();
        },

        error: (error) => {

          console.error(
            'Failed to load sections:',
            error
          );

          this.loadingSections = false;

          this.errorMessage =
            'Unable to load sections.';
        }

      });
  }


  // =========================================================
  // ORGANIZATION CHANGED
  // =========================================================

  onOrganizationChange(): void {

    this.student.classId = null;

    this.student.sectionId = null;

    this.filteredSections = [];

    this.filterClassRooms();
  }


  // =========================================================
  // CLASS CHANGED
  // =========================================================

  onClassChange(): void {

    this.student.sectionId = null;

    this.filterSections();
  }


  // =========================================================
  // FILTER CLASSES
  // =========================================================

  private filterClassRooms(): void {

    if (!this.student.organizationId) {

      this.filteredClassRooms = [];

      return;
    }

    this.filteredClassRooms =
      this.classRooms.filter(
        classRoom =>
          classRoom.organizationId ===
          this.student.organizationId
      );
  }


  // =========================================================
  // FILTER SECTIONS
  // =========================================================

  private filterSections(): void {

    if (!this.student.classId) {

      this.filteredSections = [];

      return;
    }

    this.filteredSections =
      this.sections.filter(
        section =>
          section.classRoomId ===
          this.student.classId
      );
  }


  // =========================================================
  // PHOTO SELECT
  // =========================================================

  onPhotoSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    if (
      !input.files ||
      input.files.length === 0
    ) {

      return;
    }


    const file =
      input.files[0];


    // ---------------------------------------------------------
    // IMAGE TYPE VALIDATION
    // ---------------------------------------------------------

    if (!file.type.startsWith('image/')) {

      this.errorMessage =
        'Please select a valid image file.';

      input.value = '';

      return;
    }


    // ---------------------------------------------------------
    // IMAGE SIZE VALIDATION
    // ---------------------------------------------------------

    if (
      file.size >
      2 * 1024 * 1024
    ) {

      this.errorMessage =
        'Student photo must be less than 2 MB.';

      input.value = '';

      return;
    }


    // ---------------------------------------------------------
    // REMOVE OLD PREVIEW
    // ---------------------------------------------------------

    if (
      this.photoPreview &&
      this.photoPreview.startsWith('blob:')
    ) {

      URL.revokeObjectURL(
        this.photoPreview
      );
    }


    // ---------------------------------------------------------
    // SET NEW PHOTO
    // ---------------------------------------------------------

    this.selectedPhoto = file;

    this.photoPreview =
      URL.createObjectURL(file);

    this.student.photoUrl = '';

    this.errorMessage = '';
  }


  // =========================================================
  // REMOVE PHOTO
  // =========================================================

  removePhoto(): void {

    if (
      this.photoPreview &&
      this.photoPreview.startsWith('blob:')
    ) {

      URL.revokeObjectURL(
        this.photoPreview
      );
    }


    this.selectedPhoto = null;

    this.photoPreview = null;

    this.student.photoUrl = '';


    const input =
      document.getElementById(
        'studentPhoto'
      ) as HTMLInputElement | null;


    if (input) {

      input.value = '';
    }
  }


  // =========================================================
  // SUBMIT
  // =========================================================

  submit(): void {

    this.submitted = true;

    this.errorMessage = '';


    // ---------------------------------------------------------
    // VALIDATION
    // ---------------------------------------------------------

    if (!this.isValid()) {

      this.errorMessage =
        'Please fill all required fields.';

      return;
    }


    // ---------------------------------------------------------
    // REQUEST
    // ---------------------------------------------------------

    const request = {

      firstName:
        this.student.firstName.trim(),

      lastName:
        this.student.lastName.trim(),

      dateOfBirth:
        this.student.dateOfBirth,

      gender:
        this.student.gender,

      bloodGroup:
        this.student.bloodGroup.trim() ||
        undefined,

      fatherName:
        this.student.fatherName.trim(),

      motherName:
        this.student.motherName.trim() ||
        undefined,

      guardianName:
        this.student.guardianName.trim() ||
        undefined,

      mobile:
        this.student.mobile.trim(),

      email:
        this.student.email.trim() ||
        undefined,

      address:
        this.student.address.trim() ||
        undefined,

      organizationId:
        this.student.organizationId!,

      classId:
        this.student.classId!,

      sectionId:
        this.student.sectionId!

    };


    // ---------------------------------------------------------
    // LOADING
    // ---------------------------------------------------------

    this.loading = true;


    // =========================================================
    // EDIT MODE
    // =========================================================

    if (
      this.editMode &&
      this.studentId
    ) {

      this.studentService
        .updateStudent(
          this.studentId,
          request
        )
        .subscribe({

          next: (response) => {

            console.log(
              'Student updated successfully:',
              response
            );

            this.loading = false;

            this.router.navigate([
              '/students'
            ]);
          },

          error: (error) => {

            console.error(
              'Student update failed:',
              error
            );

            this.loading = false;

            this.errorMessage =
              error?.error?.message ||
              'Unable to update student. Please try again.';
          }

        });

      return;
    }


    // =========================================================
    // CREATE MODE
    // =========================================================

    this.studentService
      .createStudent(request)
      .subscribe({

        next: (response) => {

          console.log(
            'Student created successfully:',
            response
          );

          this.loading = false;

          this.router.navigate([
            '/students'
          ]);
        },

        error: (error) => {

          console.error(
            'Student creation failed:',
            error
          );

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to create student. Please try again.';
        }

      });
  }


  // =========================================================
  // VALIDATION
  // =========================================================

  private isValid(): boolean {

    return !!(

      this.student.firstName.trim() &&

      this.student.lastName.trim() &&

      this.student.dateOfBirth &&

      this.student.gender &&

      this.student.fatherName.trim() &&

      this.student.mobile.trim() &&

      this.student.organizationId &&

      this.student.classId &&

      this.student.sectionId

    );
  }


  // =========================================================
  // LOAD STUDENT FOR EDIT
  // =========================================================

//   private loadStudent(id: number): void {
//
//     this.loading = true;
//
//     this.studentService
//       .getStudentById(id)
//       .subscribe({
//
//         next: (student) => {
//
//           console.log(
//             'Student API response:',
//             student
//           );
//
//
//           // ---------------------------------------------------
//           // ASSIGN API DATA TO FORM
//           // ---------------------------------------------------
//
//           this.student = {
//
//             firstName:
//               student.firstName ?? '',
//
//             lastName:
//               student.lastName ?? '',
//
//             dateOfBirth:
//               student.dateOfBirth ?? '',
//
//             gender:
//               student.gender ?? '',
//
//             bloodGroup:
//               student.bloodGroup ?? '',
//
//             fatherName:
//               student.fatherName ?? '',
//
//             motherName:
//               student.motherName ?? '',
//
//             guardianName:
//               student.guardianName ?? '',
//
//             mobile:
//               student.mobile ?? '',
//
//             email:
//               student.email ?? '',
//
//             address:
//               student.address ?? '',
//
//             photoUrl:
//               student.photoUrl ?? '',
//
//             organizationId:
//               student.organizationId ?? null,
//
//             classId:
//               student.classId ?? null,
//
//             sectionId:
//               student.sectionId ?? null
//           };
//
//
//           // ---------------------------------------------------
//           // EXISTING PHOTO
//           // ---------------------------------------------------
//
//           if (student.photoUrl) {
//
//             this.photoPreview =
//               student.photoUrl;
//           }
//
//           else {
//
//             this.photoPreview = null;
//           }
//
//
//           // ---------------------------------------------------
//           // FILTER DROPDOWNS
//           // ---------------------------------------------------
//
//           this.filterClassRooms();
//
//           this.filterSections();
//
//
//           this.loading = false;
//
//
//           console.log(
//             'Student assigned:',
//             this.student
//           );
//         },
//
//         error: (error) => {
//
//           console.error(
//             'Failed to load student:',
//             error
//           );
//
//           this.errorMessage =
//             error?.error?.message ||
//             'Unable to load student.';
//
//           this.loading = false;
//         }
//
//       });
//   }
private loadStudent(id: number): void {

  this.loading = true;
  this.errorMessage = '';

  this.studentService
    .getStudentById(id)
    .subscribe({

      next: (response) => {

        console.log(
          'Student API response:',
          response
        );

        this.student = {

          firstName:
            response.firstName ?? '',

          lastName:
            response.lastName ?? '',

          dateOfBirth:
            response.dateOfBirth ?? '',

          gender:
            response.gender ?? '',

          bloodGroup:
            response.bloodGroup ?? '',

          fatherName:
            response.fatherName ?? '',

          motherName:
            response.motherName ?? '',

          guardianName:
            response.guardianName ?? '',

          mobile:
            response.mobile ?? '',

          email:
            response.email ?? '',

          address:
            response.address ?? '',

          photoUrl:
            response.photoUrl ?? '',

          organizationId:
            response.organizationId ?? null,

          classId:
            response.classId ?? null,

          sectionId:
            response.sectionId ?? null

        };

        // Existing photo
        if (response.photoUrl) {

          this.photoPreview =
            response.photoUrl;

        } else {

          this.photoPreview = null;

        }

        // Refresh dependent dropdowns
        this.filterClassRooms();
        this.filterSections();

        this.loading = false;

        // Make sure Angular updates the form
        this.cdr.detectChanges();

        console.log(
          'Student assigned:',
          this.student
        );

      },

      error: (error) => {

        console.error(
          'Unable to load student:',
          error
        );

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Unable to load student.';

        this.cdr.detectChanges();
      }

    });
}

  // =========================================================
  // INITIALIZE NEW STUDENT
  // =========================================================

  private initializeNewStudent(): void {

    this.student = {

      firstName: '',

      lastName: '',

      dateOfBirth: '',

      gender: '',

      bloodGroup: '',

      fatherName: '',

      motherName: '',

      guardianName: '',

      mobile: '',

      email: '',

      address: '',

      photoUrl: '',

      organizationId: null,

      classId: null,

      sectionId: null

    };


    this.selectedPhoto = null;

    this.photoPreview = null;

    this.filteredClassRooms = [];

    this.filteredSections = [];

    this.submitted = false;

    this.errorMessage = '';
  }


  // =========================================================
  // CANCEL
  // =========================================================

  cancel(): void {

    this.router.navigate([
      '/students'
    ]);
  }
}
