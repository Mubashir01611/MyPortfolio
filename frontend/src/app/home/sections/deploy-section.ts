import { Component } from '@angular/core';
import { JOURNEY, PRACTICES } from '../../content/portfolio.content';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-deploy-section',
  imports: [RevealDirective],
  template: `
    <section id="deploy" class="section">
      <div class="container">
        <p class="section__eyebrow">How I deploy</p>
        <h2 class="section__title">From your browser to the database</h2>
        <p class="section__lead">
          This is the exact journey of the message you send from the contact form below. Knowing every hop is how
          I debug problems in production, and how I explain a system to a client.
        </p>

        <ol class="journey">
          @for (step of journey; track step.title; let i = $index) {
            <li class="card step" appReveal>
              <span class="num">{{ i + 1 }}</span>
              <h3>{{ step.title }}</h3>
              <p class="where">{{ step.where }}</p>
              <p>{{ step.text }}</p>
            </li>
          }
        </ol>

        <h3 class="practices-title">Habits that keep it safe and repeatable</h3>
        <ul class="chips">
          @for (practice of practices; track practice) {
            <li class="chip">{{ practice }}</li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .journey {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
      gap: 1rem;
      margin: 2.2rem 0 2.4rem;
      padding: 0;
      list-style: none;
    }
    @media (min-width: 1000px) {
      .journey {
        grid-template-columns: repeat(5, 1fr);
      }
    }
    .step {
      position: relative;
      padding-top: 1.8rem;
      &:not(:last-child)::after {
        content: '→';
        position: absolute;
        top: 0.9rem;
        right: -0.85rem;
        z-index: 1;
        color: var(--accent-strong);
        font-weight: 700;
      }
    }
    .num {
      position: absolute;
      top: -0.75rem;
      left: 1.2rem;
      display: grid;
      place-items: center;
      width: 1.6rem;
      height: 1.6rem;
      background: var(--accent);
      border-radius: 50%;
      color: var(--on-accent);
      font-size: 0.8rem;
      font-weight: 800;
    }
    h3 {
      margin-bottom: 0.1rem;
      font-size: 1.05rem;
    }
    .where {
      margin: 0 0 0.6rem;
      color: var(--accent-strong);
      font-size: 0.82rem;
      font-weight: 600;
    }
    .step p:last-child {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .practices-title {
      margin-bottom: 0.8rem;
      font-size: 1rem;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    @media (max-width: 700px) {
      .step::after {
        display: none;
      }
    }
  `,
})
export class DeploySection {
  protected readonly journey = JOURNEY;
  protected readonly practices = PRACTICES;
}
