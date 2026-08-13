import React from "react";
import {shallow} from "enzyme";
import TalkCard from "./TalkCard";

const talkDetails = {
  title: "Talk Title",
  subtitle: "Event subtitle",
  slides_url: "https://slides.example.com",
  event_url: "https://event.example.com",
  isDark: false
};

describe("TalkCard", () => {
  it("renders title, subtitle and links", () => {
    const wrapper = shallow(<TalkCard talkDetails={talkDetails} />);
    expect(wrapper.find(".talk-card-title").text()).toBe("Talk Title");
    expect(wrapper.find(".talk-card-subtitle").text()).toBe("Event subtitle");
    expect(wrapper.find("a").at(0).prop("href")).toBe(
      "https://slides.example.com"
    );
    expect(wrapper.find("a").at(1).prop("href")).toBe(
      "https://event.example.com"
    );
    expect(wrapper.find(".dark-rectangle").exists()).toBe(false);
  });

  it("applies dark mode class", () => {
    const wrapper = shallow(
      <TalkCard talkDetails={{...talkDetails, isDark: true}} />
    );
    expect(wrapper.find(".dark-rectangle.rectangle").exists()).toBe(true);
  });
});
