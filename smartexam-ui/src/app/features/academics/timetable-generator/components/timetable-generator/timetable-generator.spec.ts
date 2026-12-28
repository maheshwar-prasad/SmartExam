import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimetableGenerator } from './timetable-generator';

describe('TimetableGenerator', () => {
  let component: TimetableGenerator;
  let fixture: ComponentFixture<TimetableGenerator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimetableGenerator],
    }).compileComponents();

    fixture = TestBed.createComponent(TimetableGenerator);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
