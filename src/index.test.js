/**
 * index.js is the CRA bootstrap entrypoint (ReactDOM.render + SW unregister).
 * Covered via a light integration that mocks react-dom render side effects.
 */
describe("index bootstrap", () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    jest.resetModules();
    jest.clearAllMocks();
  });

  it("renders App into root and unregisters service worker", () => {
    document.body.innerHTML = '<div id="root"></div>';

    const renderMock = jest.fn();
    jest.doMock("react-dom", () => ({
      render: renderMock,
      unmountComponentAtNode: jest.fn()
    }));

    const unregister = jest.fn();
    jest.doMock("./serviceWorker", () => ({
      unregister,
      register: jest.fn()
    }));

    jest.doMock("./App", () => {
      const React = require("react");
      return function MockApp() {
        return React.createElement("div", null, "app");
      };
    });

    // eslint-disable-next-line global-require
    require("./index");

    expect(renderMock).toHaveBeenCalled();
    expect(unregister).toHaveBeenCalled();
  });
});
