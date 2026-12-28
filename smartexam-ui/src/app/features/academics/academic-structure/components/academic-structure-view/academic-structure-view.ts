import { Component, OnInit, inject,  ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AcademicStructure } from '../../models/academic-structure.model';
import { AcademicStructureService } from '../../services/academic-structure.service';

@Component({
  selector: 'app-academic-structure-view',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './academic-structure-view.html',
  styleUrl: './academic-structure-view.scss'
})
export class AcademicStructureViewComponent implements OnInit {
  structure?: AcademicStructure;
  loading = false;
  errorMessage = '';
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly structureService: AcademicStructureService

  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || Number.isNaN(id)) {
      this.errorMessage = 'Invalid academic structure ID.';
      return;
    }

    this.loadStructure(id);
  }

  loadStructure(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.structureService.getById(id).subscribe({
      next: data => {
        this.structure = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.loading = false;
        this.cdr.detectChanges();
        this.errorMessage =
          error?.error?.message ?? 'Unable to load academic structure details.';
      }
    });
  }

  edit(): void {
    if (this.structure) {
      this.router.navigate([
        '/academics/academic-structures/edit',
        this.structure.id
      ]);
    }
  }

  backToList(): void {
    this.router.navigate(['/academics/academic-structures']);
  }
}
