import React from "react";
import {mount} from "enzyme";
import DisplayLottie from "./DisplayLottie";

describe("DisplayLottie", () => {
  it("renders Lottie animation wrapper with provided data", () => {
    const animationData = {v: "5.0.0", layers: []};
    const wrapper = mount(<DisplayLottie animationData={animationData} />);
    expect(wrapper.find('[data-testid="lottie-animation"]').exists()).toBe(
      true
    );
  });

  it("renders without crashing for different animation payloads", () => {
    const wrapper = mount(
      <DisplayLottie animationData={{frames: 10, layers: []}} />
    );
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.find('[data-testid="lottie-animation"]').exists()).toBe(
      true
    );
  });
});
