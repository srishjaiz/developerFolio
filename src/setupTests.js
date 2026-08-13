import "jest-canvas-mock";
import {configure} from "enzyme";
import Adapter from "enzyme-adapter-react-16";
import React from "react";

configure({adapter: new Adapter()});

function mockMatchMedia() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn()
    }))
  });
}

mockMatchMedia();

beforeEach(() => {
  mockMatchMedia();
});

// Animation / third-party libraries — render children only
jest.mock("react-reveal", () => ({
  Fade: ({children}) => children || null,
  Slide: ({children}) => children || null
}));

jest.mock("lottie-react", () => {
  return function MockLottie(props) {
    return <div data-testid="lottie-animation" data-loop={props.loop} />;
  };
});

jest.mock("react-headroom", () => {
  return function MockHeadroom({children}) {
    return <div data-testid="headroom">{children}</div>;
  };
});

jest.mock("colorthief", () => {
  return class MockColorThief {
    getColor() {
      return [12, 34, 56];
    }
  };
});

jest.mock("react-twitter-embed", () => ({
  TwitterTimelineEmbed: function MockTwitterTimelineEmbed(props) {
    return (
      <div
        data-testid="twitter-timeline"
        data-theme={props.theme}
        data-screen={props.screenName}
      />
    );
  }
}));
