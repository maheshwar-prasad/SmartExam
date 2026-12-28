import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentPromotion } from './student-promotion';

describe('StudentPromotion', () => {
  let component: StudentPromotion;
  let fixture: ComponentFixture<StudentPromotion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentPromotion],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentPromotion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
