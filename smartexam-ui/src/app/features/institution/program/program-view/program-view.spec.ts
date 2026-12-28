import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgramView } from './program-view';

describe('ProgramView', () => {
  let component: ProgramView;
  let fixture: ComponentFixture<ProgramView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgramView],
    }).compileComponents();

    fixture = TestBed.createComponent(ProgramView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
