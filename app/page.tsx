'use client';

import { useEffect, useState } from "react";
import { sleep } from '@/lib';
import { useSampleForm } from "@/hooks/useSampleForm";
import { useSignalRContext } from "@/provider/SingnalRProvider";

const DEFAULT_SIGNALR_TOPIC =
  process.env.NEXT_PUBLIC_SIGNALR_TOPIC ?? "PEPResponse";

export default function Home() {
  const {
    values,
    handleChange,
    handleSubmit,
    isSubmitting,
    error,
    lastResponse,
    latestHubMessage,
    reset,
  } = useSampleForm<{ message: string }>({ subscriptionTopic: DEFAULT_SIGNALR_TOPIC });
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const { on, isConnected, off, send } = useSignalRContext();
  const [status, setStatus] = useState<string>('');
  const isDark = theme === "dark";

  useEffect(() => {
    if (!isConnected)
      {
        setStatus('SignalR server is not connected');
        return
      };

    setStatus('SignalR server is connected');

    const handleJobStatus = async (payload: any) => {
      console.log("📢 job status received:", payload);
      await sleep(3000);
      setStatus(`✅ Response: ${JSON.stringify(payload)}`);
    };

    on("PEPResponse", handleJobStatus);
  
    return () => {
      off("PEPResponse", handleJobStatus);
    };
  }, [isConnected, on, off]);

  const rootClass = isDark
    ? "min-h-screen bg-zinc-950 px-6 py-12 font-sans text-zinc-100"
    : "min-h-screen bg-zinc-100 px-6 py-12 font-sans text-zinc-900";
  const mainClass = isDark
    ? "mx-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-zinc-900 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.75)]"
    : "mx-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_25px_50px_-12px_rgba(15,23,42,0.25)]";
  const fieldClass = isDark
    ? "w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/40"
    : "w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200";
  const labelClass = isDark
    ? "text-xs font-semibold uppercase tracking-wide text-zinc-400"
    : "text-xs font-semibold uppercase tracking-wide text-zinc-500";
  const checkboxClass = isDark
    ? "h-5 w-5 rounded border border-zinc-600 bg-zinc-900 text-emerald-500 focus:ring-emerald-500/40"
    : "h-5 w-5 rounded border border-zinc-300 bg-white text-emerald-600 focus:ring-emerald-300";
  const resetButtonClass = isDark
    ? "rounded-xl border border-zinc-600 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-zinc-500 hover:text-white focus:outline-none focus:ring-4 focus:ring-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
    : "rounded-xl border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900 focus:outline-none focus:ring-4 focus:ring-zinc-200 disabled:cursor-not-allowed disabled:opacity-60";
  const submitButtonClass =
    "rounded-xl bg-emerald-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:bg-emerald-400";
  const errorClass = isDark
    ? "rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700";
  const sectionDividerClass = isDark ? "border-t border-zinc-800" : "border-t border-zinc-200";
  const pickupLabelClass = isDark ? "text-sm font-medium text-zinc-200" : "text-sm font-medium text-zinc-700";
  const responseSectionClass = isDark
    ? "mx-10 mb-10 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
    : "mx-10 mb-10 rounded-2xl border border-zinc-200 bg-zinc-50 p-6";
  const responseHeadingClass = isDark
    ? "mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400"
    : "mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500";
  const responsePreClass = isDark
    ? "overflow-x-auto text-sm text-zinc-200"
    : "overflow-x-auto text-sm text-zinc-700";
  const toggleButtonClass = isDark
    ? "flex items-center gap-2 rounded-full border border-emerald-500 px-4 py-2 text-xs font-medium uppercase tracking-wide text-emerald-200 transition hover:bg-emerald-500/10 hover:text-emerald-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/40"
    : "flex items-center gap-2 rounded-full border border-emerald-500 px-4 py-2 text-xs font-medium uppercase tracking-wide text-emerald-600 transition hover:bg-emerald-500/10 hover:text-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-300/60";

  return (
    <div className={rootClass}>
      <main className={mainClass}>
        <form className="flex flex-col gap-12 p-10" onSubmit={handleSubmit}>
          <header
            className={`flex flex-col gap-4 border-b ${isDark ? "border-zinc-800" : "border-zinc-200"} pb-6 sm:flex-row sm:items-center sm:justify-between`}
          >
            <div className="space-y-2">
              <h1 className={`text-2xl font-semibold ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                Sender Details
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 rounded-full ${isConnected ? "bg-emerald-400" : "bg-red-500"}`}
                />
                <span className={isDark ? "text-emerald-200" : "text-emerald-700"}>
                  SignalR {isConnected ? "Connected" : "Disconnected"}
                </span>
                <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>
                  Topic: {DEFAULT_SIGNALR_TOPIC}
                </span>
              </div>
            </div>
            <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} className={toggleButtonClass}>
              {isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            </button>
          </header>

          <section className="space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
              Contact
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className={labelClass}>First Name</span>
                <input
                  className={fieldClass}
                  type="text"
                  name="firstName"
                  value={values.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  required
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Last Name</span>
                <input
                  className={fieldClass}
                  type="text"
                  name="lastName"
                  value={values.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                />
              </label>
              <label className="flex flex-col gap-2 sm:col-span-2">
                <span className={labelClass}>Phone</span>
                <input
                  className={fieldClass}
                  type="number"
                  name="phone"
                  value={values.phone}
                  onChange={handleChange}
                  placeholder="+61475668966"
                />
              </label>
              <label className="flex flex-col gap-2 sm:col-span-2">
                <span className={labelClass}>Email</span>
                <input
                  className={fieldClass}
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  placeholder="kanta@ebsbd.com"
                  required
                />
              </label>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <input
                className={checkboxClass}
                type="checkbox"
                name="requiresPickup"
                checked={values.requiresPickup}
                onChange={handleChange}
              />
              <span className={pickupLabelClass}>
                Requires Pickup
              </span>
            </div>

            <label className="flex flex-col gap-2">
              <span className={labelClass}>Authorized By</span>
              <input
                className={fieldClass}
                type="text"
                name="authorizedBy"
                value={values.authorizedBy}
                onChange={handleChange}
                placeholder="Enter authorised person's name"
              />
            </label>
          </section>

          <section className="space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
              Availability
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Available From</span>
                <input
                  className={fieldClass}
                  type="datetime-local"
                  name="availableFrom"
                  value={values.availableFrom}
                  onChange={handleChange}
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className={labelClass}>Business Closing Time</span>
                <input
                  className={fieldClass}
                  type="datetime-local"
                  name="closingTime"
                  value={values.closingTime}
                  onChange={handleChange}
                />
              </label>
            </div>

            <label className="flex flex-col gap-2">
              <span className={labelClass}>Pickup Instructions</span>
              <textarea
                className={`${fieldClass} min-h-[120px] resize-none`}
                name="pickupInstructions"
                value={values.pickupInstructions}
                onChange={handleChange}
                placeholder="Ex: example"
              />
            </label>
          </section>

          {error ? (
            <p className={errorClass}>
              {error}
            </p>
          ) : null}

          <div className={`flex flex-col gap-4 ${sectionDividerClass} pt-6 sm:flex-row sm:justify-end`}>
            <button
              className={resetButtonClass}
              type="button"
              onClick={reset}
              disabled={isSubmitting}
            >
              Reset
            </button>
            <button
              className={submitButtonClass}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>

        {latestHubMessage !== null ? (
          <section className={responseSectionClass}>
            <h2 className={responseHeadingClass}>Latest Hub Message</h2>
            <pre className={responsePreClass}>
              {JSON.stringify(latestHubMessage, null, 2)}
            </pre>
          </section>
        ) : null}

        {lastResponse ? (
          <section className={responseSectionClass}>
            <h2 className={responseHeadingClass}>
              API Response
            </h2>
            <pre className={responsePreClass}>
              {JSON.stringify(lastResponse, null, 2)}
            </pre>
          </section>
        ) : null}

        {status !== null ? (
          <section className={responseSectionClass}>
            <h2 className={responseHeadingClass}>SignalR Status</h2>
            <pre className={responsePreClass}>
              {status}
            </pre>
          </section>
        ) : null}
      </main>
    </div>
  );
}
