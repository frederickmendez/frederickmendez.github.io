import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Code2,
  Database,
  ExternalLink,
  GitFork,
  Github,
  Linkedin,
  LockKeyhole,
  MapPin,
  MonitorDot,
  Network,
  ServerCog,
  ShieldCheck,
  Star,
  TerminalSquare,
  Workflow,
} from "lucide-react";

type GitHubProfile = {
  public_repos: number;
  followers: number;
  created_at: string;
  avatar_url: string;
};

type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  language: string | null;
};

const profileFallback = {
  publicRepos: 5,
  followers: 0,
  yearsActive: 5,
  avatar:
    "https://avatars.githubusercontent.com/u/93572775?v=4",
};

const projectMedia = {
  nexus:
    "https://raw.githubusercontent.com/frederickmendez/it-incident-intelligence/main/docs/assets/overview_command_center.png",
  finvis:
    "https://raw.githubusercontent.com/frederickmendez/FinVin-personal-finances/main/docs/assets/overview.png.png",
  tally:
    "https://raw.githubusercontent.com/frederickmendez/payment-receipt-generator/main/screenshots/demo.webp",
};

const excludedRepoNames = new Set(["frederickmendez", "frederickmendez.github.io"]);

const fallbackRepos: GitHubRepo[] = [
  {
    name: "it-incident-intelligence",
    description:
      "Nexus IT Operations & Security Suite: a modular command center for IT operations and SOC-style workflows.",
    html_url: "https://github.com/frederickmendez/it-incident-intelligence",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-05-07T21:28:24Z",
    language: "TypeScript",
  },
  {
    name: "FinVin-personal-finances",
    description: "Personal finance dashboard with account visibility, trend analysis, and AI-style insights.",
    html_url: "https://github.com/frederickmendez/FinVin-personal-finances",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-05-05T16:22:03Z",
    language: "TypeScript",
  },
  {
    name: "payment-receipt-generator",
    description: "Receipt Studio: a web UI for a Python receipt generator with live preview and print workflows.",
    html_url: "https://github.com/frederickmendez/payment-receipt-generator",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2026-05-03T06:29:30Z",
    language: "CSS",
  },
  {
    name: "Minting-Websiite",
    description: "Public repository in Frederick's GitHub portfolio archive.",
    html_url: "https://github.com/frederickmendez/Minting-Websiite",
    stargazers_count: 0,
    forks_count: 0,
    updated_at: "2025-10-08T23:29:32Z",
    language: null,
  },
];

const projects = [
  {
    name: "Nexus IT Operations & Security Suite",
    repo: "it-incident-intelligence",
    url: "https://github.com/frederickmendez/it-incident-intelligence",
    media: projectMedia.nexus,
    signal: "Flagship system",
    summary:
      "A modular command center for IT operations and SOC-style workflows: cloud waste, endpoint risk, urgent tickets, security alerts, and executive reporting.",
    stack: ["TypeScript", "Next.js", "React", "Tailwind", "Python"],
    value: "Shows how fragmented operational signals can become one executive-ready picture.",
  },
  {
    name: "FinVis Finance Companion",
    repo: "FinVin-personal-finances",
    url: "https://github.com/frederickmendez/FinVin-personal-finances",
    media: projectMedia.finvis,
    signal: "Product dashboard",
    summary:
      "A finance cockpit focused on account visibility, trend analysis, debt planning, and readable AI-style insight cards.",
    stack: ["TypeScript", "React", "Vite", "Prisma", "SQLite"],
    value: "Demonstrates product thinking, data presentation, and calm dashboard architecture.",
  },
  {
    name: "Tally Receipt Studio",
    repo: "payment-receipt-generator",
    url: "https://github.com/frederickmendez/payment-receipt-generator",
    media: projectMedia.tally,
    signal: "Utility transformation",
    summary:
      "A terminal receipt script rebuilt into a usable browser tool with live preview, print output, receipt history, and business-friendly workflows.",
    stack: ["Python", "Flask", "JavaScript", "HTML", "CSS"],
    value: "Turns a simple backend idea into a tool a non-technical user can operate.",
  },
];

const skillGroups = [
  {
    title: "Operations & Infrastructure",
    icon: ServerCog,
    skills: ["Jamf Pro", "Okta", "Jira Service Management", "Snipe-IT", "macOS Administration", "IT Operations"],
  },
  {
    title: "Automation & Backend",
    icon: Workflow,
    skills: ["Python", "REST APIs", "SQL", "N8N", "Bash", "Docker"],
  },
  {
    title: "Frontend & UI",
    icon: MonitorDot,
    skills: ["TypeScript", "React", "Next.js", "Vite", "Tailwind CSS", "HTML/CSS"],
  },
  {
    title: "Security & Monitoring",
    icon: ShieldCheck,
    skills: ["MDM", "Compliance Monitoring", "Risk Scoring", "Incident Analysis", "SOC Dashboards", "Infrastructure Monitoring"],
  },
];

const focusItems = [
  "Building portfolio-grade IT operations and SOC dashboard systems",
  "Strengthening automation workflows around APIs, reporting, and operational data",
  "Connecting enterprise IT tooling concepts with clean frontend architecture",
  "Turning AI-assisted development into maintainable, reviewable software delivery",
];

function yearsSince(date: string) {
  const created = new Date(date);
  if (Number.isNaN(created.getTime())) return profileFallback.yearsActive;
  const diff = Date.now() - created.getTime();
  return Math.max(1, Math.ceil(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

function formatUpdatedDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently updated";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function App() {
  const [profile, setProfile] = useState(profileFallback);
  const [totalStars, setTotalStars] = useState(0);
  const [status, setStatus] = useState("Checking public GitHub signals");
  const [repoFeed, setRepoFeed] = useState<GitHubRepo[]>(fallbackRepos);
  const [repoFeedStatus, setRepoFeedStatus] = useState("Live public GitHub repositories");

  useEffect(() => {
    let cancelled = false;

    async function loadGitHubSignals() {
      try {
        const [profileResponse, reposResponse] = await Promise.all([
          fetch("https://api.github.com/users/frederickmendez"),
          fetch("https://api.github.com/users/frederickmendez/repos?per_page=100&sort=updated"),
        ]);

        if (!profileResponse.ok || !reposResponse.ok) {
          throw new Error("GitHub API unavailable");
        }

        const profileData = (await profileResponse.json()) as GitHubProfile;
        const repoData = (await reposResponse.json()) as GitHubRepo[];

        if (!cancelled) {
          setProfile({
            publicRepos: profileData.public_repos,
            followers: profileData.followers,
            yearsActive: yearsSince(profileData.created_at),
            avatar: profileData.avatar_url,
          });
          const visibleRepos = repoData.filter((repo) => !excludedRepoNames.has(repo.name));
          setTotalStars(repoData.reduce((sum, repo) => sum + repo.stargazers_count, 0));
          setRepoFeed(visibleRepos.length > 0 ? visibleRepos : fallbackRepos);
          setStatus("Synced from public GitHub data");
          setRepoFeedStatus("Auto-updated from public GitHub API");
        }
      } catch {
        if (!cancelled) {
          setStatus("Using curated fallback signals");
          setRepoFeedStatus("Using curated fallback repositories");
        }
      }
    }

    loadGitHubSignals();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(
    () => [
      { label: "Public repos", value: profile.publicRepos.toString(), accent: "green" },
      { label: "Total stars", value: totalStars.toString(), accent: "white" },
      { label: "Followers", value: profile.followers.toString(), accent: "white" },
      { label: "Years active", value: profile.yearsActive.toString(), accent: "amber" },
    ],
    [profile, totalStars],
  );

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <main id="main-content" className="portfolio-shell">
      <div className="background-grid" aria-hidden="true" />
      <nav className="top-nav" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Frederick Mendez portfolio home">
          <Code2 size={18} />
          <span>FrederickOps</span>
        </a>
        <div className="nav-links">
          <a href="#projects">Projects</a>
          <a href="#stack">Stack</a>
          <a href="#contact">Contact</a>
        </div>
        <a
          className="github-button"
          href="https://github.com/frederickmendez"
          target="_blank"
          rel="noreferrer"
          aria-label="Open Frederick Mendez on GitHub"
        >
          <Github size={17} />
          <span>GitHub</span>
        </a>
      </nav>

      <section id="top" className="profile-layout" aria-label="Portfolio overview">
        <aside className="identity-panel">
          <div className="avatar-ring">
            <span className="avatar-fallback" aria-hidden="true">FM</span>
            <img
              src={profile.avatar}
              alt="Frederick Mendez GitHub avatar"
              width="320"
              height="320"
              decoding="async"
              fetchPriority="high"
            />
          </div>
          <div>
            <h1>Frederick Mendez</h1>
            <p className="handle">@frederickmendez</p>
          </div>
          <p className="identity-copy">
            Technical Operations & Automation Specialist building operational intelligence systems,
            automation tooling, and enterprise-grade IT dashboards.
          </p>
          <div className="identity-actions">
            <a href="https://github.com/frederickmendez" target="_blank" rel="noreferrer" aria-label="Follow Frederick Mendez on GitHub">
              <Github size={17} />
              Follow
            </a>
            <a href="https://www.linkedin.com/in/frederickmendez" target="_blank" rel="noreferrer" aria-label="Open Frederick Mendez LinkedIn profile">
              <Linkedin size={17} />
              LinkedIn
            </a>
          </div>
          <div className="profile-meta">
            <span>
              <MapPin size={16} />
              Berlin, Germany
            </span>
            <span>
              <BriefcaseBusiness size={16} />
              MSc IT Management
            </span>
            <span>
              <CalendarDays size={16} />
              Public GitHub since 2021
            </span>
          </div>
          <div className="personality">
            <span>Analytical</span>
            <span>Strategic</span>
            <span>Operational</span>
          </div>
        </aside>

        <div className="command-column">
          <section className="hero-panel">
            <div className="hero-copy">
              <p className="eyebrow">
                <Activity size={15} />
                Enterprise Mission Control Portfolio
              </p>
              <h2>Operational systems for automation, security, and infrastructure intelligence.</h2>
              <p>
                I work at the intersection of IT operations, automation, security monitoring,
                enterprise tooling, and AI-assisted systems.
              </p>
              <div className="hero-actions">
                <a className="primary-action" href="#projects">
                  View systems
                  <ArrowUpRight size={18} />
                </a>
                <a className="secondary-action" href="https://github.com/frederickmendez/frederickmendez" target="_blank" rel="noreferrer">
                  Profile README
                  <ExternalLink size={17} />
                </a>
              </div>
            </div>
            <div className="signal-board" aria-label="Portfolio system signals">
              <div className="signal-topline">
                <span>{status}</span>
                <BadgeCheck size={16} />
              </div>
              <div className="signal-meter">
                <span style={{ width: "82%" }} />
              </div>
              <div className="signal-grid">
                <div>
                  <Network size={20} />
                  <b>Ops</b>
                  <span>Unified context</span>
                </div>
                <div>
                  <LockKeyhole size={20} />
                  <b>Risk</b>
                  <span>Clear severity</span>
                </div>
                <div>
                  <Database size={20} />
                  <b>Data</b>
                  <span>Typed signals</span>
                </div>
                <div>
                  <TerminalSquare size={20} />
                  <b>Flow</b>
                  <span>Automation first</span>
                </div>
              </div>
            </div>
          </section>

          <section className="stats-strip" aria-label="GitHub profile stats">
            {stats.map((stat) => (
              <div className={`stat-card ${stat.accent}`} key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </section>

          <section className="section-band" id="projects">
            <div className="section-heading">
              <span>Featured systems</span>
              <h2>Curated public work with operational value.</h2>
            </div>
            <div className="project-grid">
              {projects.map((project) => (
                <article className="project-card" key={project.name}>
                  <a className="project-media" href={project.url} target="_blank" rel="noreferrer" aria-label={`${project.name} repository`}>
                    <img
                      src={project.media}
                      alt={`${project.name} preview`}
                      loading="lazy"
                      decoding="async"
                      width="1200"
                      height="760"
                    />
                    <span>{project.signal}</span>
                  </a>
                  <div className="project-body">
                    <div>
                      <p className="repo-name">{project.repo}</p>
                      <h3>{project.name}</h3>
                      <p>{project.summary}</p>
                    </div>
                    <p className="project-value">{project.value}</p>
                    <div className="stack-row">
                      {project.stack.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                    <a className="project-link" href={project.url} target="_blank" rel="noreferrer" aria-label={`Review ${project.name} repository`}>
                      Review repository
                      <ArrowUpRight size={16} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section-band two-column" id="stack">
            <div className="section-heading">
              <span>Technical stack</span>
              <h2>Grouped around real operations work.</h2>
            </div>
            <div className="skills-grid">
              {skillGroups.map((group) => {
                const Icon = group.icon;
                return (
                  <article className="skill-card" key={group.title}>
                    <div className="skill-title">
                      <Icon size={19} />
                      <h3>{group.title}</h3>
                    </div>
                    <div className="skill-list">
                      {group.skills.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="section-band repo-feed-section" aria-label="Public repository feed">
            <div className="section-heading split-heading">
              <div>
                <span>Public repository feed</span>
                <h2>Auto-updating from GitHub when new public work appears.</h2>
              </div>
              <p className="feed-status">{repoFeedStatus}</p>
            </div>
            <div className="repo-feed-grid">
              {repoFeed.map((repo) => (
                <article className="repo-feed-card" key={repo.name}>
                  <div className="repo-feed-topline">
                    <p className="repo-name">{repo.language ?? "Repository"}</p>
                    <a href={repo.html_url} target="_blank" rel="noreferrer" aria-label={`Open ${repo.name} repository`}>
                      <ExternalLink size={16} />
                    </a>
                  </div>
                  <h3>{repo.name}</h3>
                  <p className="repo-description">
                    {repo.description || "Public repository from Frederick's technical portfolio."}
                  </p>
                  <div className="repo-feed-meta">
                    <span>
                      <Star size={15} />
                      {repo.stargazers_count}
                    </span>
                    <span>
                      <GitFork size={15} />
                      {repo.forks_count}
                    </span>
                    <span>{formatUpdatedDate(repo.updated_at)}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section-band philosophy-section">
            <div className="section-heading">
              <span>Architecture philosophy</span>
              <h2>Built to be explainable, reliable, and useful.</h2>
            </div>
            <blockquote>
              I focus on modular architecture, operational reliability, automation-first workflows,
              and systems that solve real operational problems.
            </blockquote>
            <div className="focus-grid">
              {focusItems.map((item, index) => (
                <div className="focus-item" key={item}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="contact-band" id="contact">
            <div>
              <p className="eyebrow">
                <ShieldCheck size={15} />
                Open for operational systems work
              </p>
              <h2>Technical operations, automation, and dashboard systems.</h2>
              <p>
                The profile is intentionally curated: fewer projects, stronger story, and clearer
                signals for recruiters and technical reviewers.
              </p>
            </div>
            <div className="contact-actions">
              <a href="https://www.linkedin.com/in/frederickmendez" target="_blank" rel="noreferrer" aria-label="Connect with Frederick Mendez on LinkedIn">
                <Linkedin size={18} />
                Connect on LinkedIn
              </a>
              <a href="https://github.com/frederickmendez" target="_blank" rel="noreferrer" aria-label="View Frederick Mendez on GitHub">
                <Github size={18} />
                View GitHub
              </a>
            </div>
          </section>
        </div>
      </section>
    </main>
    </>
  );
}

export default App;
