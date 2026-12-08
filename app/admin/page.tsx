import type { Metadata } from "next";
import { ScheduleEditor } from "../../components/schedule-editor";

export const metadata: Metadata = {
  title: "Расписание — Синдикат",
  robots: { index: false, follow: false },
};

export default function SchedulePage() {
  return (
    <main className="admin-shell" id="main">
      <a href="/" className="text-link">На сайт студии</a>
      <h1>Управление студией</h1>
      <ScheduleEditor />
    </main>
  );
}

