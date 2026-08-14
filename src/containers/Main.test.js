import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import Main from "./Main";
import {splashScreen, twitterDetails} from "../portfolio";

describe("Main", () => {
  const originalEnabled = splashScreen.enabled;
  const originalDuration = splashScreen.duration;
  const originalTwitterDisplay = twitterDetails.display;

  beforeEach(() => {
    window.localStorage.clear();
    global.fetch = jest.fn(() => Promise.resolve({ok: false}));
    // Avoid twitter embed timeout side-effects under fake timers
    twitterDetails.display = false;
    jest.useFakeTimers();
  });

  afterEach(() => {
    splashScreen.enabled = originalEnabled;
    splashScreen.duration = originalDuration;
    twitterDetails.display = originalTwitterDisplay;
    jest.clearAllTimers();
    jest.useRealTimers();
    window.localStorage.clear();
  });

  it("shows splash screen when enabled, then main content", async () => {
    splashScreen.enabled = true;
    splashScreen.duration = 2000;

    let wrapper;
    await act(async () => {
      wrapper = mount(<Main />);
    });

    expect(wrapper.find("SplashScreen").exists()).toBe(true);
    expect(wrapper.find("Header").exists()).toBe(false);

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    wrapper.update();

    expect(wrapper.find("SplashScreen").exists()).toBe(false);
    expect(wrapper.find("Header").exists()).toBe(true);
    expect(wrapper.find("Sidebar").exists()).toBe(true);
    expect(wrapper.find("Greeting").exists()).toBe(true);
    expect(wrapper.find("Footer").exists()).toBe(true);
    // Header stays full-width outside the padded content so it cannot sit under the rail
    expect(wrapper.find(".portfolio-page Header").exists()).toBe(false);
    expect(wrapper.find(".portfolio-page Sidebar").exists()).toBe(true);

    wrapper.unmount();
  });

  it("skips splash when disabled", async () => {
    splashScreen.enabled = false;

    let wrapper;
    await act(async () => {
      wrapper = mount(<Main />);
    });

    expect(wrapper.find("SplashScreen").exists()).toBe(false);
    expect(wrapper.find("Header").exists()).toBe(true);
    wrapper.unmount();
  });

  it("applies dark-mode class and toggles theme", async () => {
    splashScreen.enabled = false;
    window.localStorage.setItem("isDark", JSON.stringify(true));

    let wrapper;
    await act(async () => {
      wrapper = mount(<Main />);
    });

    expect(wrapper.find("div.dark-mode").exists()).toBe(true);

    await act(async () => {
      wrapper.find(".switch input[type='checkbox']").simulate("change");
    });
    wrapper.update();

    expect(JSON.parse(window.localStorage.getItem("isDark"))).toBe(false);
    wrapper.unmount();
  });

  it("clears splash timer on unmount", async () => {
    splashScreen.enabled = true;
    splashScreen.duration = 5000;

    let wrapper;
    await act(async () => {
      wrapper = mount(<Main />);
    });

    wrapper.unmount();
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
  });
});
