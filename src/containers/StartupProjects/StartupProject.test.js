import React from "react";
import {mount} from "enzyme";
import StartupProject from "./StartupProject";
import {bigProjects} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("StartupProject", () => {
  const originalDisplay = bigProjects.display;
  const originalProjects = bigProjects.projects;
  let openSpy;
  let focusMock;

  beforeEach(() => {
    focusMock = jest.fn();
    openSpy = jest.spyOn(window, "open").mockReturnValue({focus: focusMock});
  });

  afterEach(() => {
    bigProjects.display = originalDisplay;
    bigProjects.projects = originalProjects;
    openSpy.mockRestore();
  });

  it("renders projects when display is true", () => {
    bigProjects.display = true;
    const wrapper = mount(withStyle(<StartupProject />, {isDark: false}));
    expect(wrapper.find("#projects").exists()).toBe(true);
    expect(wrapper.find(".skills-heading").text()).toBe(bigProjects.title);
    expect(wrapper.find(".project-card").length).toBe(
      bigProjects.projects.length
    );
  });

  it("applies dark mode project card classes", () => {
    bigProjects.display = true;
    const wrapper = mount(withStyle(<StartupProject />, {isDark: true}));
    expect(wrapper.find(".dark-mode.project-card").exists()).toBe(true);
    expect(wrapper.find(".dark-mode.project-subtitle").exists()).toBe(true);
  });

  it("opens footer links on click", () => {
    bigProjects.display = true;
    const wrapper = mount(withStyle(<StartupProject />, {isDark: false}));
    const firstTag = wrapper.find(".project-tag").first();
    firstTag.simulate("click");
    expect(openSpy).toHaveBeenCalled();
    expect(focusMock).toHaveBeenCalled();
  });

  it("does not open window when url is empty", () => {
    bigProjects.display = true;
    bigProjects.projects = [
      {
        projectName: "NoLink",
        projectDesc: "desc",
        image: null,
        footerLink: [{name: "Empty", url: ""}]
      }
    ];
    const wrapper = mount(withStyle(<StartupProject />, {isDark: false}));
    wrapper.find(".project-tag").first().simulate("click");
    expect(openSpy).not.toHaveBeenCalled();
    expect(wrapper.find(".project-image").exists()).toBe(false);
  });

  it("returns null when display is false", () => {
    bigProjects.display = false;
    const wrapper = mount(withStyle(<StartupProject />, {isDark: false}));
    expect(wrapper.find("#projects").exists()).toBe(false);
  });

  it("handles projects without footerLink", () => {
    bigProjects.display = true;
    bigProjects.projects = [
      {
        projectName: "Bare",
        projectDesc: "desc only",
        image: "img.png",
        footerLink: undefined
      }
    ];
    const wrapper = mount(withStyle(<StartupProject />, {isDark: false}));
    expect(wrapper.find(".project-card-footer").exists()).toBe(false);
    expect(wrapper.find(".project-image").exists()).toBe(true);
  });
});
