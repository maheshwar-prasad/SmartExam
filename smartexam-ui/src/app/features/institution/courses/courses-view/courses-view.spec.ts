import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoursesView } from './courses-view';

describe('CoursesView', () => {
  let component: CoursesView;
  let fixture: ComponentFixture<CoursesView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoursesView],
    }).compileComponents();

    fixture = TestBed.createComponent(CoursesView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
