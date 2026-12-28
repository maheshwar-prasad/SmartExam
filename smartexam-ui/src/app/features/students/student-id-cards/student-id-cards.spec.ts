import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentIdCards } from './student-id-cards';

describe('StudentIdCards', () => {
  let component: StudentIdCards;
  let fixture: ComponentFixture<StudentIdCards>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentIdCards],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentIdCards);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
