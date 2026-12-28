import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeaveRequestView } from './leave-request-view';

describe('LeaveRequestView', () => {
  let component: LeaveRequestView;
  let fixture: ComponentFixture<LeaveRequestView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaveRequestView],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaveRequestView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
