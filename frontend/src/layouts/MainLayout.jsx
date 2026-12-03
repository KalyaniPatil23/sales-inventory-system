
import { Outlet } from "react-router";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#F6F4FC]">

      {/* FIXED SIDEBAR */}
      <Sidebar />

      {/* MAIN APPLICATION AREA */}
      <div className="min-h-screen min-w-0 pl-64">

        {/* TOP HEADER */}
        <Header />

        {/* PAGE CONTENT */}
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 xl:px-10">

          <Outlet />

        </main>
      </div>
    </div>
  );
}
