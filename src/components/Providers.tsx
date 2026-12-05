"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        {children}
        <Toaster theme="light" position="bottom-right" richColors />
      </AuthProvider>
    </LanguageProvider>
  );
}
