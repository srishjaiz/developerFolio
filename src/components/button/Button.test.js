import React from "react";
import {shallow} from "enzyme";
import Button from "./Button";

describe("Button", () => {
  it("renders text and href", () => {
    const wrapper = shallow(
      <Button text="Click me" href="#contact" className="my-btn" />
    );
    expect(wrapper.find("a.main-button").text()).toBe("Click me");
    expect(wrapper.find("a.main-button").prop("href")).toBe("#contact");
    expect(wrapper.find("div").prop("className")).toBe("my-btn");
  });

  it("opens in new tab when newTab is true", () => {
    const wrapper = shallow(
      <Button text="Go" href="https://example.com" newTab={true} />
    );
    expect(wrapper.find("a").prop("target")).toBe("_blank");
  });

  it("does not set target when newTab is false", () => {
    const wrapper = shallow(<Button text="Go" href="/" newTab={false} />);
    expect(wrapper.find("a").prop("target")).toBe(false);
  });
});
