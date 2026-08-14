import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import Sidebar from "./Sidebar";
import {withStyle} from "../../test-utils/StyleProviderWrapper";
import {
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

describe("Sidebar", () => {
  const originals = {
    skills: skillsSection.display,
    education: educationInfo.display,
    experience: workExperiences.display,
    openSource: openSource.display,
    projects: bigProjects.display,
    achievements: achievementSection.display,
    blogs: blogSection.display,
    talks: talkSection.display,
    podcast: podcastSection.display,
    twitter: twitterDetails.display,
    resume: resumeSection.display
  };

  let observe;
  let disconnect;
  let scrollIntoView;

  beforeEach(() => {
    observe = jest.fn();
    disconnect = jest.fn();
    global.IntersectionObserver = jest.fn(() => ({
      observe,
      disconnect,
      unobserve: jest.fn()
    }));
    scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    // Ensure target sections exist for click navigation
    ["greeting", "skills", "contact"].forEach(id => {
      if (!document.getElementById(id)) {
        const el = document.createElement("div");
        el.id = id;
        document.body.appendChild(el);
      }
    });
  });

  afterEach(() => {
    skillsSection.display = originals.skills;
    educationInfo.display = originals.education;
    workExperiences.display = originals.experience;
    openSource.display = originals.openSource;
    bigProjects.display = originals.projects;
    achievementSection.display = originals.achievements;
    blogSection.display = originals.blogs;
    talkSection.display = originals.talks;
    podcastSection.display = originals.podcast;
    twitterDetails.display = originals.twitter;
    resumeSection.display = originals.resume;
    jest.restoreAllMocks();
  });

  it("renders navigation links for enabled sections", () => {
    skillsSection.display = true;
    educationInfo.display = true;
    workExperiences.display = true;

    const wrapper = mount(withStyle(<Sidebar />, {isDark: false}));
    expect(wrapper.find("nav#portfolio-sidebar").exists()).toBe(true);
    expect(wrapper.find(".sidebar-link").length).toBeGreaterThan(3);
    expect(
      wrapper.find('a[href="#skills"]').exists() ||
        wrapper
          .find(".sidebar-link")
          .someWhere(n => n.text().includes("Skills"))
    ).toBe(true);
    expect(wrapper.find('a[href="#contact"]').exists()).toBe(true);
    expect(wrapper.find(".sidebar-title").text()).toBe("Navigate");
  });

  it("applies dark mode class", () => {
    const wrapper = mount(withStyle(<Sidebar />, {isDark: true}));
    expect(wrapper.find("nav.portfolio-sidebar.dark").exists()).toBe(true);
    expect(wrapper.find("button.sidebar-toggle-dark").exists()).toBe(true);
  });

  it("opens and closes the mobile drawer", () => {
    const wrapper = mount(withStyle(<Sidebar />, {isDark: false}));
    expect(wrapper.find("nav.portfolio-sidebar.is-open").exists()).toBe(false);

    wrapper.find("button.sidebar-toggle").simulate("click");
    wrapper.update();
    expect(wrapper.find("nav.portfolio-sidebar.is-open").exists()).toBe(true);
    expect(wrapper.find("button.sidebar-backdrop").exists()).toBe(true);

    wrapper.find("button.sidebar-close").simulate("click");
    wrapper.update();
    expect(wrapper.find("nav.portfolio-sidebar.is-open").exists()).toBe(false);
  });

  it("smooth-scrolls to a section on link click and closes drawer", () => {
    const wrapper = mount(withStyle(<Sidebar />, {isDark: false}));
    wrapper.find("button.sidebar-toggle").simulate("click");
    wrapper.update();

    const skillsLink = wrapper
      .find("a.sidebar-link")
      .filterWhere(n => n.prop("href") === "#skills");
    expect(skillsLink.exists()).toBe(true);

    skillsLink.simulate("click", {preventDefault: jest.fn()});
    wrapper.update();

    expect(scrollIntoView).toHaveBeenCalled();
    expect(wrapper.find("nav.portfolio-sidebar.is-open").exists()).toBe(false);
  });

  it("closes drawer on Escape key", () => {
    const wrapper = mount(withStyle(<Sidebar />, {isDark: false}));
    wrapper.find("button.sidebar-toggle").simulate("click");
    wrapper.update();
    expect(wrapper.find("nav.is-open").exists()).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape"}));
    });
    wrapper.update();
    expect(wrapper.find("nav.is-open").exists()).toBe(false);
  });

  it("observes section elements for scroll spy", () => {
    mount(withStyle(<Sidebar />, {isDark: false}));
    expect(global.IntersectionObserver).toHaveBeenCalled();
    expect(observe).toHaveBeenCalled();
  });
});
