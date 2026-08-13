import React from "react";
import {mount} from "enzyme";
import Contact from "./Contact";
import {contactInfo, illustration} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Contact", () => {
  const originalNumber = contactInfo.number;
  const originalAnimated = illustration.animated;

  afterEach(() => {
    contactInfo.number = originalNumber;
    illustration.animated = originalAnimated;
  });

  it("renders contact title, email and number", () => {
    illustration.animated = true;
    const wrapper = mount(withStyle(<Contact />, {isDark: false}));
    expect(wrapper.find("#contact").exists()).toBe(true);
    expect(wrapper.find(".contact-title").exists()).toBe(true);
    expect(wrapper.find("a.contact-detail-email").prop("href")).toBe(
      `mailto:${contactInfo.email_address}`
    );
    if (contactInfo.number) {
      expect(wrapper.find("a.contact-detail").prop("href")).toBe(
        `tel:${contactInfo.number}`
      );
    }
  });

  it("applies dark mode classes", () => {
    const wrapper = mount(withStyle(<Contact />, {isDark: true}));
    expect(wrapper.find(".dark-mode.contact-subtitle").exists()).toBe(true);
    expect(wrapper.find(".dark-mode.contact-text-div").exists()).toBe(true);
  });

  it("hides phone when number is empty", () => {
    contactInfo.number = "";
    const wrapper = mount(withStyle(<Contact />, {isDark: false}));
    expect(wrapper.find("a.contact-detail").exists()).toBe(false);
  });

  it("renders static image when animation disabled", () => {
    illustration.animated = false;
    const wrapper = mount(withStyle(<Contact />, {isDark: false}));
    expect(wrapper.find('img[alt="Man working"]').exists()).toBe(true);
  });
});
