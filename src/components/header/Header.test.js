import React from "react";
import {mount} from "enzyme";
import Header from "./Header";
import {withStyle} from "../../test-utils/StyleProviderWrapper";
import {
  greeting,
  workExperiences,
  skillsSection,
  openSource,
  blogSection,
  talkSection,
  achievementSection,
  resumeSection
} from "../../portfolio";

describe("Header", () => {
  const snapshot = {
    workExperiences: workExperiences.display,
    skillsSection: skillsSection.display,
    openSource: openSource.display,
    blogSection: blogSection.display,
    talkSection: talkSection.display,
    achievementSection: achievementSection.display,
    resumeSection: resumeSection.display
  };

  afterEach(() => {
    workExperiences.display = snapshot.workExperiences;
    skillsSection.display = snapshot.skillsSection;
    openSource.display = snapshot.openSource;
    blogSection.display = snapshot.blogSection;
    talkSection.display = snapshot.talkSection;
    achievementSection.display = snapshot.achievementSection;
    resumeSection.display = snapshot.resumeSection;
  });

  it("renders logo with username and contact link", () => {
    const wrapper = mount(withStyle(<Header />, {isDark: false}));
    expect(wrapper.find(".logo-name").text()).toBe(greeting.username);
    expect(wrapper.find('a[href="#contact"]').exists()).toBe(true);
    expect(wrapper.find("header.header").exists()).toBe(true);
  });

  it("applies dark menu classes", () => {
    const wrapper = mount(withStyle(<Header />, {isDark: true}));
    expect(wrapper.find("header.dark-menu.header").exists()).toBe(true);
    expect(wrapper.find("ul.dark-menu.menu").exists()).toBe(true);
  });

  it("shows nav links when sections are enabled", () => {
    workExperiences.display = true;
    skillsSection.display = true;
    openSource.display = true;
    blogSection.display = true;
    talkSection.display = true;
    achievementSection.display = true;
    resumeSection.display = true;
    const wrapper = mount(withStyle(<Header />, {isDark: false}));
    expect(wrapper.find('a[href="#skills"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#experience"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#opensource"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#achievements"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#blogs"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#talks"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#resume"]').exists()).toBe(true);
  });

  it("hides nav links when sections are disabled", () => {
    workExperiences.display = false;
    skillsSection.display = false;
    openSource.display = false;
    blogSection.display = false;
    talkSection.display = false;
    achievementSection.display = false;
    resumeSection.display = false;
    const wrapper = mount(withStyle(<Header />, {isDark: false}));
    expect(wrapper.find('a[href="#skills"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#experience"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#opensource"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#achievements"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#blogs"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#talks"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#resume"]').exists()).toBe(false);
    expect(wrapper.find('a[href="#contact"]').exists()).toBe(true);
  });
});
