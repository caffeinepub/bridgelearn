import { Clock, Plus, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { BootcampSchedule, backendInterface } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

const SAMPLE_SCHEDULE: BootcampSchedule[] = [
  {
    day: "Day 1 (Monday)",
    topic: "C Programming Fundamentals",
    description:
      "Variables, data types, operators, input/output, and basic programs.",
    startTime: BigInt(9),
  },
  {
    day: "Day 2 (Tuesday)",
    topic: "Python Basics",
    description:
      "Python syntax, variables, loops, functions, and simple scripts.",
    startTime: BigInt(9),
  },
  {
    day: "Day 3 (Wednesday)",
    topic: "Engineering Mathematics",
    description:
      "Matrices, determinants, integration basics, and problem solving.",
    startTime: BigInt(9),
  },
  {
    day: "Day 4 (Thursday)",
    topic: "Electronics & Lab Skills",
    description:
      "Circuit components, Ohm's law, breadboard usage, and lab safety.",
    startTime: BigInt(9),
  },
  {
    day: "Day 5 (Friday)",
    topic: "Review & Assessment",
    description:
      "Comprehensive review of all topics with Q&A and confidence-building session.",
    startTime: BigInt(9),
  },
];

const dayColors = [
  "border-l-blue-500",
  "border-l-green-500",
  "border-l-purple-500",
  "border-l-orange-500",
  "border-l-indigo-500",
];

interface Props {
  actor: backendInterface | null;
  isAdmin: boolean;
}

export default function Bootcamp({ actor, isAdmin }: Props) {
  const [schedule, setSchedule] = useState<BootcampSchedule[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    day: "",
    topic: "",
    description: "",
    startTime: "9",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!actor) return;
    actor
      .getAllBootcampSchedules()
      .then((s) => {
        setSchedule(s.length > 0 ? s : SAMPLE_SCHEDULE);
      })
      .catch(() => setSchedule(SAMPLE_SCHEDULE));
  }, [actor]);

  const handleAdd = async () => {
    if (!actor || !form.day || !form.topic) return;
    setSaving(true);
    try {
      await actor.addBootcampSchedule(
        form.day,
        form.topic,
        form.description,
        BigInt(Number(form.startTime)),
      );
      const updated = await actor.getAllBootcampSchedules();
      setSchedule(updated);
      setAddOpen(false);
      setForm({ day: "", topic: "", description: "", startTime: "9" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Zap className="w-5 h-5 text-orange-500" />
        <h1 className="text-xl font-bold">Foundation Bootcamp</h1>
        {isAdmin && (
          <Button
            size="sm"
            className="ml-auto"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" /> Add Session
          </Button>
        )}
      </div>

      <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
        <p className="text-orange-800 text-sm font-medium">
          One-Week Foundation Bootcamp
        </p>
        <p className="text-orange-600 text-sm mt-1">
          Intensive training covering all key first-year subjects to bridge your
          knowledge gap quickly.
        </p>
      </div>

      <div className="space-y-3">
        {schedule.map((item, i) => (
          <Card
            key={item.day}
            className={`border-l-4 ${dayColors[i % dayColors.length]}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-xs font-bold text-orange-600 flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{item.topic}</span>
                    <Badge variant="outline" className="text-xs">
                      {item.day}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {item.description}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{Number(item.startTime)}:00 AM</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Bootcamp Session</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label>Day</Label>
              <Input
                value={form.day}
                onChange={(e) =>
                  setForm((p) => ({ ...p, day: e.target.value }))
                }
                placeholder="e.g. Day 1 (Monday)"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Topic</Label>
              <Input
                value={form.topic}
                onChange={(e) =>
                  setForm((p) => ({ ...p, topic: e.target.value }))
                }
                placeholder="Session topic"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="What will be covered"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Start Hour (24h)</Label>
              <Input
                type="number"
                value={form.startTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, startTime: e.target.value }))
                }
                min="6"
                max="20"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={saving}>
              {saving ? "Saving..." : "Add Session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
