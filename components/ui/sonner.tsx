"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
const Toaster = (props: ToasterProps) => {
  const { theme } = useTheme()
  const sonnerTheme = theme === "light" || theme === "dark" ? theme : "system"
  return <Sonner theme={sonnerTheme} {...props} />
}

export { Toaster }
