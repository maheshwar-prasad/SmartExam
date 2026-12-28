import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentDocuments } from './student-documents';

describe('StudentDocuments', () => {
  let component: StudentDocuments;
  let fixture: ComponentFixture<StudentDocuments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentDocuments],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentDocuments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
