import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeAttendanceForm } from './employee-attendance-form';

describe('EmployeeAttendanceForm', () => {
  let component: EmployeeAttendanceForm;
  let fixture: ComponentFixture<EmployeeAttendanceForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAttendanceForm],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeAttendanceForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
