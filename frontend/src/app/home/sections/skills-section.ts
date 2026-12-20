import { Component } from '@angular/core';
import { SKILL_GROUPS } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-skills-section',
  imports: [RevealDirective],
  template: `
    <section id="skills" class="section">
      <div class="container">
        <p class="section__eyebrow">Skills</p>
        <h2 class="section__title">The toolbox</h2>
        <p class="section__lead">
          A .NET-centred stack that covers the API, the database, the interface and the server it all runs on.
        </p>

        <div class="grid">
          @for (group of groups; track group.title) {
            <article class="card card--hover" appReveal>
              <h3>{{ group.title }}</h3>
              <ul class="chips">
                @for (item of group.items; track item) {
                  <li class="chip">{{ item }}</li>
                }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
      gap: 1.25rem;
      margin-top: 2.2rem;
    }
    h3 {
      margin-bottom: 0.9rem;
      font-size: 1.05rem;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  `,
})
export class SkillsSection {
  protected readonly groups = SKILL_GROUPS;
}
