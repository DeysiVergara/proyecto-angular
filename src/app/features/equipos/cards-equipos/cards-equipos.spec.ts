import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardsEquipos } from './cards-equipos';

describe('CardsEquipos', () => {
  let component: CardsEquipos;
  let fixture: ComponentFixture<CardsEquipos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardsEquipos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardsEquipos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
