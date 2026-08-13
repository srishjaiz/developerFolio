import React from "react";
import ReactDOM from "react-dom";
import {shallow} from "enzyme";
import App from "./App";

describe("App", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => Promise.resolve({ok: false}));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders without crashing", () => {
    const div = document.createElement("div");
    ReactDOM.render(<App />, div);
    ReactDOM.unmountComponentAtNode(div);
  });

  it("wraps Main component", () => {
    const wrapper = shallow(<App />);
    expect(wrapper.find("Main").exists()).toBe(true);
  });
});
