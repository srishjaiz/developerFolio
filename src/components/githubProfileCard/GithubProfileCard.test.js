import React from "react";
import {shallow} from "enzyme";

const prof = {
  id: "1",
  name: "Saad Pasta",
  bio: "Developer",
  location: "Karachi",
  avatarUrl: "https://example.com/avatar.png"
};

describe("GithubProfileCard", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function loadCard(isHireable) {
    jest.doMock("../../portfolio", () => {
      const actual = jest.requireActual("../../portfolio");
      return {
        ...actual,
        isHireable
      };
    });
    // eslint-disable-next-line global-require
    return require("./GithubProfileCard").default;
  }

  it("renders profile details and hireable No when not hireable", () => {
    const GithubProfileCard = loadCard(false);
    const wrapper = shallow(<GithubProfileCard prof={{...prof}} />);
    expect(wrapper.find(".prof-title").text()).toBe("Reach Out to me!");
    expect(wrapper.find(".bio-text").text()).toContain("Developer");
    expect(wrapper.find(".opp-div .desc-prof").text()).toContain(
      "Open for opportunities: No"
    );
    expect(wrapper.find("img.profile-image").prop("src")).toBe(prof.avatarUrl);
    expect(wrapper.find(".location-div").exists()).toBe(true);
  });

  it("sets hireable Yes when isHireable is true", () => {
    const GithubProfileCard = loadCard(true);
    const wrapper = shallow(<GithubProfileCard prof={{...prof}} />);
    expect(wrapper.find(".opp-div .desc-prof").text()).toContain(
      "Open for opportunities: Yes"
    );
  });

  it("hides location when null", () => {
    const GithubProfileCard = loadCard(false);
    const wrapper = shallow(
      <GithubProfileCard prof={{...prof, location: null}} />
    );
    expect(wrapper.find(".location-div").exists()).toBe(false);
  });
});
