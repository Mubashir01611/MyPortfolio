import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROFILE, SOCIAL_LINKS } from '../../content/portfolio.content';

@Component({
  selector: 'app-hero-section',
  imports: [RouterLink],
  template: `
    <section id="top" class="hero">
      <div class="container hero__grid">
        <div class="hero__text">
          <p class="status"><span class="dot"></span>{{ profile.availability }}</p>
          <h1>
            Hi, I'm <span class="gradient">{{ profile.name }}</span>
          </h1>
          <p class="role">{{ profile.role }}</p>
          <p class="headline">{{ profile.headline }}</p>
          <p class="intro">{{ profile.intro }}</p>

          <div class="cta">
            <a class="btn" routerLink="/" fragment="projects">View my work</a>
            <a class="btn btn--ghost" routerLink="/" fragment="contact">Contact me</a>
          </div>

          <ul class="social">
            @for (link of links; track link.label) {
              <li>
                <a [href]="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
              </li>
            }
          </ul>
        </div>

        <div class="hero__visual" aria-hidden="true">
          @if (profile.photo) {
            <img class="avatar" [src]="profile.photo" [alt]="profile.name" width="320" height="320" />
          } @else {
            <div class="avatar avatar--initials">{{ profile.initials }}</div>
          }
          <div class="code-card">
            <span class="c-key">const</span> mubashir = {{ '{' }}<br />
            &nbsp;&nbsp;stack: [<span class="c-str">'.NET'</span>, <span class="c-str">'Angular'</span>,
            <span class="c-str">'SQL'</span>],<br />
            &nbsp;&nbsp;ships: <span class="c-key">true</span><br />
            {{ '}' }};
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero {
      padding-block: clamp(3rem, 9vw, 7rem);
      background: var(--hero-glow);
    }
    .hero__grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      align-items: center;
      gap: 3rem;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.2rem;
      padding: 0.3rem 0.85rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      color: var(--text-muted);
      font-size: 0.85rem;
    }
    .dot {
      width: 0.55rem;
      height: 0.55rem;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.2);
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.8rem);
      margin-bottom: 0.2em;
    }
    .gradient {
      background: linear-gradient(90deg, var(--accent-strong), var(--accent-2));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .role {
      color: var(--accent-strong);
      font-size: 1.25rem;
      font-weight: 600;
    }
    .headline {
      font-size: clamp(1.1rem, 2.4vw, 1.4rem);
      font-weight: 600;
    }
    .intro {
      max-width: 38rem;
      color: var(--text-muted);
      font-size: 1.05rem;
    }
    .cta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.8rem;
      margin-block: 1.6rem 1.4rem;
    }
    .social {
      display: flex;
      gap: 1.2rem;
      a {
        color: var(--text-muted);
        font-weight: 500;
        &:hover {
          color: var(--accent-strong);
        }
      }
    }
    .hero__visual {
      position: relative;
      display: grid;
      justify-items: center;
    }
    .avatar {
      width: min(18rem, 70vw);
      aspect-ratio: 1;
      border-radius: 28% 72% 63% 37% / 40% 38% 62% 60%;
      border: 1px solid var(--border);
      object-fit: cover;
      box-shadow: var(--shadow);
    }
    .avatar--initials {
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #061018;
      font-size: 5rem;
      font-weight: 800;
      letter-spacing: -0.04em;
    }
    .code-card {
      position: absolute;
      right: -0.5rem;
      bottom: -2.6rem;
      padding: 0.9rem 1.1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: var(--shadow);
      font-family: ui-monospace, 'Cascadia Code', Consolas, monospace;
      font-size: 0.78rem;
      line-height: 1.6;
    }
    .c-key {
      color: var(--accent-2);
    }
    .c-str {
      color: var(--accent-strong);
    }
    @media (max-width: 860px) {
      .hero__grid {
        grid-template-columns: 1fr;
      }
      .hero__visual {
        order: -1;
        justify-items: start;
        margin-bottom: 1rem;
      }
      .code-card {
        display: none;
      }
    }
  `,
})
export class HeroSection {
  protected readonly profile = PROFILE;
  protected readonly links = SOCIAL_LINKS.filter((l) => l.url);
}
