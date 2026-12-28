import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyLeaveRequests } from './my-leave-requests';

describe('MyLeaveRequests', () => {
  let component: MyLeaveRequests;
  let fixture: ComponentFixture<MyLeaveRequests>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyLeaveRequests],
    }).compileComponents();

    fixture = TestBed.createComponent(MyLeaveRequests);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
