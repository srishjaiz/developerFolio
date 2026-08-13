import React from "react";
import {mount} from "enzyme";
import Greeting from "./Greeting";
import {greeting, illustration} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Greeting", () => {
  const originalDisplay = greeting.displayGreeting;
  const originalResume = greeting.resumeLink;
  const originalAnimated = illustration.animated;

  afterEach(() => {
    greeting.displayGreeting = originalDisplay;
    greeting.resumeLink = originalResume;
    illustration.animated = originalAnimated;
  });

  it("renders greeting content when enabled", () => {
    greeting.displayGreeting = true;
    illustration.animated = true;
    const wrapper = mount(withStyle(<Greeting />, {isDark: false}));
    expect(wrapper.find("#greeting").exists()).toBe(true);
    expect(wrapper.find(".greeting-text").text()).toContain(greeting.title);
    expect(wrapper.find("Button").length).toBeGreaterThan(0);
  });

  it("applies dark mode classes", () => {
    greeting.displayGreeting = true;
    const wrapper = mount(withStyle(<Greeting />, {isDark: true}));
    expect(wrapper.find(".dark-mode.greeting-text").exists()).toBe(true);
    expect(wrapper.find(".dark-mode.greeting-text-p").exists()).toBe(true);
  });

  it("hides resume download when resumeLink is empty", () => {
    greeting.displayGreeting = true;
    greeting.resumeLink = "";
    const wrapper = mount(withStyle(<Greeting />, {isDark: false}));
    expect(wrapper.find("a.download-link-button").exists()).toBe(false);
  });

  it("shows resume download when resumeLink is set", () => {
    greeting.displayGreeting = true;
    greeting.resumeLink = "https://example.com/resume";
    const wrapper = mount(withStyle(<Greeting />, {isDark: false}));
    expect(wrapper.find("a.download-link-button").exists()).toBe(true);
  });

  it("renders static illustration when animation disabled", () => {
    greeting.displayGreeting = true;
    illustration.animated = false;
    const wrapper = mount(withStyle(<Greeting />, {isDark: false}));
    expect(wrapper.find('img[alt="man sitting on table"]').exists()).toBe(true);
  });

  it("returns null when displayGreeting is false", () => {
    greeting.displayGreeting = false;
    const wrapper = mount(withStyle(<Greeting />, {isDark: false}));
    expect(wrapper.find("#greeting").exists()).toBe(false);
  });
});
