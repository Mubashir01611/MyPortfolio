import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROFILE } from '../content/portfolio.content';
import { ThemeService } from '../theme/theme.service';

interface NavItem {
  label: string;
  fragment: string;
}

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  template: `
    <header class="header">
      <div class="container header__bar">
        <a class="brand" routerLink="/" fragment="top" aria-label="Home">
          <span class="brand__mark">{{ profile.initials }}</span>
          <span class="brand__name">{{ profile.name }}</span>
        </a>

        <nav class="nav" [class.nav--open]="menuOpen" aria-label="Main">
          @for (item of nav; track item.fragment) {
            <a [routerLink]="'/'" [fragment]="item.fragment" (click)="menuOpen = false">{{ item.label }}</a>
          }
        </nav>

        <div class="actions">
          <button
            type="button"
            class="icon-btn"
            (click)="theme.toggle()"
            [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          >
            {{ theme.theme() === 'dark' ? '☀' : '☾' }}
          </button>
          <button
            type="button"
            class="icon-btn menu-btn"
            (click)="menuOpen = !menuOpen"
            [attr.aria-expanded]="menuOpen"
            aria-label="Toggle menu"
          >
            {{ menuOpen ? '✕' : '☰' }}
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    .header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: color-mix(in srgb, var(--bg) 82%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .header__bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      height: 4rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--text);
      font-weight: 700;
      &:hover {
        text-decoration: none;
      }
    }
    .brand__mark {
      display: grid;
      place-items: center;
      width: 2.1rem;
      height: 2.1rem;
      border-radius: 9px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #061018;
      font-size: 0.85rem;
      font-weight: 800;
    }
    .nav {
      display: flex;
      gap: 1.4rem;
      a {
        color: var(--text-muted);
        font-size: 0.95rem;
        font-weight: 500;
        &:hover {
          color: var(--text);
          text-decoration: none;
        }
      }
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .icon-btn {
      display: grid;
      place-items: center;
      width: 2.4rem;
      height: 2.4rem;
      background: transparent;
      border: 1px solid var(--border);
      border-radius: 10px;
      color: var(--text);
      font-size: 1.05rem;
      cursor: pointer;
      &:hover {
        background: var(--surface-2);
      }
    }
    .menu-btn {
      display: none;
    }
    @media (max-width: 860px) {
      .menu-btn {
        display: grid;
      }
      .nav {
        position: absolute;
        top: 4rem;
        left: 0;
        right: 0;
        display: none;
        flex-direction: column;
        gap: 0;
        padding: 0.5rem 1.25rem 1rem;
        background: var(--bg-elevated);
        border-bottom: 1px solid var(--border);
        a {
          padding: 0.75rem 0;
          border-bottom: 1px solid var(--border);
        }
      }
      .nav--open {
        display: flex;
      }
    }
    @media (max-width: 520px) {
      .brand__name {
        display: none;
      }
    }
  `,
})
export class SiteHeader {
  protected readonly profile = PROFILE;
  protected readonly theme = inject(ThemeService);
  protected menuOpen = false;

  protected readonly nav: NavItem[] = [
    { label: 'About', fragment: 'about' },
    { label: 'Skills', fragment: 'skills' },
    { label: 'Experience', fragment: 'experience' },
    { label: 'Projects', fragment: 'projects' },
    { label: 'Services', fragment: 'services' },
    { label: 'How I deploy', fragment: 'deploy' },
    { label: 'Contact', fragment: 'contact' },
  ];
}
