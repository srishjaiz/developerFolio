import React from "react";
import {StyleProvider} from "../contexts/StyleContext";

export function withStyle(
  children,
  {isDark = false, changeTheme = jest.fn()} = {}
) {
  return (
    <StyleProvider value={{isDark, changeTheme}}>{children}</StyleProvider>
  );
}
