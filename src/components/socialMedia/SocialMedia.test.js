import React from "react";
import {shallow} from "enzyme";
import SocialMedia from "./SocialMedia";
import {socialMediaLinks} from "../../portfolio";

describe("SocialMedia", () => {
  const originalDisplay = socialMediaLinks.display;
  const originalKeys = {...socialMediaLinks};

  afterEach(() => {
    Object.keys(originalKeys).forEach(key => {
      socialMediaLinks[key] = originalKeys[key];
    });
    socialMediaLinks.display = originalDisplay;
  });

  it("renders nothing when display is false", () => {
    socialMediaLinks.display = false;
    const wrapper = shallow(<SocialMedia />);
    expect(wrapper.type()).toBeNull();
  });

  it("renders configured social links when display is true", () => {
    socialMediaLinks.display = true;
    const wrapper = shallow(<SocialMedia />);
    expect(wrapper.find(".social-media-div").exists()).toBe(true);
    if (socialMediaLinks.github) {
      expect(wrapper.find("a.github").prop("href")).toBe(
        socialMediaLinks.github
      );
    }
    if (socialMediaLinks.gmail) {
      expect(wrapper.find("a.google").prop("href")).toBe(
        `mailto:${socialMediaLinks.gmail}`
      );
    }
  });

  it("renders optional platforms when present", () => {
    socialMediaLinks.display = true;
    socialMediaLinks.instagram = "https://instagram.com/test";
    socialMediaLinks.twitter = "https://twitter.com/test";
    socialMediaLinks.kaggle = "https://kaggle.com/test";
    const wrapper = shallow(<SocialMedia />);
    expect(wrapper.find("a.instagram").prop("href")).toBe(
      "https://instagram.com/test"
    );
    expect(wrapper.find("a.twitter").prop("href")).toBe(
      "https://twitter.com/test"
    );
    expect(wrapper.find("a.kaggle").prop("href")).toBe(
      "https://kaggle.com/test"
    );
  });

  it("hides individual platforms when links are empty", () => {
    socialMediaLinks.display = true;
    socialMediaLinks.github = "";
    socialMediaLinks.linkedin = "";
    socialMediaLinks.gmail = "";
    socialMediaLinks.gitlab = "";
    socialMediaLinks.facebook = "";
    socialMediaLinks.instagram = "";
    socialMediaLinks.twitter = "";
    socialMediaLinks.medium = "";
    socialMediaLinks.stackoverflow = "";
    socialMediaLinks.kaggle = "";
    const wrapper = shallow(<SocialMedia />);
    expect(wrapper.find("a").length).toBe(0);
  });
});
