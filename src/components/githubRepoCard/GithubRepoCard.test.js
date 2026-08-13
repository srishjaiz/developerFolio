import React from "react";
import {shallow} from "enzyme";
import GithubRepoCard from "./GithubRepoCard";

const repo = {
  node: {
    id: "repo-1",
    name: "awesome-project",
    description: "Does awesome things",
    url: "https://github.com/user/awesome-project",
    forkCount: 3,
    diskUsage: 2048,
    stargazers: {totalCount: 10},
    primaryLanguage: {name: "JavaScript", color: "#f1e05a"}
  }
};

describe("GithubRepoCard", () => {
  let openSpy;
  let focusMock;
  let consoleSpy;

  beforeEach(() => {
    focusMock = jest.fn();
    openSpy = jest.spyOn(window, "open").mockReturnValue({focus: focusMock});
    consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    openSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it("renders repo metadata and language", () => {
    const wrapper = shallow(<GithubRepoCard repo={repo} isDark={false} />);
    expect(wrapper.find(".repo-name").text()).toBe("awesome-project");
    expect(wrapper.find(".repo-description").text()).toBe(
      "Does awesome things"
    );
    expect(wrapper.find(".repo-left-stat p").at(0).text()).toBe("JavaScript");
    expect(wrapper.find(".repo-right-stat p").text()).toBe("2 MB");
    expect(wrapper.find(".dark-card-mode").exists()).toBe(false);
  });

  it("applies dark card class", () => {
    const wrapper = shallow(<GithubRepoCard repo={repo} isDark={true} />);
    expect(wrapper.find(".dark-card-mode.repo-card-div").exists()).toBe(true);
  });

  it("omits language when primaryLanguage is null", () => {
    const noLang = {
      node: {...repo.node, primaryLanguage: null}
    };
    const wrapper = shallow(<GithubRepoCard repo={noLang} isDark={false} />);
    expect(wrapper.find(".language-color").exists()).toBe(false);
  });

  it("opens repo url on click", () => {
    const wrapper = shallow(<GithubRepoCard repo={repo} isDark={false} />);
    wrapper.find(".repo-card-div").simulate("click");
    expect(openSpy).toHaveBeenCalledWith(repo.node.url, "_blank");
    expect(focusMock).toHaveBeenCalled();
  });

  it("logs when repo url is missing", () => {
    const noUrl = {node: {...repo.node, url: ""}};
    const wrapper = shallow(<GithubRepoCard repo={noUrl} isDark={false} />);
    wrapper.find(".repo-card-div").simulate("click");
    expect(consoleSpy).toHaveBeenCalledWith(
      "URL in awesome-project is undefined"
    );
  });
});
