import { Component } from '@angular/core';
import { PROFILE, SOCIAL_LINKS } from '../content/portfolio.content';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="footer">
      <div class="container footer__inner">
        <p>© {{ year }} {{ profile.name }}. Built with Angular and ASP.NET Core.</p>
        <ul class="links">
          @for (link of links; track link.label) {
            <li><a [href]="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }}</a></li>
          }
        </ul>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      padding-block: 2rem;
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .footer__inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    p {
      margin: 0;
    }
    .links {
      display: flex;
      gap: 1.2rem;
    }
  `,
})
export class SiteFooter {
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();
  protected readonly links = SOCIAL_LINKS.filter((l) => l.url);
}
