import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimetableConfigurationForm } from './timetable-configuration-form';

describe('TimetableConfigurationForm', () => {
  let component: TimetableConfigurationForm;
  let fixture: ComponentFixture<TimetableConfigurationForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimetableConfigurationForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TimetableConfigurationForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
