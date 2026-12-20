import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to dark when nothing is stored', () => {
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('restores the stored theme', () => {
    localStorage.setItem('portfolio-theme', 'light');
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('toggle flips the theme, sets <html data-theme> and remembers the choice', () => {
    const service = TestBed.inject(ThemeService);

    service.toggle();
    TestBed.tick(); // run the effect that writes the attribute and storage

    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('portfolio-theme')).toBe('light');
  });
});
