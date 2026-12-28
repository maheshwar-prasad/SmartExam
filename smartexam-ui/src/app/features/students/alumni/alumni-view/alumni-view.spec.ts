import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlumniView } from './alumni-view';

describe('AlumniView', () => {
  let component: AlumniView;
  let fixture: ComponentFixture<AlumniView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlumniView],
    }).compileComponents();

    fixture = TestBed.createComponent(AlumniView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
