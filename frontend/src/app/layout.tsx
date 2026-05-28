import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "VedaAI – AI Assessment Creator",
  description: "Generate intelligent question papers with AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-surface">
          <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">V</span>
                </div>
                <span className="font-semibold text-gray-900 text-lg">VedaAI</span>
                <span className="text-gray-400 text-sm ml-1">Assessment Creator</span>
              </div>
              <a
                href="/"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
              >
                + New Assessment
              </a>
            </div>
          </nav>
          <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: "10px", background: "#1a1d2e", color: "#fff" },
          }}
        />
      </body>
    </html>
  );
}
