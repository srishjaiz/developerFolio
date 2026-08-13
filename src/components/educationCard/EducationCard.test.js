import React from "react";
import {mount} from "enzyme";
import EducationCard from "./EducationCard";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

const school = {
  schoolName: "Test University",
  logo: "logo.png",
  subHeader: "BSc CS",
  duration: "2015 - 2019",
  desc: "Studied hard",
  descBullets: ["Bullet one", "Bullet two"]
};

describe("EducationCard", () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("renders school details with logo and bullets", () => {
    const wrapper = mount(
      withStyle(<EducationCard school={school} />, {isDark: false})
    );
    expect(wrapper.find(".education-text-school").text()).toBe(
      "Test University"
    );
    expect(wrapper.find(".education-text-subHeader").text()).toBe("BSc CS");
    expect(wrapper.find(".education-text-duration").text()).toBe(
      "2015 - 2019"
    );
    expect(wrapper.find(".education-text-desc").text()).toBe("Studied hard");
    expect(wrapper.find("li.subTitle").length).toBe(2);
    expect(wrapper.find("img.education-roundedimg").prop("src")).toBe(
      "logo.png"
    );
  });

  it("applies dark mode classes", () => {
    const wrapper = mount(
      withStyle(<EducationCard school={school} />, {isDark: true})
    );
    expect(
      wrapper.find(".dark-mode.education-text-subHeader").exists()
    ).toBe(true);
    expect(wrapper.find(".dark-mode.education-text-duration").exists()).toBe(
      true
    );
  });

  it("logs error and skips logo when missing", () => {
    const noLogo = {...school, logo: null};
    const wrapper = mount(
      withStyle(<EducationCard school={noLogo} />, {isDark: false})
    );
    expect(wrapper.find("img.education-roundedimg").exists()).toBe(false);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("handles missing descBullets", () => {
    const noBullets = {...school, descBullets: undefined};
    const wrapper = mount(
      withStyle(<EducationCard school={noBullets} />, {isDark: false})
    );
    expect(wrapper.find("li.subTitle").length).toBe(0);
  });
});
