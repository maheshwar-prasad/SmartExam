import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  ClassRoom
} from '../../models/class-room.model';

import {
  ClassRoomService
} from '../../services/class-room.service';


@Component({
  selector: 'app-class-room-view',

  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl:
    './class-room-view.html',

  styleUrl:
    './class-room-view.scss'
})
export class ClassRoomViewComponent
  implements OnInit {


  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly classRoomService =
    inject(ClassRoomService);
  private readonly cdr = inject(ChangeDetectorRef);

  classRoom:
    ClassRoom | null = null;

  loading = false;

  errorMessage = '';


  ngOnInit(): void {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (
      !Number.isFinite(id) ||
      id <= 0
    ) {

      this.errorMessage =
        'Invalid class ID.';

      return;
    }

    this.loadClassRoom(id);

  }


  private loadClassRoom(id: number): void {

    this.loading = true;
    this.errorMessage = '';

    this.classRoomService
      .getClassRoomById(id)
      .subscribe({
        next: (response) => {

          this.classRoom = response;
          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load class room:',
            error
          );

          this.errorMessage =
            error?.error?.message ??
            'Failed to load class details.';

          this.loading = false;

          this.cdr.detectChanges();
        }
      });
  }


  goBack(): void {

    this.router.navigate([
      '/academics/classes'
    ]);

  }


  editClassRoom(): void {

    if (!this.classRoom?.id) {
      return;
    }

    this.router.navigate([
      '/academics/classes/edit',
      this.classRoom.id
    ]);

  }

}
