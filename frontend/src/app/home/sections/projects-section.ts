import { Component } from '@angular/core';
import { PROJECTS } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-projects-section',
  imports: [RevealDirective],
  template: `
    <section id="projects" class="section">
      <div class="container">
        <p class="section__eyebrow">Projects</p>
        <h2 class="section__title">Things I can show you</h2>
        <p class="section__lead">
          Work I'm free to show publicly. Both are real, running full-stack applications.
        </p>

        <div class="projects">
          @for (project of projects; track project.title) {
            <article class="card project" appReveal>
              <p class="badge">{{ project.badge }}</p>
              <h3>{{ project.title }}</h3>
              <p class="summary">{{ project.summary }}</p>

              <ul class="highlights">
                @for (item of project.highlights; track item) {
                  <li>{{ item }}</li>
                }
              </ul>

              <ul class="chips">
                @for (tech of project.stack; track tech) {
                  <li class="chip">{{ tech }}</li>
                }
              </ul>

              @if (project.links.length) {
                <div class="links">
                  @for (link of project.links; track link.label; let first = $first) {
                    <a
                      class="btn btn--small"
                      [class.btn--ghost]="!first"
                      [href]="link.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      >{{ link.label }} ↗</a
                    >
                  }
                </div>
              }
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .projects {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
      gap: 1.5rem;
      margin-top: 2.2rem;
    }
    .project {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .badge {
      align-self: flex-start;
      margin: 0 0 0.4rem;
      padding: 0.2rem 0.7rem;
      background: color-mix(in srgb, var(--accent) 16%, transparent);
      border-radius: 999px;
      color: var(--accent-strong);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.03em;
    }
    h3 {
      margin-bottom: 0.3rem;
      font-size: 1.35rem;
    }
    .summary {
      color: var(--text-muted);
    }
    .highlights {
      display: grid;
      gap: 0.45rem;
      margin-bottom: 0.8rem;
      padding-left: 1.1rem;
      font-size: 0.93rem;
      list-style: disc;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-bottom: 1rem;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-top: auto;
    }
  `,
})
export class ProjectsSection {
  protected readonly projects = PROJECTS;
}
