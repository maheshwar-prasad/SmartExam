import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CampusForm } from './campus-form';

describe('CampusForm', () => {
  let component: CampusForm;
  let fixture: ComponentFixture<CampusForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampusForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CampusForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
