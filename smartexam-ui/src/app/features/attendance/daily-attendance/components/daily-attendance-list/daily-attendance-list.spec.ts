import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DailyAttendanceList } from './daily-attendance-list';

describe('DailyAttendanceList', () => {
  let component: DailyAttendanceList;
  let fixture: ComponentFixture<DailyAttendanceList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyAttendanceList],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyAttendanceList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
