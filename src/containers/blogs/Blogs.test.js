import React from "react";
import {mount} from "enzyme";
import {act} from "react-dom/test-utils";
import Blogs from "./Blogs";
import {blogSection} from "../../portfolio";
import {withStyle} from "../../test-utils/StyleProviderWrapper";

describe("Blogs", () => {
  const originalDisplay = blogSection.display;
  const originalMedium = blogSection.displayMediumBlogs;
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false
      })
    );
  });

  afterEach(() => {
    blogSection.display = originalDisplay;
    blogSection.displayMediumBlogs = originalMedium;
    consoleErrorSpy.mockRestore();
    jest.resetAllMocks();
  });

  async function flush() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it("returns null when display is false", async () => {
    blogSection.display = false;
    blogSection.displayMediumBlogs = "false";
    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    expect(wrapper.find("#blogs").exists()).toBe(false);
  });

  it("renders hardcoded blogs when medium is disabled", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "false";
    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("#blogs").exists()).toBe(true);
    expect(wrapper.find("BlogCard").length).toBe(blogSection.blogs.length);
  });

  it("applies dark mode subtitle", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "false";
    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: true}));
    });
    expect(wrapper.find(".dark-mode.blog-subtitle").exists()).toBe(true);
  });

  it("renders medium blogs after successful fetch", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "true";
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            title: "Medium Post",
            link: "https://medium.com/p/1",
            content: "<p>Hello</p><p>World</p><div>skip</div>"
          }
        ]
      })
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(global.fetch).toHaveBeenCalledWith("/blogs.json");
    expect(wrapper.find("BlogCard").length).toBe(1);
    expect(wrapper.find("BlogCard").prop("blog").title).toBe("Medium Post");
    expect(wrapper.find("BlogCard").prop("blog").description).toContain(
      "Hello"
    );
  });

  it("falls back to default blogs when medium fetch fails", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "true";
    global.fetch.mockRejectedValue(new Error("medium down"));

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("BlogCard").length).toBe(blogSection.blogs.length);
    expect(blogSection.displayMediumBlogs).toBe("false");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("handles non-ok medium response without crashing", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "true";
    global.fetch.mockResolvedValue({ok: false});

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("handles non-string medium content via extractTextContent", async () => {
    blogSection.display = true;
    blogSection.displayMediumBlogs = "true";
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            title: "Odd Content",
            link: "https://medium.com/p/2",
            content: null
          }
        ]
      })
    });

    let wrapper;
    await act(async () => {
      wrapper = mount(withStyle(<Blogs />, {isDark: false}));
    });
    await flush();
    wrapper.update();

    expect(wrapper.find("BlogCard").prop("blog").description).toBeNaN();
  });
});
