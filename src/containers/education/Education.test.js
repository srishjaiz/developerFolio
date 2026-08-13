import React from "react";
import {mount} from "enzyme";
import Education from "./Education";
import {educationInfo} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Education", () => {
  const originalDisplay = educationInfo.display;

  afterEach(() => {
    educationInfo.display = originalDisplay;
  });

  it("renders education section when display is true", () => {
    educationInfo.display = true;
    const wrapper = mount(withStyle(<Education />, {isDark: false}));
    expect(wrapper.find(".education-heading").text()).toBe("Education");
    expect(wrapper.find(".education-section").exists()).toBe(true);
    expect(wrapper.find("EducationCard").length).toBe(
      educationInfo.schools.length
    );
  });

  it("returns null when display is false", () => {
    educationInfo.display = false;
    const wrapper = mount(withStyle(<Education />, {isDark: false}));
    expect(wrapper.find(".education-section").exists()).toBe(false);
  });
});
