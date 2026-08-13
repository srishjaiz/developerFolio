import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import Profile from "./Profile";
import {openSource} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

const profileResponse = {
  data: {
    user: {
      id: "u1",
      name: "Test User",
      bio: "Hello",
      location: "Earth",
      avatarUrl: "https://example.com/a.png"
    }
  }
};

describe("Profile", () => {
  const originalShow = openSource.showGithubProfile;
  const originalDisplay = openSource.display;
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn();
  });

  afterEach(() => {
    openSource.showGithubProfile = originalShow;
    openSource.display = originalDisplay;
    consoleErrorSpy.mockRestore();
    jest.resetAllMocks();
  });

  async function flush() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it("renders GithubProfileCard when profile fetch succeeds", async () => {
    openSource.showGithubProfile = "true";
    openSource.display = true;
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => profileResponse
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Profile />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(global.fetch).toHaveBeenCalledWith("/profile.json");
    expect(wrapper.find("GithubProfileCard").exists()).toBe(true);
  });

  it("falls back to Contact when fetch fails", async () => {
    openSource.showGithubProfile = "true";
    openSource.display = true;
    global.fetch.mockRejectedValue(new Error("network"));

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Profile />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("Contact").exists()).toBe(true);
    expect(openSource.showGithubProfile).toBe("false");
  });

  it("falls back to Contact when showGithubProfile is false", async () => {
    openSource.showGithubProfile = "false";
    openSource.display = true;

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Profile />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(global.fetch).not.toHaveBeenCalled();
    expect(wrapper.find("Contact").exists()).toBe(true);
  });

  it("falls back to Contact when openSource.display is false", async () => {
    openSource.showGithubProfile = "true";
    openSource.display = false;
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => profileResponse
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Profile />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("Contact").exists()).toBe(true);
  });
});
