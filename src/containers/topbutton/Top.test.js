import React from "react";
import {mount} from "enzyme";
import Top from "./Top";

describe("Top button", () => {
  let attachNode;

  beforeEach(() => {
    attachNode = document.createElement("div");
    document.body.appendChild(attachNode);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  });

  afterEach(() => {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    window.onscroll = null;
    window.onload = null;
    if (attachNode && attachNode.parentNode) {
      attachNode.parentNode.removeChild(attachNode);
    }
  });

  it("renders top button and scrolls to top on click", () => {
    document.body.scrollTop = 100;
    document.documentElement.scrollTop = 100;
    const wrapper = mount(<Top />, {attachTo: attachNode});
    expect(wrapper.find("#topButton").exists()).toBe(true);
    wrapper.find("#topButton").simulate("click");
    expect(document.body.scrollTop).toBe(0);
    expect(document.documentElement.scrollTop).toBe(0);
    wrapper.unmount();
  });

  it("shows button when scrolled past threshold", () => {
    const wrapper = mount(<Top />, {attachTo: attachNode});
    const button = document.getElementById("topButton");
    expect(button).toBeTruthy();

    document.body.scrollTop = 50;
    document.documentElement.scrollTop = 50;
    window.onscroll();
    expect(button.style.visibility).toBe("visible");

    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    window.onscroll();
    expect(button.style.visibility).toBe("hidden");

    document.documentElement.scrollTop = 30;
    window.onload();
    expect(button.style.visibility).toBe("visible");

    wrapper.unmount();
  });
});
