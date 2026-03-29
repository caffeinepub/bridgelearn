import { GraduationCap } from "lucide-react";
import { useState } from "react";
import type { UserProfile, backendInterface } from "../backend";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

interface Props {
  actor: backendInterface | null;
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ actor, onComplete }: Props) {
  const [name, setName] = useState("");
  const [branch, setBranch] = useState("");
  const [role, setRole] = useState<"student" | "mentor">("student");
  const [expertise, setExpertise] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!actor || !name.trim()) return;
    setSaving(true);
    try {
      const profile: UserProfile =
        role === "student"
          ? {
              name,
              profileType: {
                __kind__: "student",
                student: { branch, completedModules: BigInt(0) },
              },
            }
          : {
              name,
              profileType: {
                __kind__: "mentor",
                mentor: { bio, expertise, available: true },
              },
            };
      await actor.saveCallerUserProfile(profile);
      onComplete(profile);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <GraduationCap className="w-7 h-7 text-primary" />
          </div>
          <CardTitle>Welcome to BridgeLearn</CardTitle>
          <CardDescription>
            Let's set up your profile to get started
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Full Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1"
            />
          </div>
          <div>
            <Label>I am a</Label>
            <div className="flex gap-3 mt-1">
              {(["student", "mentor"] as const).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                    role === r
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:bg-muted"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          {role === "student" && (
            <div>
              <Label>Branch / Department</Label>
              <Input
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. Computer Science"
                className="mt-1"
              />
            </div>
          )}
          {role === "mentor" && (
            <>
              <div>
                <Label>Area of Expertise</Label>
                <Input
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  placeholder="e.g. C Programming, Python"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Short Bio</Label>
                <Input
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell students about yourself"
                  className="mt-1"
                />
              </div>
            </>
          )}
          <Button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="w-full"
          >
            {saving ? "Setting up..." : "Continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
