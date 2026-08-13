import React from "react";
import {mount} from "enzyme";
import WorkExperience from "./WorkExperience";
import {workExperiences} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("WorkExperience", () => {
  const originalDisplay = workExperiences.display;

  afterEach(() => {
    workExperiences.display = originalDisplay;
  });

  it("renders experience cards when display is true", () => {
    workExperiences.display = true;
    const wrapper = mount(withStyle(<WorkExperience />, {isDark: false}));
    expect(wrapper.find(".experience-heading").text()).toBe("Experiences");
    expect(wrapper.find("ExperienceCard").length).toBe(
      workExperiences.experience.length
    );
  });

  it("returns null when display is false", () => {
    workExperiences.display = false;
    const wrapper = mount(withStyle(<WorkExperience />, {isDark: true}));
    expect(wrapper.find("#experience").exists()).toBe(false);
  });
});
