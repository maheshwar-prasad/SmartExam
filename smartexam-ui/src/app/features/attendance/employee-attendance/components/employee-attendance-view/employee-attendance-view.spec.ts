import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeAttendanceView } from './employee-attendance-view';

describe('EmployeeAttendanceView', () => {
  let component: EmployeeAttendanceView;
  let fixture: ComponentFixture<EmployeeAttendanceView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAttendanceView],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeAttendanceView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
