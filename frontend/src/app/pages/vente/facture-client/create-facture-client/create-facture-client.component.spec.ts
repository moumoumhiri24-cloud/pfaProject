import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateFactureClientComponent } from './create-facture-client.component';

describe('CreateFactureClientComponent', () => {
  let component: CreateFactureClientComponent;
  let fixture: ComponentFixture<CreateFactureClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateFactureClientComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreateFactureClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
