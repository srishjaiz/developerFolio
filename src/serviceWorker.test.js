describe("serviceWorker", () => {
  const originalEnv = process.env.NODE_ENV;
  const originalLocation = window.location;
  let addEventListenerSpy;
  let consoleLogSpy;
  let consoleErrorSpy;

  beforeEach(() => {
    jest.resetModules();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    addEventListenerSpy = jest.spyOn(window, "addEventListener");
    delete window.location;
    window.location = {
      ...originalLocation,
      hostname: "example.com",
      href: "https://example.com/",
      origin: "https://example.com",
      reload: jest.fn()
    };
    process.env.PUBLIC_URL = "";
  });

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    window.location = originalLocation;
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    addEventListenerSpy.mockRestore();
    delete navigator.serviceWorker;
    // Do not call jest.restoreAllMocks() — it clears the global matchMedia mock
  });

  it("unregister does nothing when serviceWorker is unsupported", async () => {
    delete navigator.serviceWorker;
    const {unregister} = require("./serviceWorker");
    unregister();
  });

  it("unregister calls registration.unregister when available", async () => {
    const unregisterFn = jest.fn();
    navigator.serviceWorker = {
      ready: Promise.resolve({unregister: unregisterFn})
    };
    const {unregister} = require("./serviceWorker");
    unregister();
    await navigator.serviceWorker.ready;
    expect(unregisterFn).toHaveBeenCalled();
  });

  it("register is a no-op outside production", () => {
    process.env.NODE_ENV = "development";
    navigator.serviceWorker = {register: jest.fn()};
    const {register} = require("./serviceWorker");
    register();
    expect(window.addEventListener).not.toHaveBeenCalledWith(
      "load",
      expect.any(Function)
    );
  });

  it("register is a no-op when serviceWorker API is missing", () => {
    process.env.NODE_ENV = "production";
    delete navigator.serviceWorker;
    const {register} = require("./serviceWorker");
    register();
    expect(window.addEventListener).not.toHaveBeenCalledWith(
      "load",
      expect.any(Function)
    );
  });

  it("register returns early when PUBLIC_URL is a different origin", () => {
    process.env.NODE_ENV = "production";
    process.env.PUBLIC_URL = "https://cdn.example.com";
    navigator.serviceWorker = {register: jest.fn()};
    const {register} = require("./serviceWorker");
    register();
    expect(navigator.serviceWorker.register).not.toHaveBeenCalled();
  });

  function setupProductionSW({hostname = "example.com"} = {}) {
    process.env.NODE_ENV = "production";
    process.env.PUBLIC_URL = "";
    window.location.hostname = hostname;
    window.location.href = `https://${hostname}/`;
    window.location.origin = `https://${hostname}`;

    const installingWorker = {state: "installing", onstatechange: null};
    const registration = {
      installing: installingWorker,
      onupdatefound: null,
      unregister: jest.fn(() => Promise.resolve())
    };

    const registerMock = jest.fn(() => Promise.resolve(registration));
    navigator.serviceWorker = {
      register: registerMock,
      ready: Promise.resolve(registration),
      controller: null
    };

    return {registerMock, registration, installingWorker};
  }

  function fireLoad() {
    const loadHandler = addEventListenerSpy.mock.calls.find(
      c => c[0] === "load"
    )[1];
    loadHandler();
  }

  it("registers valid SW on non-localhost production", async () => {
    const {registerMock, registration, installingWorker} = setupProductionSW();
    const onSuccess = jest.fn();
    const {register} = require("./serviceWorker");
    register({onSuccess});

    fireLoad();
    await registerMock.mock.results[0].value;

    registration.onupdatefound();
    installingWorker.state = "installed";
    installingWorker.onstatechange();

    expect(consoleLogSpy).toHaveBeenCalledWith(
      "Content is cached for offline use."
    );
    expect(onSuccess).toHaveBeenCalledWith(registration);
  });

  it("invokes onUpdate when controller already exists", async () => {
    const {registerMock, registration, installingWorker} = setupProductionSW();
    navigator.serviceWorker.controller = {};
    const onUpdate = jest.fn();
    const {register} = require("./serviceWorker");
    register({onUpdate});

    fireLoad();
    await registerMock.mock.results[0].value;

    registration.onupdatefound();
    installingWorker.state = "installed";
    installingWorker.onstatechange();

    expect(onUpdate).toHaveBeenCalledWith(registration);
  });

  it("skips callbacks when installing worker is null", async () => {
    const {registerMock, registration} = setupProductionSW();
    registration.installing = null;
    const {register} = require("./serviceWorker");
    register({});

    fireLoad();
    await registerMock.mock.results[0].value;
    registration.onupdatefound();
  });

  it("logs registration errors", async () => {
    process.env.NODE_ENV = "production";
    navigator.serviceWorker = {
      register: jest.fn(() => Promise.reject(new Error("fail"))),
      ready: Promise.resolve({unregister: jest.fn()})
    };
    const {register} = require("./serviceWorker");
    register();
    fireLoad();
    await Promise.resolve();
    await Promise.resolve();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("on localhost validates existing service worker and registers it", async () => {
    const {registerMock} = setupProductionSW({hostname: "localhost"});
    global.fetch = jest.fn(() =>
      Promise.resolve({
        status: 200,
        headers: {get: () => "application/javascript"}
      })
    );

    const {register} = require("./serviceWorker");
    register();
    fireLoad();

    await Promise.resolve();
    await Promise.resolve();
    expect(global.fetch).toHaveBeenCalledWith("/service-worker.js");
    expect(registerMock).toHaveBeenCalled();
    await navigator.serviceWorker.ready;
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it("on localhost unregisters and reloads when SW is missing", async () => {
    const unregisterFn = jest.fn(() => Promise.resolve());
    process.env.NODE_ENV = "production";
    window.location.hostname = "127.0.0.1";
    window.location.href = "https://127.0.0.1/";
    window.location.origin = "https://127.0.0.1";
    navigator.serviceWorker = {
      register: jest.fn(),
      ready: Promise.resolve({unregister: unregisterFn})
    };
    global.fetch = jest.fn(() =>
      Promise.resolve({
        status: 404,
        headers: {get: () => "text/html"}
      })
    );

    const {register} = require("./serviceWorker");
    register();
    fireLoad();

    await Promise.resolve();
    await Promise.resolve();
    await navigator.serviceWorker.ready;
    await Promise.resolve();
    expect(unregisterFn).toHaveBeenCalled();
    expect(window.location.reload).toHaveBeenCalled();
  });

  it("on localhost logs offline mode when fetch fails", async () => {
    setupProductionSW({hostname: "[::1]"});
    global.fetch = jest.fn(() => Promise.reject(new Error("offline")));

    const {register} = require("./serviceWorker");
    register();
    fireLoad();

    await Promise.resolve();
    await Promise.resolve();
    expect(consoleLogSpy).toHaveBeenCalledWith(
      "No internet connection found. App is running in offline mode."
    );
  });

  it("ignores non-installed worker state changes", async () => {
    const {registerMock, registration, installingWorker} = setupProductionSW();
    const {register} = require("./serviceWorker");
    register({onSuccess: jest.fn(), onUpdate: jest.fn()});

    fireLoad();
    await registerMock.mock.results[0].value;

    registration.onupdatefound();
    installingWorker.state = "installing";
    installingWorker.onstatechange();
    // callbacks should not fire for non-installed state
  });

  it("handles installed update without onUpdate callback", async () => {
    const {registerMock, registration, installingWorker} = setupProductionSW();
    navigator.serviceWorker.controller = {};
    const {register} = require("./serviceWorker");
    register({});

    fireLoad();
    await registerMock.mock.results[0].value;

    registration.onupdatefound();
    installingWorker.state = "installed";
    installingWorker.onstatechange();
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it("handles first install without onSuccess callback", async () => {
    const {registerMock, registration, installingWorker} = setupProductionSW();
    navigator.serviceWorker.controller = null;
    const {register} = require("./serviceWorker");
    register();

    fireLoad();
    await registerMock.mock.results[0].value;

    registration.onupdatefound();
    installingWorker.state = "installed";
    installingWorker.onstatechange();
    expect(consoleLogSpy).toHaveBeenCalledWith(
      "Content is cached for offline use."
    );
  });

  it("treats non-js content-type as invalid SW on localhost", async () => {
    const unregisterFn = jest.fn(() => Promise.resolve());
    process.env.NODE_ENV = "production";
    window.location.hostname = "localhost";
    window.location.href = "https://localhost/";
    window.location.origin = "https://localhost";
    navigator.serviceWorker = {
      register: jest.fn(),
      ready: Promise.resolve({unregister: unregisterFn})
    };
    global.fetch = jest.fn(() =>
      Promise.resolve({
        status: 200,
        headers: {get: () => "text/html"}
      })
    );

    const {register} = require("./serviceWorker");
    register();
    fireLoad();

    await Promise.resolve();
    await Promise.resolve();
    await navigator.serviceWorker.ready;
    await Promise.resolve();
    expect(unregisterFn).toHaveBeenCalled();
  });
});
