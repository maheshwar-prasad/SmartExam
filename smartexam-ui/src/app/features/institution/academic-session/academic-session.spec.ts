import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AcademicSession } from './academic-session';

describe('AcademicSession', () => {
  let component: AcademicSession;
  let fixture: ComponentFixture<AcademicSession>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcademicSession],
    }).compileComponents();

    fixture = TestBed.createComponent(AcademicSession);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
