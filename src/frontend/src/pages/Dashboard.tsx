import {
  BookOpen,
  ClipboardList,
  Star,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { Page } from "../App";
import type { UserProfile, backendInterface } from "../backend";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface Props {
  actor: backendInterface | null;
  userProfile: UserProfile;
  setPage: (p: Page) => void;
}

export default function Dashboard({ actor, userProfile, setPage }: Props) {
  const { identity } = useInternetIdentity();
  const [progress, setProgress] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (!actor || !identity) return;
    const principal = identity.getPrincipal();
    Promise.all([
      actor.getStudentProgress(principal),
      actor.getCompletedModules(principal),
    ])
      .then(([prog, completed]) => {
        setProgress(Number(prog));
        setCompletedCount(completed.length);
      })
      .catch(() => {});
  }, [actor, identity]);

  const isStudent = userProfile.profileType.__kind__ === "student";

  const quickLinks = [
    {
      id: "assessment" as Page,
      icon: ClipboardList,
      label: "Gap Assessment",
      desc: "Find your knowledge gaps",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      id: "learning" as Page,
      icon: BookOpen,
      label: "Learning Path",
      desc: "Videos, quizzes & notes",
      color: "bg-purple-50 text-purple-600 border-purple-100",
    },
    {
      id: "mentoring" as Page,
      icon: Users,
      label: "Peer Mentoring",
      desc: "Get mentor guidance",
      color: "bg-green-50 text-green-600 border-green-100",
    },
    {
      id: "bootcamp" as Page,
      icon: Zap,
      label: "Foundation Bootcamp",
      desc: "One-week intensive training",
      color: "bg-orange-50 text-orange-600 border-orange-100",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-indigo-200 text-sm mb-1">Welcome back,</p>
            <h1 className="text-2xl font-bold">{userProfile.name}</h1>
            {isStudent && (
              <p className="text-indigo-200 text-sm mt-1">
                {
                  (
                    userProfile.profileType as {
                      __kind__: "student";
                      student: { branch: string; completedModules: bigint };
                    }
                  ).student.branch
                }
              </p>
            )}
            <Badge className="mt-2 bg-white/20 text-white border-white/30 capitalize">
              {userProfile.profileType.__kind__}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{progress}%</div>
            <div className="text-indigo-200 text-sm">Overall Progress</div>
          </div>
        </div>
        {isStudent && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-indigo-200 mb-1">
              <span>Learning Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="bg-white/20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      {isStudent && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{completedCount}</div>
                <div className="text-xs text-muted-foreground">
                  Modules Done
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {progress >= 50 ? "Good" : "Growing"}
                </div>
                <div className="text-xs text-muted-foreground">Performance</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {progress >= 80
                    ? "High"
                    : progress >= 40
                      ? "Medium"
                      : "Building"}
                </div>
                <div className="text-xs text-muted-foreground">Confidence</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Nav */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickLinks.map((link) => (
            <Card
              key={link.id}
              className={`border cursor-pointer hover:shadow-md transition-shadow ${link.color}`}
              onClick={() => setPage(link.id)}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-white/70 rounded-lg flex items-center justify-center">
                  <link.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold">{link.label}</div>
                  <div className="text-sm opacity-70">{link.desc}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Motivation */}
      <Card className="bg-indigo-50 border-indigo-100">
        <CardContent className="p-5">
          <p className="text-indigo-800 font-medium italic text-center">
            "Bridging gaps is not about filling what's missing, but unlocking
            what's possible."
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
