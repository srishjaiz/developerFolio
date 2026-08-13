import React from "react";
import {mount} from "enzyme";
import Twitter from "./twitter";
import {twitterDetails} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Twitter", () => {
  const originalDisplay = twitterDetails.display;
  const originalUser = twitterDetails.userName;
  let consoleErrorSpy;
  let attachNode;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    jest.useFakeTimers();
    attachNode = document.createElement("div");
    document.body.appendChild(attachNode);
  });

  afterEach(() => {
    twitterDetails.display = originalDisplay;
    twitterDetails.userName = originalUser;
    consoleErrorSpy.mockRestore();
    jest.useRealTimers();
    if (attachNode && attachNode.parentNode) {
      attachNode.parentNode.removeChild(attachNode);
    }
  });

  it("returns null when display is false", () => {
    twitterDetails.display = false;
    const wrapper = mount(withStyle(<Twitter />, {isDark: false}), {
      attachTo: attachNode
    });
    expect(wrapper.find("#twitter").exists()).toBe(false);
  });

  it("returns null and logs when username is missing", () => {
    twitterDetails.display = true;
    twitterDetails.userName = "";
    const wrapper = mount(withStyle(<Twitter />, {isDark: false}), {
      attachTo: attachNode
    });
    expect(wrapper.find("#twitter").exists()).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("renders twitter embed when configured", () => {
    twitterDetails.display = true;
    twitterDetails.userName = "twitter";
    const wrapper = mount(withStyle(<Twitter />, {isDark: false}), {
      attachTo: attachNode
    });
    expect(wrapper.find("#twitter").exists()).toBe(true);
    expect(wrapper.find('[data-testid="twitter-timeline"]').exists()).toBe(
      true
    );
  });

  it("uses dark theme when isDark", () => {
    twitterDetails.display = true;
    twitterDetails.userName = "twitter";
    const wrapper = mount(withStyle(<Twitter />, {isDark: true}), {
      attachTo: attachNode
    });
    expect(
      wrapper.find('[data-testid="twitter-timeline"]').prop("data-theme")
    ).toBe("dark");
  });

  it("shows privacy message when iframe does not load", () => {
    twitterDetails.display = true;
    twitterDetails.userName = "twitter";
    const wrapper = mount(withStyle(<Twitter />, {isDark: false}), {
      attachTo: attachNode
    });
    const twitterEl = document.getElementById("twitter");
    expect(twitterEl).toBeTruthy();
    twitterEl.innerHTML = "<div>placeholder</div>";
    jest.advanceTimersByTime(10000);
    expect(twitterEl.innerHTML).toContain("Can't load");
    wrapper.unmount();
  });

  it("does not replace content when iframe is present", () => {
    twitterDetails.display = true;
    twitterDetails.userName = "twitter";
    const wrapper = mount(withStyle(<Twitter />, {isDark: false}), {
      attachTo: attachNode
    });
    const twitterEl = document.getElementById("twitter");
    twitterEl.innerHTML = "<iframe src='about:blank'></iframe>";
    jest.advanceTimersByTime(10000);
    expect(twitterEl.innerHTML).toContain("iframe");
    wrapper.unmount();
  });
});
