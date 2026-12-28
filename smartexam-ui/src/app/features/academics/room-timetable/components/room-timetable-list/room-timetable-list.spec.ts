import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RoomTimetableList } from './room-timetable-list';

describe('RoomTimetableList', () => {
  let component: RoomTimetableList;
  let fixture: ComponentFixture<RoomTimetableList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomTimetableList],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomTimetableList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
