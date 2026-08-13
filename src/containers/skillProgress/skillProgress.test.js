import React from "react";
import {mount} from "enzyme";
import StackProgress from "./skillProgress";
import {techStack, illustration} from "../../portfolio";

describe("StackProgress", () => {
  const originalView = techStack.viewSkillBars;
  const originalCodersrank = techStack.displayCodersrank;
  const originalAnimated = illustration.animated;

  afterEach(() => {
    techStack.viewSkillBars = originalView;
    techStack.displayCodersrank = originalCodersrank;
    illustration.animated = originalAnimated;
  });

  it("renders proficiency bars when enabled", () => {
    techStack.viewSkillBars = true;
    illustration.animated = true;
    const wrapper = mount(<StackProgress />);
    expect(wrapper.find(".skills-heading").text()).toBe("Proficiency");
    expect(wrapper.find(".skill").length).toBe(techStack.experience.length);
    expect(wrapper.find(".meter span").first().prop("style").width).toBe(
      techStack.experience[0].progressPercentage
    );
  });

  it("renders static skill image when animation is off", () => {
    techStack.viewSkillBars = true;
    illustration.animated = false;
    const wrapper = mount(<StackProgress />);
    expect(wrapper.find('img[alt="Skills"]').exists()).toBe(true);
  });

  it("returns null when skill bars disabled", () => {
    techStack.viewSkillBars = false;
    const wrapper = mount(<StackProgress />);
    expect(wrapper.find(".skills-container").exists()).toBe(false);
  });
});
