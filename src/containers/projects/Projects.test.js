import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import Projects from "./Projects";
import {openSource} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

const reposResponse = {
  data: {
    user: {
      pinnedItems: {
        edges: [
          {
            node: {
              id: "r1",
              name: "repo-one",
              description: "desc",
              url: "https://github.com/u/repo-one",
              forkCount: 1,
              diskUsage: 512,
              stargazers: {totalCount: 5},
              primaryLanguage: {name: "JS", color: "#f1e05a"}
            }
          }
        ]
      }
    }
  }
};

describe("Projects", () => {
  const originalDisplay = openSource.display;
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn();
  });

  afterEach(() => {
    openSource.display = originalDisplay;
    consoleErrorSpy.mockRestore();
    jest.resetAllMocks();
  });

  async function flush() {
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
  }

  it("renders repo cards after successful fetch", async () => {
    openSource.display = true;
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => reposResponse
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Projects />, {isDark: false}));
    });
    await flush();
    wrapper.update();
    await flush();
    wrapper.update();

    expect(global.fetch).toHaveBeenCalledWith("/profile.json");
    expect(wrapper.find("#opensource").exists()).toBe(true);
    expect(wrapper.find(".project-title").text()).toBe("Open Source Projects");
    expect(wrapper.find("GithubRepoCard").length).toBe(1);
  });

  it("returns failed loading view when fetch fails", async () => {
    openSource.display = true;
    global.fetch.mockRejectedValue(new Error("boom"));

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Projects />, {isDark: true}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("#opensource").exists()).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("returns failed loading when openSource.display is false", async () => {
    openSource.display = false;
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => reposResponse
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Projects />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("#opensource").exists()).toBe(false);
  });

  it("throws when response is not ok", async () => {
    openSource.display = true;
    global.fetch.mockResolvedValue({
      ok: false,
      status: 500
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Projects />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("#opensource").exists()).toBe(false);
  });
});
