import {
  BookOpen,
  CheckCircle,
  ClipboardList,
  FileText,
  Play,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { LearningModule, backendInterface } from "../backend";
import { Variant_video_quiz_notes } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const SAMPLE_MODULES: LearningModule[] = [
  {
    id: BigInt(1),
    title: "Introduction to C Programming",
    subject: "C Programming",
    moduleType: Variant_video_quiz_notes.video,
    contentUrl: "https://www.youtube.com/embed/KJgsSFOSQv0",
    description: "Learn variables, data types, and basic input/output in C.",
  },
  {
    id: BigInt(2),
    title: "Python Basics - Variables & Loops",
    subject: "Python",
    moduleType: Variant_video_quiz_notes.video,
    contentUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
    description:
      "Introduction to Python programming, variables, loops and functions.",
  },
  {
    id: BigInt(3),
    title: "Engineering Mathematics - Matrices",
    subject: "Engineering Mathematics",
    moduleType: Variant_video_quiz_notes.notes,
    contentUrl: "",
    description:
      "A matrix is a rectangular array of numbers arranged in rows and columns. Matrix addition, subtraction, and multiplication are fundamental operations. The determinant of a square matrix is a scalar value. For a 2×2 matrix [[a,b],[c,d]], the determinant = ad - bc. The identity matrix I has 1s on the diagonal and 0s elsewhere.",
  },
  {
    id: BigInt(4),
    title: "Lab Skills - Circuit Basics",
    subject: "Lab Skills",
    moduleType: Variant_video_quiz_notes.notes,
    contentUrl: "",
    description:
      "A circuit is a closed loop through which electric current flows. Key components: Resistor (limits current), Capacitor (stores charge), LED (Light Emitting Diode). Ohm's Law: V = IR (Voltage = Current × Resistance). Use a Voltmeter to measure voltage, Ammeter to measure current.",
  },
  {
    id: BigInt(5),
    title: "C Programming Quiz",
    subject: "C Programming",
    moduleType: Variant_video_quiz_notes.quiz,
    contentUrl: "",
    description: "Test your understanding of C programming fundamentals.",
  },
  {
    id: BigInt(6),
    title: "Python Assessment",
    subject: "Python",
    moduleType: Variant_video_quiz_notes.quiz,
    contentUrl: "",
    description: "Assess your Python knowledge with this interactive quiz.",
  },
];

const subjectColors: Record<string, string> = {
  "C Programming": "bg-blue-100 text-blue-700",
  Python: "bg-green-100 text-green-700",
  "Engineering Mathematics": "bg-purple-100 text-purple-700",
  "Lab Skills": "bg-orange-100 text-orange-700",
};

function typeIcon(t: Variant_video_quiz_notes) {
  if (t === Variant_video_quiz_notes.video) return <Play className="w-4 h-4" />;
  if (t === Variant_video_quiz_notes.quiz)
    return <ClipboardList className="w-4 h-4" />;
  return <FileText className="w-4 h-4" />;
}

interface ModuleCardProps {
  mod: LearningModule;
  completed: boolean;
  onComplete: (id: bigint) => void;
  onOpen: (m: LearningModule) => void;
}

function ModuleCard({ mod, completed, onComplete, onOpen }: ModuleCardProps) {
  return (
    <Card className={`border transition-all ${completed ? "opacity-75" : ""}`}>
      <CardContent className="p-4 flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
            mod.moduleType === Variant_video_quiz_notes.video
              ? "bg-blue-100 text-blue-600"
              : mod.moduleType === Variant_video_quiz_notes.quiz
                ? "bg-yellow-100 text-yellow-600"
                : "bg-gray-100 text-gray-600"
          }`}
        >
          {typeIcon(mod.moduleType)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{mod.title}</span>
            {completed && (
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge
              variant="secondary"
              className={`text-xs ${subjectColors[mod.subject] ?? ""}`}
            >
              {mod.subject}
            </Badge>
            <span className="text-xs text-muted-foreground capitalize">
              {mod.moduleType}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {mod.description}
          </p>
        </div>
        <div className="flex flex-col gap-2 flex-shrink-0">
          <Button size="sm" variant="outline" onClick={() => onOpen(mod)}>
            Open
          </Button>
          {!completed && (
            <Button size="sm" onClick={() => onComplete(mod.id)}>
              Done
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface Props {
  actor: backendInterface | null;
}

export default function LearningPath({ actor }: Props) {
  const { identity } = useInternetIdentity();
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [activeModule, setActiveModule] = useState<LearningModule | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!actor) return;
    actor
      .getAllLearningModules()
      .then((ms) => {
        setModules(ms.length > 0 ? ms : SAMPLE_MODULES);
      })
      .catch(() => setModules(SAMPLE_MODULES));
    if (identity) {
      actor
        .getCompletedModules(identity.getPrincipal())
        .then((ids) => {
          setCompletedIds(new Set(ids.map((id) => id.toString())));
        })
        .catch(() => {});
    }
  }, [actor, identity]);

  const handleComplete = async (id: bigint) => {
    if (!actor) return;
    await actor.completeModule(id).catch(() => {});
    setCompletedIds((prev) => new Set([...prev, id.toString()]));
  };

  const filtered =
    activeTab === "all"
      ? modules
      : modules.filter((m) => m.moduleType === activeTab);

  if (activeModule) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Button variant="outline" onClick={() => setActiveModule(null)}>
          ← Back
        </Button>
        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-semibold">{activeModule.title}</h2>
              <Badge
                variant="secondary"
                className={`text-xs ${subjectColors[activeModule.subject] ?? ""}`}
              >
                {activeModule.subject}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {activeModule.description}
            </p>
            {activeModule.moduleType === Variant_video_quiz_notes.video &&
              activeModule.contentUrl && (
                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                  <iframe
                    src={activeModule.contentUrl}
                    className="w-full h-full"
                    allowFullScreen
                    title={activeModule.title}
                  />
                </div>
              )}
            {activeModule.moduleType === Variant_video_quiz_notes.notes && (
              <div className="bg-muted rounded-lg p-4 text-sm leading-relaxed whitespace-pre-line">
                {activeModule.description}
              </div>
            )}
            {activeModule.moduleType === Variant_video_quiz_notes.quiz && (
              <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 text-sm text-yellow-700">
                Complete the quiz in the Gap Assessment section to test this
                subject.
              </div>
            )}
            {!completedIds.has(activeModule.id.toString()) && (
              <Button
                onClick={() => {
                  handleComplete(activeModule.id);
                  setActiveModule(null);
                }}
                className="w-full"
              >
                Mark as Complete <CheckCircle className="w-4 h-4 ml-1" />
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold">Learning Path</h1>
        <Badge variant="secondary" className="ml-auto">
          {completedIds.size}/{modules.length} completed
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value={Variant_video_quiz_notes.video}>
            Videos
          </TabsTrigger>
          <TabsTrigger value={Variant_video_quiz_notes.quiz}>
            Quizzes
          </TabsTrigger>
          <TabsTrigger value={Variant_video_quiz_notes.notes}>
            Notes
          </TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab} className="space-y-3 mt-3">
          {filtered.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              No modules found.
            </p>
          ) : (
            filtered.map((mod) => (
              <ModuleCard
                key={mod.id.toString()}
                mod={mod}
                completed={completedIds.has(mod.id.toString())}
                onComplete={handleComplete}
                onOpen={setActiveModule}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
