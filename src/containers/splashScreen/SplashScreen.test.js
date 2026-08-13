import React from "react";
import {mount} from "enzyme";
import SplashScreen from "./SplashScreen";
import {greeting} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("SplashScreen", () => {
  it("renders splash with username", () => {
    const wrapper = mount(withStyle(<SplashScreen />, {isDark: false}));
    expect(wrapper.find(".splash-container").exists()).toBe(true);
    expect(wrapper.find(".splash-title").text()).toBe(greeting.username);
    expect(wrapper.find(".dark-mode").exists()).toBe(false);
  });

  it("applies dark mode class", () => {
    const wrapper = mount(withStyle(<SplashScreen />, {isDark: true}));
    expect(wrapper.find(".dark-mode.splash-container").exists()).toBe(true);
  });
});
