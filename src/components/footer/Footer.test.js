import React from "react";
import {mount} from "enzyme";
import Footer from "./Footer";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Footer", () => {
  it("renders light mode footer text", () => {
    const wrapper = mount(withStyle(<Footer />, {isDark: false}));
    expect(wrapper.find(".footer-text").length).toBeGreaterThan(0);
    expect(wrapper.find("a").prop("href")).toContain("developerFolio");
    expect(wrapper.find(".dark-mode").exists()).toBe(false);
  });

  it("renders dark mode footer text", () => {
    const wrapper = mount(withStyle(<Footer />, {isDark: true}));
    expect(wrapper.find(".dark-mode.footer-text").length).toBeGreaterThan(0);
  });
});
