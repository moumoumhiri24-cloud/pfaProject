import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateFactureClientComponent } from './update-facture-client.component';

describe('UpdateFactureClientComponent', () => {
  let component: UpdateFactureClientComponent;
  let fixture: ComponentFixture<UpdateFactureClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateFactureClientComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UpdateFactureClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
