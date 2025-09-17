"use client"

import { Toaster as SonnerToaster } from "sonner"

interface ToasterProps {
  theme?: "light" | "dark" | "system"
  position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"
}

export function Toaster({ theme = "system", position = "bottom-right" }: ToasterProps = {}) {
  return (
    <SonnerToaster
      position={position}
      theme={theme}
      richColors
      expand={true}
      visibleToasts={2}
      toastOptions={{
        style: {
          background: "white",
          border: "1px solid #e0e0e0",
          color: "black",
        },
        className: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
        duration: 2000,
      }}
    />
  )
}
