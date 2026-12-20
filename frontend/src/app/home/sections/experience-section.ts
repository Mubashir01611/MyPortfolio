import { Component } from '@angular/core';
import { EXPERIENCE } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-experience-section',
  imports: [RevealDirective],
  template: `
    <section id="experience" class="section section--alt">
      <div class="container">
        <p class="section__eyebrow">Experience</p>
        <h2 class="section__title">Where I've worked</h2>
        <p class="section__lead">
          Client and employer projects are confidential, so they are described by what they do, not by who they are for.
        </p>

        <ol class="timeline">
          @for (job of jobs; track job.company) {
            <li class="entry" appReveal>
              <header>
                <h3>{{ job.role }}</h3>
                <p class="where">{{ job.company }} · {{ job.place }}</p>
                <p class="period">{{ job.period }}</p>
              </header>

              <div class="projects">
                @for (project of job.projects; track project.title) {
                  <article class="card">
                    <h4>{{ project.title }}</h4>
                    <ul>
                      @for (point of project.points; track point) {
                        <li>{{ point }}</li>
                      }
                    </ul>
                  </article>
                }
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styles: `
    .timeline {
      position: relative;
      margin: 2.4rem 0 0;
      padding: 0 0 0 1.6rem;
      list-style: none;
      border-left: 2px solid var(--border);
    }
    .entry {
      position: relative;
      margin-bottom: 2.6rem;
      &::before {
        content: '';
        position: absolute;
        left: -2.1rem;
        top: 0.45rem;
        width: 0.85rem;
        height: 0.85rem;
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 0 4px var(--bg-elevated);
      }
      &:last-child {
        margin-bottom: 0;
      }
    }
    h3 {
      margin-bottom: 0.1rem;
      font-size: 1.3rem;
    }
    .where {
      margin: 0;
      color: var(--accent-strong);
      font-weight: 600;
    }
    .period {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .projects {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(19rem, 1fr));
      gap: 1rem;
    }
    h4 {
      font-size: 1rem;
    }
    .card ul {
      display: grid;
      gap: 0.5rem;
      padding-left: 1.1rem;
      color: var(--text-muted);
      font-size: 0.93rem;
      list-style: disc;
    }
  `,
})
export class ExperienceSection {
  protected readonly jobs = EXPERIENCE;
}
