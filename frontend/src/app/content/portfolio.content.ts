/**
 * ALL the text of the portfolio lives in this one file, so updating the site never means hunting
 * through templates. Employer/client work is described generically on purpose (confidential).
 */

export interface SocialLink {
  label: string;
  url: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  place: string;
  period: string;
  projects: { title: string; points: string[] }[];
}

export interface ProjectItem {
  title: string;
  badge: string;
  summary: string;
  highlights: string[];
  stack: string[];
  links: SocialLink[];
}

export interface ServiceItem {
  title: string;
  description: string;
  icon: string; // a single glyph; keeps the page free of icon libraries
}

export interface JourneyStep {
  title: string;
  where: string;
  text: string;
}

export const PROFILE = {
  name: 'Muhammad Mubashir',
  role: 'Full-Stack .NET Developer',
  location: 'Rawalpindi, Pakistan',
  initials: 'MM',
  /** Put a photo in frontend/public (e.g. profile.jpg) and set this to 'profile.jpg'. Empty = initials avatar. */
  photo: 'profile.jpg',
  headline: 'I build enterprise web applications that ship and keep running.',
  intro:
    'Full-stack .NET developer working with ASP.NET Core, Angular and SQL Server. I design clean, testable APIs, build the interfaces on top of them and take them all the way to a live server.',
  availability: 'Open to freelance projects',
  about: [
    'I work on production systems every day: a multi-tenant SaaS platform with 8+ microservices and 200+ endpoints, a government inventory system and a national aviation regulatory platform. That means I am used to unfamiliar codebases, live issues and careful releases.',
    'I care about structure. Clean Architecture, repository pattern, unit tests and clear contracts between frontend and backend keep a project easy to change after the first release.',
    'I also like owning the full journey, from the first commit to the DNS record: publishing to IIS, configuring secrets and CORS, and automating the build with GitHub Actions.',
  ],
  education: {
    degree: 'BS Computer Science',
    school: 'Gomal University, Dera Ismail Khan',
    period: '2021 to 2025',
    result: 'CGPA 3.7 / 4.0',
  },
  stats: [
    { value: '8+', label: 'microservices worked across' },
    { value: '200+', label: 'API endpoints in one platform' },
    { value: '3', label: 'production systems supported' },
    { value: '3.7', label: 'CGPA, BS Computer Science' },
  ],
};

/** Leave `url` empty to hide a link (it is simply not rendered). */
export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'GitHub', url: 'https://github.com/Mubashir01611' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/muhammad-mubashir-dev' },
  { label: 'Upwork', url: 'https://www.upwork.com/freelancers/~01b7f208466a9bd79b' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'Backend',
    items: [
      'C#',
      'ASP.NET Core',
      'ASP.NET MVC',
      'Web API',
      'Microservices',
      'Clean Architecture',
      'Repository Pattern',
      'CQRS / MediatR',
      'LINQ',
      'Entity Framework Core',
      'Unit Testing',
    ],
  },
  {
    title: 'Frontend',
    items: ['TypeScript', 'Angular', 'JavaScript', 'jQuery', 'HTML5', 'CSS3', 'Bootstrap', 'DataTables'],
  },
  {
    title: 'Database',
    items: ['Microsoft SQL Server', 'Stored Procedures', 'Complex Joins', 'Query Optimization'],
  },
  {
    title: 'Deployment & DevOps',
    items: [
      'IIS',
      'Remote Server Administration',
      'Publish Profiles',
      'Release Verification',
      'MonsterASP.NET',
      'GitHub Actions CI/CD',
    ],
  },
  {
    title: 'Tools',
    items: ['Visual Studio 2022', 'VS Code', 'Git', 'GitHub', 'GitLab', 'JIRA', 'Postman', 'Swagger'],
  },
  {
    title: 'Exposure',
    items: ['Docker', 'RabbitMQ (publisher / subscriber)'],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Junior Software Developer',
    company: 'Centangle Interactive',
    place: 'Islamabad',
    period: 'Sept 2025 to present',
    projects: [
      {
        title: 'Multi-tenant SaaS platform (oil & gas)',
        points: [
          'Budget management, procurement and material lifecycle tracking: 8+ microservices, 200+ endpoints, 150+ tables on .NET 8.',
          'Restructured a module to Clean Architecture with the Repository pattern.',
          'Wrote unit tests for the service and repository layers and resolved defects across unfamiliar microservices.',
        ],
      },
      {
        title: 'Government facility-inventory system (US county)',
        points: [
          'Inventory and order management: shipments, rentals and returns, fulfilment.',
          'Reporting on stock levels, expired units, rentals and shipment history.',
          'Fixed critical backend and frontend defects.',
        ],
      },
      {
        title: 'National aviation regulatory audit platform',
        points: [
          'Delivered most feature updates: audits, findings and compliance reports.',
          'Diagnosed and fixed issues in the live environment with minimal disruption.',
        ],
      },
      {
        title: 'Across all projects',
        points: [
          'Production deployments to remote Windows / IIS servers.',
          'Dashboards and UI with ASP.NET Core MVC, JavaScript, jQuery, Bootstrap, AJAX and partial views.',
          'Postman and Swagger testing, GitLab merge requests, Agile ceremonies in JIRA with teams of 5+.',
        ],
      },
    ],
  },
  {
    role: '.NET Developer Intern',
    company: 'Top Edge Technologies',
    place: 'Multan',
    period: 'Apr to Jun 2025',
    projects: [
      {
        title: 'HR management system',
        points: [
          'Built break type, designation, department and timesheet modules with EF Database-First.',
          'Optimised stored procedures and wrote reusable Razor components with JavaScript / jQuery.',
        ],
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    title: 'MY HOTEL: Hotel Management & Room Booking',
    badge: 'Live demo · Final year project',
    summary:
      'A complete booking system: guests browse rooms and book by date, admins manage rooms, bookings, complaints and users. Deployed end to end, with the frontend and the API hosted separately.',
    highlights: [
      'Angular frontend with modular components, services, routing and auth guards.',
      'ASP.NET Core Web API on Clean Architecture with EF Core Code-First and PK / FK constraints.',
      'JWT authentication and role-based authorization (guest / admin).',
      'MediatR / CQRS, DTOs with AutoMapper, optimised SQL Server queries.',
      'Hangfire background jobs sending booking-confirmation emails.',
    ],
    stack: ['Angular', 'ASP.NET Core', 'Clean Architecture', 'EF Core', 'SQL Server', 'JWT', 'Hangfire'],
    links: [
      { label: 'Live demo', url: 'https://mubashir01611.github.io/HotelManagementSystem/' },
      { label: 'Source code', url: 'https://github.com/Mubashir01611/HotelManagementSystem' },
    ],
  },
  {
    title: 'This portfolio',
    badge: "You're looking at it",
    summary:
      'The site itself is a small full-stack product: an Angular 22 frontend and a .NET 8 API backed by SQL Server, deployed and automated the way a client project would be.',
    highlights: [
      'Contact form with client and server validation, saved to SQL Server through an EF Core migration.',
      'Rate-limited public endpoint, CORS allow-list and problem-details error responses.',
      'JWT-protected admin inbox for reading and managing messages.',
      'Unit tests on both sides; secrets kept out of git.',
    ],
    stack: ['Angular 22', '.NET 8', 'Clean Architecture', 'SQL Server', 'JWT', 'xUnit', 'Vitest'],
    links: [],
  },
];

export const SERVICES: ServiceItem[] = [
  {
    icon: '{ }',
    title: 'Web APIs & backends',
    description:
      'ASP.NET Core APIs designed with Clean Architecture, EF Core, validation, authentication and clear error handling, ready to be consumed by any frontend.',
  },
  {
    icon: '</>',
    title: 'Angular frontends',
    description:
      'Responsive Angular apps with typed services, routing, guards and forms that talk cleanly to your API.',
  },
  {
    icon: 'DB',
    title: 'SQL Server design & tuning',
    description:
      'Schema design, stored procedures, complex joins and query optimisation so reports and screens stay fast as data grows.',
  },
  {
    icon: '✓',
    title: 'Refactoring & unit testing',
    description:
      'Moving a tangled codebase to a layered structure and covering the service and repository layers with tests, so changes stop being scary.',
  },
  {
    icon: '↑',
    title: 'Deployment & CI/CD',
    description:
      'Publishing to IIS or managed hosting, handling configuration and secrets, and automating builds and releases with GitHub Actions.',
  },
  {
    icon: '!',
    title: 'Bug fixing & live issues',
    description:
      'Diagnosing production problems in unfamiliar code and fixing them with minimal disruption, across backend, frontend and database.',
  },
];

export const JOURNEY: JourneyStep[] = [
  {
    title: 'Browser',
    where: 'Your device',
    text: 'You open the site. The browser asks DNS for the domain and receives the address of the web host.',
  },
  {
    title: 'Static frontend',
    where: 'Vercel (CDN)',
    text: 'The Angular app is built into plain files and served over HTTPS from a CDN. Nothing runs on a server here.',
  },
  {
    title: 'API call',
    where: 'HTTPS + CORS',
    text: 'When you send the contact form, the browser calls the API. The API only accepts calls from this site’s own origin (a CORS allow-list).',
  },
  {
    title: 'ASP.NET Core API',
    where: 'MonsterASP.NET · IIS',
    text: 'Validation, rate limiting and business logic run in the layered .NET 8 application hosted on IIS.',
  },
  {
    title: 'SQL Server',
    where: 'Managed database',
    text: 'EF Core saves the message. The schema is created from versioned migrations, never edited by hand.',
  },
];

export const PRACTICES: string[] = [
  'GitHub Actions CI/CD',
  'Secrets in environment variables, never in git',
  'EF Core migrations',
  'CORS allow-list',
  'Rate limiting',
  'Health-check endpoint',
  'Problem-details errors',
  'Unit tests',
];
