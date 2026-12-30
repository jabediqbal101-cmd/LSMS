import WorkerSidebar from "@/components/WorkerSidebar";
import Navbar from "@/components/Navbar";

export default function WorkerLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* Sidebar */}
      <div className="hidden md:block">
        <div className="fixed left-0 top-0 h-screen">
          <WorkerSidebar />
        </div>
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1 md:ml-64">

        {/* Navbar */}
        <Navbar />

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>

    </div>
  );
}