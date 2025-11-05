import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { DetailForRubricaComponent } from "./detail-for-rubrica.component";

describe("DetailForRubricaComponent", () => {
  let component: DetailForRubricaComponent;
  let fixture: ComponentFixture<DetailForRubricaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DetailForRubricaComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailForRubricaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
