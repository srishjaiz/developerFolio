import React from "react";
import {shallow} from "enzyme";
import AchievementCard from "./AchievementCard";

const baseCard = {
  title: "Award",
  description: "Did cool things",
  image: "img.png",
  imageAlt: "Award logo",
  footer: [
    {name: "Cert", url: "https://example.com/cert"},
    {name: "Missing", url: ""}
  ]
};

describe("AchievementCard", () => {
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

  it("renders light mode classes by default", () => {
    const wrapper = shallow(
      <AchievementCard cardInfo={baseCard} isDark={false} />
    );
    expect(wrapper.find(".certificate-card").exists()).toBe(true);
    expect(wrapper.find(".dark-mode").exists()).toBe(false);
    expect(wrapper.find("h5").text()).toBe("Award");
    expect(wrapper.find("p").text()).toBe("Did cool things");
    expect(wrapper.find("img").prop("alt")).toBe("Award logo");
  });

  it("renders dark mode classes", () => {
    const wrapper = shallow(
      <AchievementCard cardInfo={baseCard} isDark={true} />
    );
    expect(wrapper.find(".dark-mode.certificate-card").exists()).toBe(true);
    expect(wrapper.find(".dark-mode.card-title").exists()).toBe(true);
  });

  it("uses default alt text when imageAlt is missing", () => {
    const card = {...baseCard, imageAlt: undefined};
    const wrapper = shallow(<AchievementCard cardInfo={card} isDark={false} />);
    expect(wrapper.find("img").prop("alt")).toBe("Card Thumbnail");
  });

  it("opens footer links in a new tab", () => {
    const wrapper = shallow(
      <AchievementCard cardInfo={baseCard} isDark={false} />
    );
    wrapper.find(".certificate-tag").at(0).simulate("click");
    expect(openSpy).toHaveBeenCalledWith("https://example.com/cert", "_blank");
    expect(focusMock).toHaveBeenCalled();
  });

  it("logs when footer url is missing", () => {
    const wrapper = shallow(
      <AchievementCard cardInfo={baseCard} isDark={false} />
    );
    wrapper.find(".certificate-tag").at(1).simulate("click");
    expect(consoleSpy).toHaveBeenCalledWith("URL for Missing not found");
    expect(openSpy).not.toHaveBeenCalled();
  });
});
