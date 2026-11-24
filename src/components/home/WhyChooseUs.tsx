import { Compass, FileText, Headset, Home, Route, Scale } from "lucide-react";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

/* Full class strings per theme so Tailwind can see them. */
const themes = {
  sky: {
    card: "from-sky-500/25 via-sky-500/[0.06] border-sky-400/30 hover:border-sky-300/80 hover:shadow-[0_24px_60px_-24px_rgb(56_189_248_/_0.65)]",
    icon: "from-sky-300 via-sky-500 to-blue-600 shadow-[0_12px_30px_-8px_rgb(14_165_233_/_0.8)]",
    bar: "from-sky-300 to-blue-500",
    num: "text-sky-300",
  },
  emerald: {
    card: "from-emerald-500/25 via-emerald-500/[0.06] border-emerald-400/30 hover:border-emerald-300/80 hover:shadow-[0_24px_60px_-24px_rgb(52_211_153_/_0.6)]",
    icon: "from-emerald-300 via-emerald-500 to-green-700 shadow-[0_12px_30px_-8px_rgb(16_185_129_/_0.8)]",
    bar: "from-emerald-300 to-green-500",
    num: "text-emerald-300",
  },
  violet: {
    card: "from-violet-500/25 via-violet-500/[0.06] border-violet-400/30 hover:border-violet-300/80 hover:shadow-[0_24px_60px_-24px_rgb(167_139_250_/_0.65)]",
    icon: "from-fuchsia-400 via-violet-500 to-indigo-600 shadow-[0_12px_30px_-8px_rgb(139_92_246_/_0.8)]",
    bar: "from-fuchsia-400 to-violet-500",
    num: "text-violet-300",
  },
  amber: {
    card: "from-amber-500/25 via-amber-500/[0.06] border-amber-400/30 hover:border-amber-300/80 hover:shadow-[0_24px_60px_-24px_rgb(251_191_36_/_0.6)]",
    icon: "from-yellow-300 via-amber-500 to-orange-600 shadow-[0_12px_30px_-8px_rgb(245_158_11_/_0.8)]",
    bar: "from-yellow-300 to-orange-500",
    num: "text-amber-300",
  },
  rose: {
    card: "from-rose-500/25 via-rose-500/[0.06] border-rose-400/30 hover:border-rose-300/80 hover:shadow-[0_24px_60px_-24px_rgb(251_113_133_/_0.6)]",
    icon: "from-pink-400 via-rose-500 to-red-600 shadow-[0_12px_30px_-8px_rgb(244_63_94_/_0.8)]",
    bar: "from-pink-400 to-rose-500",
    num: "text-rose-300",
  },
  teal: {
    card: "from-teal-500/25 via-teal-500/[0.06] border-teal-400/30 hover:border-teal-300/80 hover:shadow-[0_24px_60px_-24px_rgb(45_212_191_/_0.6)]",
    icon: "from-cyan-300 via-teal-500 to-teal-700 shadow-[0_12px_30px_-8px_rgb(20_184_166_/_0.8)]",
    bar: "from-cyan-300 to-teal-500",
    num: "text-teal-300",
  },
} as const;

const items = [
  {
    Icon: Compass,
    theme: themes.sky,
    title: "Strategic Locations",
    text: "Ventures around Renigunta, the airport corridor, R. Mallavaram and Srikalahasti — areas with strong road links to Tirupati.",
  },
  {
    Icon: Home,
    theme: themes.emerald,
    title: "Residential Plot Opportunities",
    text: "A choice of plot sizes and layouts for building your home or holding as a long-term investment.",
  },
  {
    Icon: FileText,
    theme: themes.violet,
    title: "Clear Project Information",
    text: "We show the actual layout plans and approval documents we hold — no redrawn or assumed maps.",
  },
  {
    Icon: Route,
    theme: themes.amber,
    title: "Accessible Connectivity",
    text: "Layouts near NH-71, the Srikalahasti master plan road and other major routes, as shown in each project's documents.",
  },
  {
    Icon: Scale,
    theme: themes.rose,
    title: "Transparent Pricing",
    text: "Pricing for each venture is shared directly and explained clearly when you enquire.",
  },
  {
    Icon: Headset,
    theme: themes.teal,
    title: "Dedicated Customer Assistance",
    text: "Our team helps you with plot selection, site visits and questions about documentation.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white sm:py-28">
      <div className="bg-blueprint absolute inset-0 opacity-70" aria-hidden />
      <div className="absolute -left-40 top-10 size-[480px] rounded-full bg-royal-500/20 blur-3xl" aria-hidden />
      <div className="absolute -right-40 bottom-0 size-[420px] rounded-full bg-fuchsia-500/10 blur-3xl" aria-hidden />
      <div className="container-x relative">
        <SectionHeading eyebrow="Why Choose Us" tone="dark" title={<>A clearer way to <span className="text-gold-400">own land</span></>}>
          What you can expect from every conversation with our team.
        </SectionHeading>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ Icon, theme, title, text }, i) => (
            <Reveal key={title} delay={(i % 3) * 90} className="h-full">
              <div
                className={`group relative h-full overflow-hidden rounded-3xl border bg-gradient-to-br to-white/[0.02] p-7 backdrop-blur transition duration-500 hover:-translate-y-1.5 ${theme.card}`}
              >
                <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${theme.bar}`} aria-hidden />
                <span className={`absolute right-6 top-5 font-display text-5xl font-semibold opacity-25 transition group-hover:opacity-50 ${theme.num}`} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`relative flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br text-white ring-4 ring-white/10 transition duration-500 group-hover:-rotate-6 group-hover:scale-110 ${theme.icon}`}
                >
                  <Icon className="size-8" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-xl font-semibold">{title}</h3>
                <span className={`mt-3 block h-0.5 w-10 rounded-full bg-gradient-to-r transition-all duration-500 group-hover:w-20 ${theme.bar}`} aria-hidden />
                <p className="mt-4 leading-relaxed text-navy-100/80">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
