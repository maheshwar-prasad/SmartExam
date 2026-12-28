import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClassTimetableList } from './class-timetable-list';

describe('ClassTimetableList', () => {
  let component: ClassTimetableList;
  let fixture: ComponentFixture<ClassTimetableList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassTimetableList],
    }).compileComponents();

    fixture = TestBed.createComponent(ClassTimetableList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
