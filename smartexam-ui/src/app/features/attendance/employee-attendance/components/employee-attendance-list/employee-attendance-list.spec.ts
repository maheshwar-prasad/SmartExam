import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeAttendanceList } from './employee-attendance-list';

describe('EmployeeAttendanceList', () => {
  let component: EmployeeAttendanceList;
  let fixture: ComponentFixture<EmployeeAttendanceList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeAttendanceList],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeAttendanceList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
