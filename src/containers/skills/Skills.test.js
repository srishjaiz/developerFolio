import React from "react";
import {mount} from "enzyme";
import Skills from "./Skills";
import {skillsSection, illustration} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Skills", () => {
  const originalDisplay = skillsSection.display;
  const originalAnimated = illustration.animated;

  afterEach(() => {
    skillsSection.display = originalDisplay;
    illustration.animated = originalAnimated;
  });

  it("renders skills content when display is true", () => {
    skillsSection.display = true;
    illustration.animated = true;
    const wrapper = mount(withStyle(<Skills />, {isDark: false}));
    expect(wrapper.find("#skills").exists()).toBe(true);
    expect(wrapper.find(".skills-heading").text()).toContain(
      skillsSection.title
    );
    expect(wrapper.find("SoftwareSkill").exists()).toBe(true);
    expect(wrapper.find(".skills-text").length).toBe(
      skillsSection.skills.length
    );
  });

  it("applies dark mode classes", () => {
    skillsSection.display = true;
    const wrapper = mount(withStyle(<Skills />, {isDark: true}));
    expect(wrapper.find(".dark-mode.main").exists()).toBe(true);
    expect(wrapper.find(".dark-mode.skills-heading").exists()).toBe(true);
  });

  it("renders static image when animation is disabled", () => {
    skillsSection.display = true;
    illustration.animated = false;
    const wrapper = mount(withStyle(<Skills />, {isDark: false}));
    expect(wrapper.find('img[alt="Man Working"]').exists()).toBe(true);
  });

  it("returns null when display is false", () => {
    skillsSection.display = false;
    const wrapper = mount(withStyle(<Skills />, {isDark: false}));
    expect(wrapper.find("#skills").exists()).toBe(false);
  });
});
