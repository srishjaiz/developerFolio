import React from "react";
import {mount} from "enzyme";
import ExperienceCard from "./ExperienceCard";

const cardInfo = {
  company: "Acme",
  companylogo: "logo.png",
  role: "Engineer",
  date: "2020 - Present",
  desc: "Built things",
  descBullets: ["Ship features", "Fix bugs"]
};

describe("ExperienceCard", () => {
  it("renders company details in light mode", () => {
    const wrapper = mount(
      <ExperienceCard cardInfo={cardInfo} isDark={false} />
    );
    expect(wrapper.find(".experience-text-company").text()).toBe("Acme");
    expect(wrapper.find(".experience-text-role").text()).toBe("Engineer");
    expect(wrapper.find(".experience-text-date").text()).toBe("2020 - Present");
    expect(wrapper.find(".experience-text-desc").text()).toBe("Built things");
    expect(wrapper.find("li.subTitle").length).toBe(2);
    expect(wrapper.find(".experience-card-dark").exists()).toBe(false);
  });

  it("renders dark mode classes", () => {
    const wrapper = mount(
      <ExperienceCard cardInfo={cardInfo} isDark={true} />
    );
    expect(wrapper.find(".experience-card-dark").exists()).toBe(true);
    expect(wrapper.find(".experience-text-role.dark-mode-text").exists()).toBe(
      true
    );
    expect(wrapper.find(".experience-text-date.dark-mode-text").exists()).toBe(
      true
    );
    expect(
      wrapper.find(".experience-text-desc.dark-mode-text").exists()
    ).toBe(true);
    expect(wrapper.find("li.subTitle.dark-mode-text").length).toBe(2);
  });

  it("handles missing descBullets", () => {
    const wrapper = mount(
      <ExperienceCard
        cardInfo={{...cardInfo, descBullets: undefined}}
        isDark={false}
      />
    );
    expect(wrapper.find("li.subTitle").length).toBe(0);
  });

  it("extracts color on image load", () => {
    const wrapper = mount(
      <ExperienceCard cardInfo={cardInfo} isDark={false} />
    );
    wrapper.find("img.experience-roundedimg").prop("onLoad")();
    wrapper.update();
    expect(wrapper.find(".experience-banner").prop("style").background).toBe(
      "rgb(12, 34, 56)"
    );
  });
});
