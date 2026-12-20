import { Component } from '@angular/core';
import { AboutSection } from './sections/about-section';
import { ContactSection } from './sections/contact-section';
import { DeploySection } from './sections/deploy-section';
import { ExperienceSection } from './sections/experience-section';
import { HeroSection } from './sections/hero-section';
import { ProjectsSection } from './sections/projects-section';
import { ServicesSection } from './sections/services-section';
import { SkillsSection } from './sections/skills-section';

/** The one-page portfolio: every section in reading order. */
@Component({
  selector: 'app-home',
  imports: [
    HeroSection,
    AboutSection,
    SkillsSection,
    ExperienceSection,
    ProjectsSection,
    ServicesSection,
    DeploySection,
    ContactSection,
  ],
  template: `
    <app-hero-section />
    <app-about-section />
    <app-skills-section />
    <app-experience-section />
    <app-projects-section />
    <app-services-section />
    <app-deploy-section />
    <app-contact-section />
  `,
})
export class Home {}
