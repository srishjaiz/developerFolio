import React from "react";
import {shallow} from "enzyme";
import SoftwareSkill from "./SoftwareSkill";
import {skillsSection} from "../../portfolio";

describe("SoftwareSkill", () => {
  it("renders an icon list entry for each software skill", () => {
    const wrapper = shallow(<SoftwareSkill />);
    expect(wrapper.find(".software-skill-inline").length).toBe(
      skillsSection.softwareSkills.length
    );
    expect(wrapper.find("li").first().prop("name")).toBe(
      skillsSection.softwareSkills[0].skillName
    );
    expect(wrapper.find("i").first().prop("className")).toBe(
      skillsSection.softwareSkills[0].fontAwesomeClassname
    );
  });
});
