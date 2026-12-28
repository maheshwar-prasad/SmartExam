import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimetableConflictList } from './timetable-conflict-list';

describe('TimetableConflictList', () => {
  let component: TimetableConflictList;
  let fixture: ComponentFixture<TimetableConflictList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimetableConflictList],
    }).compileComponents();

    fixture = TestBed.createComponent(TimetableConflictList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
