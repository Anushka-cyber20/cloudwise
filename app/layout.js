import "./globals.css";
import Sidebar from "../components/Sidebar.js";
import { WorkloadProvider } from "../context/WorkloadContext.js";

export const metadata = {
  title: "CLOUDWISE – Cloud Service Model & Cost Advisor",
  description: "ABES Engineering College Cloud Hackathon 2026 - Problem 2",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col lg:flex-row bg-slate-100 text-slate-900">
        <WorkloadProvider>
          <Sidebar />
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </WorkloadProvider>
      </body>
    </html>
  );
}
