import { Component } from '@angular/core';
import { ContactForm } from '../../contact/contact-form/contact-form';
import { PROFILE, SOCIAL_LINKS } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-contact-section',
  imports: [ContactForm, RevealDirective],
  template: `
    <section id="contact" class="section section--alt">
      <div class="container grid">
        <div appReveal>
          <p class="section__eyebrow">Contact</p>
          <h2 class="section__title">Let's talk about your project</h2>
          <p class="section__lead">
            Tell me what you need to build, fix or deploy. I read every message and reply personally.
          </p>
          <ul class="points">
            <li>Based in {{ location }}, working with clients remotely</li>
            <li>Clear scope, regular updates, clean hand-over</li>
          </ul>
          @if (links.length) {
            <p class="also">
              Also find me on
              @for (link of links; track link.label; let last = $last) {
                <a [href]="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }}</a
                >{{ last ? '.' : ', ' }}
              }
            </p>
          }
        </div>

        <div class="card form-card" appReveal>
          <app-contact-form />
        </div>
      </div>
    </section>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 3rem;
      align-items: start;
    }
    .points {
      display: grid;
      gap: 0.5rem;
      margin: 1.2rem 0;
      padding-left: 1.1rem;
      color: var(--text-muted);
      list-style: disc;
    }
    .also {
      color: var(--text-muted);
    }
    .form-card {
      padding: clamp(1.25rem, 3vw, 2rem);
    }
    @media (max-width: 860px) {
      .grid {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }
  `,
})
export class ContactSection {
  protected readonly location = PROFILE.location;
  protected readonly links = SOCIAL_LINKS.filter((l) => l.url);
}
