import React, {useContext, useEffect, useMemo, useState} from "react";
import StyleContext from "../../contexts/StyleContext";
import {
  greeting,
  skillsSection,
  educationInfo,
  workExperiences,
  openSource,
  bigProjects,
  achievementSection,
  blogSection,
  talkSection,
  podcastSection,
  twitterDetails,
  resumeSection
} from "../../portfolio";
import "./Sidebar.scss";

function buildNavItems() {
  const items = [];

  if (greeting.displayGreeting !== false) {
    items.push({id: "greeting", label: "Home"});
  }
  if (skillsSection.display) {
    items.push({id: "skills", label: "Skills"});
  }
  if (educationInfo.display) {
    items.push({id: "education", label: "Education"});
  }
  if (workExperiences.display) {
    items.push({id: "experience", label: "Experience"});
  }
  if (openSource.display) {
    items.push({id: "opensource", label: "Open Source"});
  }
  if (bigProjects.display) {
    items.push({id: "projects", label: "Projects"});
  }
  if (achievementSection.display) {
    items.push({id: "achievements", label: "Achievements"});
  }
  if (blogSection.display) {
    items.push({id: "blogs", label: "Blogs"});
  }
  if (talkSection.display) {
    items.push({id: "talks", label: "Talks"});
  }
  if (twitterDetails.display) {
    items.push({id: "twitter", label: "Twitter"});
  }
  if (podcastSection && podcastSection.display) {
    items.push({id: "podcast", label: "Podcast"});
  }
  if (resumeSection.display) {
    items.push({id: "resume", label: "Resume"});
  }
  items.push({id: "contact", label: "Contact"});

  return items;
}

export default function Sidebar() {
  const {isDark} = useContext(StyleContext);
  const navItems = useMemo(() => buildNavItems(), []);
  const [activeId, setActiveId] = useState(
    navItems.length ? navItems[0].id : ""
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const sectionIds = navItems.map(item => item.id);
    const elements = sectionIds
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const visibility = {};
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          visibility[entry.target.id] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });

        let bestId = activeId;
        let bestRatio = 0;
        sectionIds.forEach(id => {
          const ratio = visibility[id] || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestRatio > 0) {
          setActiveId(bestId);
        }
      },
      {
        root: null,
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]
      }
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navItems]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({behavior: "smooth", block: "start"});
      setActiveId(id);
    }
    setIsOpen(false);
  };

  if (!navItems.length) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-toggle${isDark ? " sidebar-toggle-dark" : ""}${
          isOpen ? " is-open" : ""
        }`}
        aria-label={isOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={isOpen}
        aria-controls="portfolio-sidebar"
        onClick={() => setIsOpen(open => !open)}
      >
        <span className="sidebar-toggle-bar" />
        <span className="sidebar-toggle-bar" />
        <span className="sidebar-toggle-bar" />
      </button>

      {isOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setIsOpen(false)}
        />
      )}

      <nav
        id="portfolio-sidebar"
        className={`portfolio-sidebar${isDark ? " dark" : ""}${
          isOpen ? " is-open" : ""
        }`}
        aria-label="Page sections"
      >
        <div className="sidebar-header">
          <span className="sidebar-title">Navigate</span>
          <button
            type="button"
            className="sidebar-close"
            aria-label="Close navigation"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
        </div>
        <ul className="sidebar-list">
          {navItems.map(item => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`sidebar-link${
                  activeId === item.id ? " is-active" : ""
                }`}
                onClick={event => handleNavClick(event, item.id)}
              >
                <span className="sidebar-dot" aria-hidden="true" />
                <span className="sidebar-label">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
