import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExamSubjectList } from './exam-subject-list';

describe('ExamSubjectList', () => {
  let component: ExamSubjectList;
  let fixture: ComponentFixture<ExamSubjectList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExamSubjectList],
    }).compileComponents();

    fixture = TestBed.createComponent(ExamSubjectList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
