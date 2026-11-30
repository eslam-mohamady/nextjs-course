"use client";

import { createContext, useContext } from "react";

const ThemeContext = createContext("light");

export function useTheme() {
  return useContext(ThemeContext);
}

export default function Providers({ children }) {
  return <ThemeContext.Provider value="dark">{children}</ThemeContext.Provider>;
}
