import React from "react";
import {shallow} from "enzyme";
import BlogCard from "./BlogCard";

const blog = {
  title: "My Blog",
  description: "About React",
  url: "https://example.com/blog"
};

describe("BlogCard", () => {
  let openSpy;
  let focusMock;
  let consoleSpy;

  beforeEach(() => {
    focusMock = jest.fn();
    openSpy = jest.spyOn(window, "open").mockReturnValue({focus: focusMock});
    consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    openSpy.mockRestore();
    consoleSpy.mockRestore();
  });

  it("renders blog title and description in light mode", () => {
    const wrapper = shallow(<BlogCard blog={blog} isDark={false} />);
    expect(wrapper.find(".blog-title").text()).toBe("My Blog");
    expect(wrapper.find(".small").text()).toBe("About React");
    expect(wrapper.find(".dark-mode").exists()).toBe(false);
  });

  it("renders dark mode classes", () => {
    const wrapper = shallow(<BlogCard blog={blog} isDark={true} />);
    expect(wrapper.find(".blog-container.dark-mode").exists()).toBe(true);
    expect(wrapper.find(".small-dark.blog-title").exists()).toBe(true);
  });

  it("opens blog url on click", () => {
    const wrapper = shallow(<BlogCard blog={blog} isDark={false} />);
    wrapper.find("div").first().simulate("click");
    expect(openSpy).toHaveBeenCalledWith("https://example.com/blog", "_blank");
    expect(focusMock).toHaveBeenCalled();
  });

  it("logs when url is missing", () => {
    const wrapper = shallow(
      <BlogCard blog={{...blog, url: ""}} isDark={false} />
    );
    wrapper.find("div").first().simulate("click");
    expect(consoleSpy).toHaveBeenCalledWith("URL for My Blog not found");
  });
});
