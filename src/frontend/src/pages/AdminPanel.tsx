import { Plus, Settings, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { GapQuestion, LearningModule, backendInterface } from "../backend";
import { Variant_video_quiz_notes } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";

interface Props {
  actor: backendInterface | null;
}

export default function AdminPanel({ actor }: Props) {
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [questions, setQuestions] = useState<GapQuestion[]>([]);
  const [modForm, setModForm] = useState({
    title: "",
    subject: "",
    type: Variant_video_quiz_notes.video,
    url: "",
    desc: "",
  });
  const [qForm, setQForm] = useState({
    subject: "",
    text: "",
    opt1: "",
    opt2: "",
    opt3: "",
    opt4: "",
    correct: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!actor) return;
    actor
      .getAllLearningModules()
      .then(setModules)
      .catch(() => {});
    actor
      .getAllGapQuestions()
      .then(setQuestions)
      .catch(() => {});
  }, [actor]);

  const addModule = async () => {
    if (!actor || !modForm.title) return;
    setSaving(true);
    try {
      await actor.addLearningModule(
        modForm.title,
        modForm.subject,
        modForm.type,
        modForm.url,
        modForm.desc,
      );
      const updated = await actor.getAllLearningModules();
      setModules(updated);
      setModForm({
        title: "",
        subject: "",
        type: Variant_video_quiz_notes.video,
        url: "",
        desc: "",
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteModule = async (id: bigint) => {
    if (!actor) return;
    await actor.deleteLearningModule(id).catch(() => {});
    setModules((prev) => prev.filter((m) => m.id !== id));
  };

  const addQuestion = async () => {
    if (!actor || !qForm.text) return;
    setSaving(true);
    try {
      await actor.addGapQuestion(
        qForm.subject,
        qForm.text,
        [qForm.opt1, qForm.opt2, qForm.opt3, qForm.opt4].filter(Boolean),
        qForm.correct,
      );
      const updated = await actor.getAllGapQuestions();
      setQuestions(updated);
      setQForm({
        subject: "",
        text: "",
        opt1: "",
        opt2: "",
        opt3: "",
        opt4: "",
        correct: "",
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteQuestion = async (idx: number) => {
    if (!actor) return;
    await actor.deleteGapQuestion(BigInt(idx)).catch(() => {});
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold">Admin Panel</h1>
      </div>

      <Tabs defaultValue="modules">
        <TabsList>
          <TabsTrigger value="modules">Learning Modules</TabsTrigger>
          <TabsTrigger value="questions">Gap Questions</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4 mt-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Module</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Title</Label>
                  <Input
                    value={modForm.title}
                    onChange={(e) =>
                      setModForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Module title"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    value={modForm.subject}
                    onChange={(e) =>
                      setModForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    placeholder="e.g. Python"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Type</Label>
                  <select
                    value={modForm.type}
                    onChange={(e) =>
                      setModForm((p) => ({
                        ...p,
                        type: e.target.value as Variant_video_quiz_notes,
                      }))
                    }
                    className="mt-1 w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                  >
                    <option value={Variant_video_quiz_notes.video}>
                      Video
                    </option>
                    <option value={Variant_video_quiz_notes.quiz}>Quiz</option>
                    <option value={Variant_video_quiz_notes.notes}>
                      Notes
                    </option>
                  </select>
                </div>
                <div>
                  <Label>Content URL</Label>
                  <Input
                    value={modForm.url}
                    onChange={(e) =>
                      setModForm((p) => ({ ...p, url: e.target.value }))
                    }
                    placeholder="YouTube embed URL"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Input
                  value={modForm.desc}
                  onChange={(e) =>
                    setModForm((p) => ({ ...p, desc: e.target.value }))
                  }
                  placeholder="Short description"
                  className="mt-1"
                />
              </div>
              <Button
                onClick={addModule}
                disabled={saving || !modForm.title}
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" /> Add Module
              </Button>
            </CardContent>
          </Card>
          <div className="space-y-2">
            {modules.map((m) => (
              <Card key={m.id.toString()}>
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="flex-1">
                    <span className="font-medium text-sm">{m.title}</span>
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {m.subject}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="ml-1 text-xs capitalize"
                    >
                      {m.moduleType}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteModule(m.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="questions" className="space-y-4 mt-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Question</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Subject</Label>
                  <Input
                    value={qForm.subject}
                    onChange={(e) =>
                      setQForm((p) => ({ ...p, subject: e.target.value }))
                    }
                    placeholder="e.g. Python"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Question Text</Label>
                  <Input
                    value={qForm.text}
                    onChange={(e) =>
                      setQForm((p) => ({ ...p, text: e.target.value }))
                    }
                    placeholder="Question"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(["opt1", "opt2", "opt3", "opt4"] as const).map((k, i) => (
                  <div key={k}>
                    <Label>Option {i + 1}</Label>
                    <Input
                      value={qForm[k]}
                      onChange={(e) =>
                        setQForm((p) => ({ ...p, [k]: e.target.value }))
                      }
                      className="mt-1"
                    />
                  </div>
                ))}
              </div>
              <div>
                <Label>Correct Answer</Label>
                <Input
                  value={qForm.correct}
                  onChange={(e) =>
                    setQForm((p) => ({ ...p, correct: e.target.value }))
                  }
                  placeholder="Exact correct option text"
                  className="mt-1"
                />
              </div>
              <Button
                onClick={addQuestion}
                disabled={saving || !qForm.text}
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" /> Add Question
              </Button>
            </CardContent>
          </Card>
          <div className="space-y-2">
            {questions.map((q, i) => (
              <Card key={`q-${q.subject}-${i}`}>
                <CardContent className="p-3 flex items-start gap-3">
                  <div className="flex-1">
                    <Badge variant="secondary" className="text-xs mb-1">
                      {q.subject}
                    </Badge>
                    <p className="text-sm">{q.questionText}</p>
                    <p className="text-xs text-green-600 mt-0.5">
                      ✓ {q.correctAnswer}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteQuestion(i)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
