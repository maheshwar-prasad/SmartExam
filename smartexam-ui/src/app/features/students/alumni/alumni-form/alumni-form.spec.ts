import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlumniForm } from './alumni-form';

describe('AlumniForm', () => {
  let component: AlumniForm;
  let fixture: ComponentFixture<AlumniForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlumniForm],
    }).compileComponents();

    fixture = TestBed.createComponent(AlumniForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
