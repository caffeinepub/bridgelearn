import {
  BookOpen,
  Brain,
  FlaskConical,
  GraduationCap,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const stages = [
  {
    icon: Brain,
    label: "Empathize",
    desc: "Understand student needs & pain points",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: Target,
    label: "Define",
    desc: "Articulate the knowledge gap problem",
    color: "bg-purple-100 text-purple-700",
  },
  {
    icon: Zap,
    label: "Ideate",
    desc: "Brainstorm bridge learning solutions",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    icon: FlaskConical,
    label: "Prototype",
    desc: "Build the learning platform & bootcamp",
    color: "bg-orange-100 text-orange-700",
  },
  {
    icon: BookOpen,
    label: "Test",
    desc: "Validate with real students & mentors",
    color: "bg-green-100 text-green-700",
  },
];

const features = [
  {
    icon: BookOpen,
    title: "Bridge Learning App",
    desc: "Personalized video lessons, quizzes, and study notes tailored to your knowledge gaps.",
  },
  {
    icon: Users,
    title: "Peer Mentoring",
    desc: "Get matched with experienced mentors who guide you through challenging topics.",
  },
  {
    icon: Zap,
    title: "Foundation Bootcamp",
    desc: "Intensive one-week training covering all critical first-year subjects.",
  },
  {
    icon: Target,
    title: "Gap Assessment",
    desc: "Identify your weak areas with a diagnostic quiz and get a personalized learning path.",
  },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-7 h-7 text-indigo-400" />
          <span className="text-xl font-bold tracking-tight">BridgeLearn</span>
        </div>
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="bg-indigo-500 hover:bg-indigo-400 text-white"
        >
          {isLoggingIn ? "Connecting..." : "Get Started"}
        </Button>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 py-20 max-w-4xl mx-auto">
        <Badge className="mb-4 bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
          SDG 4: Quality Education
        </Badge>
        <h1 className="text-5xl font-extrabold leading-tight mb-4">
          Bridge Your <span className="text-indigo-400">Learning Gap</span>
        </h1>
        <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
          Designed for lateral entry students who join in the second year — get
          personalized learning paths, mentor guidance, and foundation bootcamp
          to catch up with confidence.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button
            onClick={login}
            size="lg"
            disabled={isLoggingIn}
            className="bg-indigo-500 hover:bg-indigo-400 text-white text-base px-8"
          >
            {isLoggingIn ? "Connecting..." : "Start Learning"}
          </Button>
        </div>
      </section>

      {/* Design Thinking Flow */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-2">
          Built on Design Thinking
        </h2>
        <p className="text-slate-400 text-center mb-10">
          Our platform follows the 5-stage human-centered design process
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          {stages.map((s, i) => (
            <div
              key={s.label}
              className="flex flex-col md:flex-row items-center gap-2"
            >
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 text-center w-44">
                <div
                  className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center mx-auto mb-2`}
                >
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="font-semibold text-sm">{s.label}</div>
                <div className="text-xs text-slate-400 mt-1">{s.desc}</div>
              </div>
              {i < stages.length - 1 && (
                <div className="hidden md:block text-slate-600 text-2xl">→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10">
          Everything You Need to Succeed
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-slate-800/60 border border-slate-700 rounded-xl p-6"
            >
              <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold mb-1">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center px-6 py-16">
        <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-2xl max-w-2xl mx-auto p-10">
          <h2 className="text-2xl font-bold mb-2">Ready to Bridge the Gap?</h2>
          <p className="text-slate-300 mb-6">
            "Bridging gaps is not about filling what's missing, but unlocking
            what's possible."
          </p>
          <Button
            onClick={login}
            size="lg"
            disabled={isLoggingIn}
            className="bg-indigo-500 hover:bg-indigo-400 text-white"
          >
            {isLoggingIn ? "Connecting..." : "Login with Internet Identity"}
          </Button>
        </div>
      </section>

      <footer className="text-center text-slate-500 text-sm py-8">
        BridgeLearn — Supporting Lateral Entry Students | SDG 4: Quality
        Education
      </footer>
    </div>
  );
}
