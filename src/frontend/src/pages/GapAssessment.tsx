import { ArrowRight, CheckCircle, ClipboardList, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Page } from "../App";
import type { GapQuestion, backendInterface } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Progress } from "../components/ui/progress";

const SAMPLE_QUESTIONS: GapQuestion[] = [
  {
    subject: "C Programming",
    questionText:
      "What is the correct syntax to declare an integer variable in C?",
    options: ["int x;", "integer x;", "var x = int;", "x: int;"],
    correctAnswer: "int x;",
  },
  {
    subject: "C Programming",
    questionText: "Which header file is needed for printf() and scanf()?",
    options: ["stdlib.h", "stdio.h", "string.h", "math.h"],
    correctAnswer: "stdio.h",
  },
  {
    subject: "Python",
    questionText: "How do you create a list in Python?",
    options: [
      "list = (1,2,3)",
      "list = {1,2,3}",
      "list = [1,2,3]",
      "list = <1,2,3>",
    ],
    correctAnswer: "list = [1,2,3]",
  },
  {
    subject: "Python",
    questionText: "What is the output of print(2**3) in Python?",
    options: ["6", "8", "9", "23"],
    correctAnswer: "8",
  },
  {
    subject: "Engineering Mathematics",
    questionText: "What is the determinant of a 2x2 identity matrix?",
    options: ["0", "2", "1", "-1"],
    correctAnswer: "1",
  },
  {
    subject: "Engineering Mathematics",
    questionText: "What is the derivative of x^2?",
    options: ["x", "2x", "x^2", "2"],
    correctAnswer: "2x",
  },
  {
    subject: "Lab Skills",
    questionText: "What does LED stand for?",
    options: [
      "Light Emitting Device",
      "Light Energy Diode",
      "Light Emitting Diode",
      "Low Energy Display",
    ],
    correctAnswer: "Light Emitting Diode",
  },
  {
    subject: "Lab Skills",
    questionText: "What tool is used to measure voltage in a circuit?",
    options: ["Ammeter", "Ohmmeter", "Voltmeter", "Wattmeter"],
    correctAnswer: "Voltmeter",
  },
];

type QuizState = "intro" | "quiz" | "results";

interface Props {
  actor: backendInterface | null;
  setPage: (p: Page) => void;
}

export default function GapAssessment({ actor, setPage }: Props) {
  const [questions, setQuestions] = useState<GapQuestion[]>([]);
  const [state, setState] = useState<QuizState>("intro");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<
    { subject: string; score: number; total: number }[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!actor) return;
    actor
      .getAllGapQuestions()
      .then((qs) => {
        setQuestions(qs.length > 0 ? qs : SAMPLE_QUESTIONS);
      })
      .catch(() => setQuestions(SAMPLE_QUESTIONS));
  }, [actor]);

  const handleAnswer = (answer: string) => {
    setAnswers((prev) => ({ ...prev, [currentIdx]: answer }));
  };

  const handleNext = async () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      setLoading(true);
      const subjectMap: Record<string, { correct: number; total: number }> = {};
      for (const [i, q] of questions.entries()) {
        if (!subjectMap[q.subject])
          subjectMap[q.subject] = { correct: 0, total: 0 };
        subjectMap[q.subject].total++;
        if (answers[i] === q.correctAnswer) subjectMap[q.subject].correct++;
      }
      const res = Object.entries(subjectMap).map(
        ([subject, { correct, total }]) => ({
          subject,
          score: Math.round((correct / total) * 100),
          total,
        }),
      );
      setResults(res);
      setState("results");
      setLoading(false);
    }
  };

  if (state === "intro") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-2">
              <ClipboardList className="w-6 h-6 text-blue-600" />
            </div>
            <CardTitle>Gap Assessment Quiz</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              This assessment identifies your knowledge gaps so we can build
              your personalized learning path.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                "C Programming",
                "Python",
                "Engineering Mathematics",
                "Lab Skills",
              ].map((s) => (
                <div
                  key={s}
                  className="bg-muted rounded-lg p-3 text-sm font-medium"
                >
                  {s}
                </div>
              ))}
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-700">
              <strong>{questions.length} questions</strong> &bull; Takes about 5
              minutes &bull; No wrong answers, just diagnostics!
            </div>
            <Button onClick={() => setState("quiz")} className="w-full">
              Start Assessment <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (state === "quiz") {
    const q = questions[currentIdx];
    const selected = answers[currentIdx];
    const progressPct = Math.round((currentIdx / questions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div>
          <div className="flex justify-between text-sm text-muted-foreground mb-1">
            <span>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span>{progressPct}% complete</span>
          </div>
          <Progress value={progressPct} className="h-2" />
        </div>
        <Card>
          <CardContent className="p-6 space-y-4">
            <Badge variant="outline">{q.subject}</Badge>
            <p className="text-base font-medium">{q.questionText}</p>
            <div className="space-y-2">
              {q.options.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => handleAnswer(opt)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                    selected === opt
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <Button
              onClick={handleNext}
              disabled={!selected || loading}
              className="w-full"
            >
              {currentIdx < questions.length - 1
                ? "Next Question"
                : "See Results"}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const overall =
    results.length > 0
      ? Math.round(results.reduce((a, r) => a + r.score, 0) / results.length)
      : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Assessment Complete!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center py-4">
            <div className="text-5xl font-bold text-primary mb-1">
              {overall}%
            </div>
            <div className="text-muted-foreground">Overall Score</div>
          </div>
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.subject}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{r.subject}</span>
                  <span
                    className={
                      r.score >= 70 ? "text-green-600" : "text-orange-600"
                    }
                  >
                    {r.score}%
                  </span>
                </div>
                <Progress value={r.score} className="h-2" />
                <div className="text-xs text-muted-foreground mt-0.5">
                  {r.score >= 70 ? (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="w-3 h-3" /> Good understanding
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-orange-600">
                      <XCircle className="w-3 h-3" /> Needs improvement &mdash;
                      included in your learning path
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Button onClick={() => setPage("learning")} className="w-full">
            View Your Personalized Learning Path{" "}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
