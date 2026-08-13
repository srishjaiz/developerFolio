import React, {useContext} from "react";
import {mount} from "enzyme";
import StyleContext, {StyleProvider, StyleConsumer} from "./StyleContext";

describe("StyleContext", () => {
  it("provides values via StyleProvider", () => {
    let received;
    function Reader() {
      received = useContext(StyleContext);
      return null;
    }
    mount(
      <StyleProvider value={{isDark: true, changeTheme: () => {}}}>
        <Reader />
      </StyleProvider>
    );
    expect(received.isDark).toBe(true);
    expect(typeof received.changeTheme).toBe("function");
  });

  it("exposes StyleConsumer", () => {
    const wrapper = mount(
      <StyleProvider value={{isDark: false}}>
        <StyleConsumer>
          {value => <span id="v">{String(value.isDark)}</span>}
        </StyleConsumer>
      </StyleProvider>
    );
    expect(wrapper.find("#v").text()).toBe("false");
  });
});
