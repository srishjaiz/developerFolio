import React from "react";
import {mount} from "enzyme";
import Podcast from "./Podcast";
import {podcastSection} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Podcast", () => {
  const originalDisplay = podcastSection.display;
  const originalPodcast = [...podcastSection.podcast];
  let consoleErrorSpy;
  let consoleLogSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    podcastSection.display = originalDisplay;
    podcastSection.podcast = originalPodcast;
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  it("renders podcast iframes when display is true", () => {
    podcastSection.display = true;
    const wrapper = mount(withStyle(<Podcast />, {isDark: false}));
    expect(wrapper.find(".podcast-header-title").exists()).toBe(true);
    expect(wrapper.find("iframe.podcast").length).toBe(
      podcastSection.podcast.length
    );
    expect(wrapper.find("iframe.podcast").first().prop("src")).toBe(
      podcastSection.podcast[0]
    );
  });

  it("applies dark mode subtitle", () => {
    podcastSection.display = true;
    const wrapper = mount(withStyle(<Podcast />, {isDark: true}));
    expect(wrapper.find(".dark-mode.podcast-header-subtitle").exists()).toBe(
      true
    );
  });

  it("returns null when display is false", () => {
    podcastSection.display = false;
    const wrapper = mount(withStyle(<Podcast />, {isDark: false}));
    expect(wrapper.find(".podcast-header").exists()).toBe(false);
  });

  it("logs when a podcast link is missing", () => {
    podcastSection.display = true;
    podcastSection.podcast = [""];
    mount(withStyle(<Podcast />, {isDark: false}));
    expect(consoleLogSpy).toHaveBeenCalled();
  });

});
