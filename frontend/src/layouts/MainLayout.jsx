
import { Outlet } from "react-router";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="min-h-screen pl-64">
        <Header />

        <main className="mx-auto max-w-[1600px] p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
