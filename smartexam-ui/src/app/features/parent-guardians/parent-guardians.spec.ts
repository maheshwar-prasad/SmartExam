import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParentGuardians } from './parent-guardians';

describe('ParentGuardians', () => {
  let component: ParentGuardians;
  let fixture: ComponentFixture<ParentGuardians>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParentGuardians],
    }).compileComponents();

    fixture = TestBed.createComponent(ParentGuardians);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
