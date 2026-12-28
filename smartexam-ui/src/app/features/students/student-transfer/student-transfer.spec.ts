import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentTransfer } from './student-transfer';

describe('StudentTransfer', () => {
  let component: StudentTransfer;
  let fixture: ComponentFixture<StudentTransfer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentTransfer],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentTransfer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
