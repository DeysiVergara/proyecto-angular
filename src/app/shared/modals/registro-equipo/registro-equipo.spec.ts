import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroEquipoComponent } from './registro-equipo';

describe('RegistroEquipo', () => {
  let component: RegistroEquipoComponent;
  let fixture: ComponentFixture<RegistroEquipoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroEquipoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroEquipoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
