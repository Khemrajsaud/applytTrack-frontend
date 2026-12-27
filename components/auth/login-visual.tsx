
"use client";

import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CircleCheck,
  Leaf,
  Sparkles,
} from "lucide-react";

const applications = [
  { title: "Frontend Developer", company: "Company application", status: "Interview" },
  { title: "Backend Developer", company: "Upcoming interview", status: "Scheduled" },
  { title: "Full Stack Developer", company: "Application submitted", status: "Applied" },
];

export function LoginVisual() {
  return (
    <section
      aria-label="ApplyTrack job tracking illustration"
      className="relative isolate flex min-h-[320px] overflow-hidden rounded-[28px] bg-[#f1f5ff] px-5 py-6 sm:min-h-[440px] sm:px-8 lg:min-h-full lg:px-10 lg:py-8 xl:px-14"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_35%_45%,rgba(215,226,255,0.95),transparent_54%),linear-gradient(145deg,#f5f7ff_5%,#edf2ff_72%,#ffffff)]"
      />

      <div className="absolute -left-24 bottom-[-180px] -z-10 size-80 rounded-full bg-[#dce6ff]/70 login-drift" />
      <div className="absolute -right-20 -top-24 -z-10 size-56 rounded-full bg-white/70 login-drift" />
      <div className="absolute left-[45%] top-[15%] -z-10 size-24 rounded-full bg-blue-200/30 blur-2xl login-drift" />

      <div className="relative flex w-full flex-col">
        {/* Brand */}
        <div className="flex items-center gap-2 login-fade-up">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-600/20">
            <BriefcaseBusiness size={17} strokeWidth={2.2} />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900">
            ApplyTrack
          </span>
        </div>

        {/* Illustration */}
        <div className="flex flex-1 flex-col justify-center">
          <div className="relative mx-auto h-[230px] w-full max-w-[470px] sm:h-[300px] lg:h-[350px]">
            {/* Background circle */}
            <div className="absolute left-[13%] top-[7%] size-[69%] rounded-full bg-[#dce6ff]/90 login-breathe" />
            <div className="absolute left-[20%] top-[12%] size-[54%] rounded-full border border-white/80 login-spin-slow" />

            {/* Dashboard */}
            <div className="absolute left-[13%] top-[23%] z-10 w-[76%] max-w-[360px] -rotate-[6deg] login-float">
              <div className="rounded-t-[15px] border-[6px] border-[#293b65] bg-white p-2 shadow-[0_22px_45px_-22px_rgba(35,58,112,0.6)] sm:border-[8px] sm:p-3">
                <div className="flex h-[125px] overflow-hidden rounded-md bg-[#f8faff] sm:h-[155px]">
                  {/* Sidebar */}
                  <div className="flex w-8 shrink-0 flex-col items-center gap-3 border-r border-slate-100 bg-white py-3 sm:w-10 sm:gap-4">
                    <span className="flex size-4 items-center justify-center rounded bg-blue-600 text-white sm:size-5">
                      <BriefcaseBusiness size={11} />
                    </span>
                    <span className="size-2 rounded-full bg-blue-100" />
                    <span className="size-2 rounded-full bg-slate-100" />
                    <span className="size-2 rounded-full bg-slate-100" />
                  </div>

                  {/* Dashboard content */}
                  <div className="min-w-0 flex-1 p-2.5 sm:p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="h-1.5 w-16 rounded-full bg-slate-300 sm:w-24" />
                      <span className="h-4 w-10 rounded bg-blue-50 sm:w-14" />
                    </div>

                    <div className="space-y-2 sm:space-y-2.5">
                      {applications.map((application, index) => (
                        <div
                          key={application.title}
                          style={{ animationDelay: `${index * 0.25}s` }}
                          className="flex items-center gap-2 rounded-md border border-slate-100 bg-white px-2 py-1.5 sm:gap-3 sm:px-3 sm:py-2 login-row-enter"
                        >
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded ${
                              index === 0
                                ? "bg-blue-100 text-blue-600"
                                : "bg-slate-50 text-slate-300"
                            }`}
                          >
                            {index === 0 ? (
                              <BriefcaseBusiness size={10} />
                            ) : (
                              <Check size={10} />
                            )}
                          </span>

                          <span className="h-1.5 w-[38%] rounded-full bg-slate-200" />
                          <span className="ml-auto h-1.5 w-[20%] rounded-full bg-blue-100" />

                          <CircleCheck
                            size={13}
                            className={index === 0 ? "text-blue-500" : "text-slate-200"}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Progress bars */}
                    <div className="mt-3 flex items-center gap-2">
                      <span className="h-1.5 w-12 rounded-full bg-slate-200" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full w-[68%] rounded-full bg-blue-500 login-progress" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Laptop base */}
              <div className="mx-auto h-3 w-[112%] -translate-x-[5%] rounded-b-lg bg-gradient-to-b from-[#c7d4f1] to-[#aebee3] shadow-md [clip-path:polygon(4%_0,96%_0,100%_100%,0_100%)] sm:h-4" />
            </div>

            {/* Floating success icon */}
            <div className="absolute left-[7%] top-[37%] z-20 flex size-9 items-center justify-center rounded-full bg-white text-emerald-500 shadow-lg shadow-blue-900/10 sm:size-11 login-float-slow">
              <CircleCheck
                size={27}
                fill="currentColor"
                className="text-emerald-400 [&_path:last-child]:text-white"
              />
            </div>

            {/* Floating chart icon */}
            <div className="absolute right-[5%] top-[14%] z-20 flex size-10 rotate-6 items-center justify-center rounded-xl bg-white text-blue-600 shadow-lg shadow-blue-900/10 sm:size-12 login-float-slow">
              <BarChart3 size={23} strokeWidth={2.4} />
            </div>

            {/* Floating calendar */}
            <div className="absolute bottom-[5%] right-[8%] z-20 flex size-10 rotate-[7deg] items-center justify-center rounded-xl bg-white text-blue-600 shadow-lg shadow-blue-900/10 sm:size-12 login-float">
              <CalendarDays size={22} strokeWidth={2} />
            </div>

            {/* Floating leaf */}
            <div className="absolute bottom-[2%] left-[1%] z-20 flex size-12 items-center justify-center rounded-full bg-white/90 text-emerald-600 shadow-md sm:size-14 login-float-slow">
              <Leaf size={29} strokeWidth={1.7} />
            </div>

            {/* Floating sparkles */}
            <Sparkles className="absolute right-[23%] top-[3%] text-blue-400 login-sparkle" size={20} />
            <Sparkles className="absolute bottom-[20%] left-[22%] text-indigo-300 login-sparkle login-delay-2" size={15} />
          </div>

          {/* Heading */}
          <div className="mx-auto mt-3 w-full max-w-[470px] login-fade-up login-delay-2">
            <h2 className="text-[1.3rem] font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Track. Apply. <span className="text-blue-600">Get Hired.</span>
            </h2>
            <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
              Organize your job search journey with ease.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
