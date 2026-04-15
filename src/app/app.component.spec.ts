import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { BFF_API_BASE_URL } from '@core/tokens/bff-api-base-url.token';
import { MFE_BASE_URL } from '@core/tokens/mfe-base-url.token';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideAnimations(),
        { provide: BFF_API_BASE_URL, useValue: 'http://localhost:3000' },
        { provide: MFE_BASE_URL, useValue: 'http://localhost:4201' },
      ],
    }).compileComponents();
  });

  it('debe crear el componente raíz', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('tiene el título "dashboard-widget"', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.title).toBe('dashboard-widget');
  });
});
