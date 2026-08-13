import React from "react";
import {mount} from "enzyme";
import Achievement from "./Achievement";
import {achievementSection} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Achievement", () => {
  const originalDisplay = achievementSection.display;

  afterEach(() => {
    achievementSection.display = originalDisplay;
  });

  it("renders achievements when display is true", () => {
    achievementSection.display = true;
    const wrapper = mount(withStyle(<Achievement />, {isDark: false}));
    expect(wrapper.find("#achievements").exists()).toBe(true);
    expect(wrapper.find("AchievementCard").length).toBe(
      achievementSection.achievementsCards.length
    );
  });

  it("applies dark mode heading classes", () => {
    achievementSection.display = true;
    const wrapper = mount(withStyle(<Achievement />, {isDark: true}));
    expect(
      wrapper.find(".dark-mode.heading.achievement-heading").exists()
    ).toBe(true);
    expect(wrapper.find(".dark-mode.subTitle.achievement-subtitle").exists()).toBe(
      true
    );
  });

  it("returns null when display is false", () => {
    achievementSection.display = false;
    const wrapper = mount(withStyle(<Achievement />, {isDark: false}));
    expect(wrapper.find("#achievements").exists()).toBe(false);
  });
});
