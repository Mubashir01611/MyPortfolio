import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-services-section',
  imports: [RevealDirective, RouterLink],
  template: `
    <section id="services" class="section section--alt">
      <div class="container">
        <p class="section__eyebrow">Services</p>
        <h2 class="section__title">How I can help your project</h2>
        <p class="section__lead">
          From a single API endpoint to a complete application, delivered with tests and a clean hand-over.
        </p>

        <div class="grid">
          @for (service of services; track service.title) {
            <article class="card card--hover" appReveal>
              <span class="icon" aria-hidden="true">{{ service.icon }}</span>
              <h3>{{ service.title }}</h3>
              <p>{{ service.description }}</p>
            </article>
          }
        </div>

        <p class="cta">
          <a class="btn" routerLink="/" fragment="contact">Tell me about your project</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
      gap: 1.25rem;
      margin-top: 2.2rem;
    }
    .icon {
      display: grid;
      place-items: center;
      width: 2.8rem;
      height: 2.8rem;
      margin-bottom: 1rem;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      border-radius: 12px;
      color: var(--accent-strong);
      font-family: ui-monospace, Consolas, monospace;
      font-size: 0.95rem;
      font-weight: 700;
    }
    h3 {
      font-size: 1.1rem;
    }
    p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    .cta {
      margin: 2.4rem 0 0;
    }
  `,
})
export class ServicesSection {
  protected readonly services = SERVICES;
}
