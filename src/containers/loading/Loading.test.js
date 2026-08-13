import React from "react";
import {shallow} from "enzyme";
import Loading from "./Loading";

describe("Loading", () => {
  it("renders spinner children", () => {
    const wrapper = shallow(<Loading />);
    expect(wrapper.find(".centerContent").exists()).toBe(true);
    expect(wrapper.find(".sk-circle").exists()).toBe(true);
    expect(wrapper.find(".sk-child").length).toBe(12);
  });
});
