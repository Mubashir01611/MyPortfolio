import { Component } from '@angular/core';
import { PROFILE } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-about-section',
  imports: [RevealDirective],
  template: `
    <section id="about" class="section section--alt">
      <div class="container">
        <p class="section__eyebrow">About</p>
        <h2 class="section__title">Engineer first, then everything around it</h2>

        <div class="grid">
          <div appReveal>
            @for (paragraph of profile.about; track $index) {
              <p class="para">{{ paragraph }}</p>
            }

            <div class="education card">
              <h3>{{ profile.education.degree }}</h3>
              <p>{{ profile.education.school }}</p>
              <p class="meta">{{ profile.education.period }} · {{ profile.education.result }}</p>
            </div>
          </div>

          <ul class="stats">
            @for (stat of profile.stats; track stat.label) {
              <li class="card stat" appReveal>
                <strong>{{ stat.value }}</strong>
                <span>{{ stat.label }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 3rem;
      margin-top: 2rem;
    }
    .para {
      color: var(--text-muted);
      font-size: 1.05rem;
    }
    .education {
      margin-top: 1.5rem;
      h3 {
        margin-bottom: 0.2rem;
        font-size: 1.1rem;
      }
      p {
        margin: 0;
      }
      .meta {
        color: var(--text-muted);
        font-size: 0.9rem;
      }
    }
    .stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      align-content: start;
    }
    .stat {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      strong {
        color: var(--accent-strong);
        font-size: 2.2rem;
        line-height: 1;
      }
      span {
        color: var(--text-muted);
        font-size: 0.85rem;
      }
    }
    @media (max-width: 860px) {
      .grid {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }
  `,
})
export class AboutSection {
  protected readonly profile = PROFILE;
}
