import {
  BriefcaseBusiness,
  CalendarCheck,
  TrendingUp,
  Trophy,
} from "lucide-react";

const stats = [
  {
    title: "Total Applications",
    value: "48",
    change: "+12% from last month",
    icon: BriefcaseBusiness,
  },
  {
    title: "Interviews",
    value: "08",
    change: "+2 from last month",
    icon: CalendarCheck,
  },
  {
    title: "Offers",
    value: "03",
    change: "+1 from last month",
    icon: Trophy,
  },
  {
    title: "Response Rate",
    value: "32%",
    change: "+5% from last month",
    icon: TrendingUp,
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back! Here&apos;s an overview of your job search.
          </p>
        </div>

        <button className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90">
          + Add Application
        </button>
      </div>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>

                <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs font-medium text-success">
                {stat.change}
              </p>
            </div>
          );
        })}
      </section>

      {/* Dashboard content */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
          <h2 className="font-semibold text-foreground">
            Application Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Track your job application progress.
          </p>

          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Application chart will appear here.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold text-foreground">
            Application Status
          </h2>

          <div className="mt-6 space-y-5">
            {[
              { label: "Applied", value: "48", width: "85%" },
              { label: "Interview", value: "8", width: "45%" },
              { label: "Rejected", value: "5", width: "30%" },
              { label: "Offers", value: "3", width: "15%" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="font-medium text-foreground">
                    {item.value}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent applications */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-foreground">
              Recent Applications
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your latest job applications.
            </p>
          </div>

          <a
            href="/applications"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </a>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-3 font-medium">Company</th>
                <th className="pb-3 font-medium">Position</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Applied on</th>
              </tr>
            </thead>

            <tbody>
              {[
                {
                  company: "Google",
                  role: "Frontend Developer",
                  status: "Interview",
                  date: "Dec 10, 2026",
                },
                {
                  company: "Microsoft",
                  role: "Software Engineer",
                  status: "Applied",
                  date: "Dec 08, 2026",
                },
                {
                  company: "Amazon",
                  role: "Backend Developer",
                  status: "Rejected",
                  date: "Dec 05, 2026",
                },
              ].map((job) => (
                <tr
                  key={job.company}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-4 font-medium text-foreground">
                    {job.company}
                  </td>

                  <td className="py-4 text-muted-foreground">
                    {job.role}
                  </td>

                  <td className="py-4">
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                      {job.status}
                    </span>
                  </td>

                  <td className="py-4 text-muted-foreground">
                    {job.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
