import React from "react";
import {mount} from "enzyme";
import Talks from "./Talks";
import {talkSection} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Talks", () => {
  const originalDisplay = talkSection.display;

  afterEach(() => {
    talkSection.display = originalDisplay;
  });

  it("renders talk cards when display is true", () => {
    talkSection.display = true;
    const wrapper = mount(withStyle(<Talks />, {isDark: false}));
    expect(wrapper.find("#talks").exists()).toBe(true);
    expect(wrapper.find(".talk-header-title").text()).toBe(talkSection.title);
    expect(wrapper.find("TalkCard").length).toBe(talkSection.talks.length);
  });

  it("applies dark mode subtitle", () => {
    talkSection.display = true;
    const wrapper = mount(withStyle(<Talks />, {isDark: true}));
    expect(wrapper.find(".dark-mode.talk-header-subtitle").exists()).toBe(true);
  });

  it("returns null when display is false", () => {
    talkSection.display = false;
    const wrapper = mount(withStyle(<Talks />, {isDark: false}));
    expect(wrapper.find("#talks").exists()).toBe(false);
  });
});
