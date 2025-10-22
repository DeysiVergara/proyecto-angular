import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EquipoComputo } from './equipo-computo';

describe('EquipoComputo', () => {
  let component: EquipoComputo;
  let fixture: ComponentFixture<EquipoComputo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipoComputo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EquipoComputo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
