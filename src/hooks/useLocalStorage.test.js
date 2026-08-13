import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import {useLocalStorage} from "./useLocalStorage";

function TestComponent({storageKey, initialValue, onRender}) {
  const [value, setValue] = useLocalStorage(storageKey, initialValue);
  onRender(value, setValue);
  return (
    <div>
      <span id="value">{String(value)}</span>
      <button id="set" onClick={() => setValue("updated")}>
        set
      </button>
      <button id="fn-set" onClick={() => setValue(prev => `${prev}-fn`)}>
        fn-set
      </button>
    </div>
  );
}

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    console.log.mockRestore();
    window.localStorage.clear();
  });

  it("returns initialValue when key is not in storage", () => {
    const onRender = jest.fn();
    mount(
      <TestComponent
        storageKey="missing"
        initialValue="default"
        onRender={onRender}
      />
    );
    expect(onRender).toHaveBeenCalledWith("default", expect.any(Function));
  });

  it("reads existing JSON value from localStorage", () => {
    window.localStorage.setItem("theme", JSON.stringify(true));
    const onRender = jest.fn();
    mount(
      <TestComponent
        storageKey="theme"
        initialValue={false}
        onRender={onRender}
      />
    );
    expect(onRender).toHaveBeenCalledWith(true, expect.any(Function));
  });

  it("persists new values to localStorage", () => {
    const wrapper = mount(
      <TestComponent storageKey="k" initialValue="start" onRender={jest.fn()} />
    );
    act(() => {
      wrapper.find("#set").simulate("click");
    });
    wrapper.update();
    expect(wrapper.find("#value").text()).toBe("updated");
    expect(JSON.parse(window.localStorage.getItem("k"))).toBe("updated");
  });

  it("supports functional updates like useState", () => {
    window.localStorage.setItem("k2", JSON.stringify("base"));
    const wrapper = mount(
      <TestComponent storageKey="k2" initialValue="x" onRender={jest.fn()} />
    );
    act(() => {
      wrapper.find("#fn-set").simulate("click");
    });
    wrapper.update();
    expect(wrapper.find("#value").text()).toBe("base-fn");
    expect(JSON.parse(window.localStorage.getItem("k2"))).toBe("base-fn");
  });

  it("falls back to initialValue when stored JSON is invalid", () => {
    window.localStorage.setItem("bad", "{not-json");
    const onRender = jest.fn();
    mount(
      <TestComponent
        storageKey="bad"
        initialValue="fallback"
        onRender={onRender}
      />
    );
    expect(onRender).toHaveBeenCalledWith("fallback", expect.any(Function));
    expect(console.log).toHaveBeenCalled();
  });

  it("handles setItem failures without throwing", () => {
    const setItemSpy = jest
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("quota");
      });
    const wrapper = mount(
      <TestComponent storageKey="q" initialValue="a" onRender={jest.fn()} />
    );
    act(() => {
      wrapper.find("#set").simulate("click");
    });
    expect(console.log).toHaveBeenCalled();
    setItemSpy.mockRestore();
  });

  it("falls back when getItem throws", () => {
    const getItemSpy = jest
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    const onRender = jest.fn();
    mount(
      <TestComponent storageKey="x" initialValue="init" onRender={onRender} />
    );
    expect(onRender).toHaveBeenCalledWith("init", expect.any(Function));
    getItemSpy.mockRestore();
  });
});
