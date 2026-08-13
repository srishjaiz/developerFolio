import React from "react";
import {mount} from "enzyme";
import ToggleSwitch from "./ToggleSwitch";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("ToggleSwitch", () => {
  it("renders checked state when dark mode is on", () => {
    const changeTheme = jest.fn();
    const wrapper = mount(
      withStyle(<ToggleSwitch />, {isDark: true, changeTheme})
    );
    expect(wrapper.find('input[type="checkbox"]').prop("checked")).toBe(true);
  });

  it("renders unchecked state when light mode is on", () => {
    const changeTheme = jest.fn();
    const wrapper = mount(
      withStyle(<ToggleSwitch />, {isDark: false, changeTheme})
    );
    expect(wrapper.find('input[type="checkbox"]').prop("checked")).toBe(false);
  });

  it("calls changeTheme on toggle", () => {
    const changeTheme = jest.fn();
    const wrapper = mount(
      withStyle(<ToggleSwitch />, {isDark: false, changeTheme})
    );
    wrapper.find('input[type="checkbox"]').simulate("change");
    expect(changeTheme).toHaveBeenCalledTimes(1);
  });
});
