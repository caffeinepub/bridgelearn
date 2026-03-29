import type { Principal } from "@icp-sdk/core/principal";
import { CheckCircle, Users } from "lucide-react";
import { useEffect, useState } from "react";
import type {
  MentorshipRequest,
  UserProfile,
  backendInterface,
} from "../backend";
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
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const SAMPLE_MENTORS = [
  {
    key: "m1",
    name: "Priya Sharma",
    expertise: "C Programming, Python",
    bio: "3rd year CSE student with strong programming background.",
  },
  {
    key: "m2",
    name: "Rahul Verma",
    expertise: "Engineering Mathematics",
    bio: "Top scorer in Mathematics, happy to help with calculus and matrices.",
  },
  {
    key: "m3",
    name: "Anita Nair",
    expertise: "Lab Skills, Electronics",
    bio: "Electronics enthusiast, experienced with circuit lab experiments.",
  },
];

interface Props {
  actor: backendInterface | null;
  userProfile: UserProfile;
}

export default function Mentoring({ actor, userProfile }: Props) {
  const { identity } = useInternetIdentity();
  const [availableMentors, setAvailableMentors] = useState<Principal[]>([]);
  const [mentorProfiles, setMentorProfiles] = useState<
    Record<string, { name: string; expertise: string; bio: string }>
  >({});
  const [myRequests, setMyRequests] = useState<MentorshipRequest[]>([]);
  const [requestDialog, setRequestDialog] = useState<{
    mentorId: Principal | null;
    open: boolean;
  }>({ mentorId: null, open: false });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const isMentor = userProfile.profileType.__kind__ === "mentor";

  useEffect(() => {
    if (!actor) return;
    actor
      .getAvailableMentors()
      .then((mentors) => {
        setAvailableMentors(mentors);
        for (const m of mentors) {
          actor
            .getUserProfile(m)
            .then((profile) => {
              if (profile && profile.profileType.__kind__ === "mentor") {
                const { bio, expertise } = profile.profileType.mentor;
                setMentorProfiles((prev) => ({
                  ...prev,
                  [m.toString()]: { name: profile.name, expertise, bio },
                }));
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    if (isMentor && identity) {
      actor
        .getMentorshipRequests(identity.getPrincipal())
        .then(setMyRequests)
        .catch(() => {});
    }
  }, [actor, identity, isMentor]);

  const handleRequest = async () => {
    if (!actor || !requestDialog.mentorId) return;
    setSending(true);
    try {
      await actor.requestMentorship(requestDialog.mentorId, message);
      setRequestDialog({ mentorId: null, open: false });
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  const handleAccept = async (studentId: Principal) => {
    if (!actor) return;
    await actor.acceptMentorshipRequest(studentId).catch(() => {});
    setMyRequests((prev) =>
      prev.map((r) =>
        r.studentId.toString() === studentId.toString()
          ? { ...r, accepted: true }
          : r,
      ),
    );
  };

  if (!isMentor) {
    const displayMentors =
      availableMentors.length > 0
        ? availableMentors.map((m) => ({
            key: m.toString(),
            principal: m,
            ...(mentorProfiles[m.toString()] ?? {
              name: `${m.toString().slice(0, 12)}...`,
              expertise: "Various",
              bio: "",
            }),
          }))
        : SAMPLE_MENTORS.map((m) => ({
            ...m,
            principal: null as unknown as Principal,
          }));

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold">Peer Mentoring</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Connect with experienced mentors who can guide you through challenging
          topics.
        </p>
        <div className="space-y-3">
          {displayMentors.map((mentor) => (
            <Card key={mentor.key}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-lg font-bold text-indigo-600 flex-shrink-0">
                  {mentor.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{mentor.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {mentor.bio}
                  </div>
                  <Badge variant="secondary" className="mt-1 text-xs">
                    {mentor.expertise}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  onClick={() =>
                    mentor.principal &&
                    setRequestDialog({ mentorId: mentor.principal, open: true })
                  }
                  disabled={!mentor.principal}
                >
                  Request
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog
          open={requestDialog.open}
          onOpenChange={(open) =>
            setRequestDialog((prev) => ({ ...prev, open }))
          }
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Mentorship</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <p className="text-sm text-muted-foreground">
                Write a short message explaining what you need help with.
              </p>
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="I need help with C pointers and arrays..."
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() =>
                  setRequestDialog({ mentorId: null, open: false })
                }
              >
                Cancel
              </Button>
              <Button
                onClick={handleRequest}
                disabled={sending || !message.trim()}
              >
                {sending ? "Sending..." : "Send Request"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold">My Mentorship Requests</h1>
      </div>
      {myRequests.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No mentorship requests yet.
          </CardContent>
        </Card>
      ) : (
        myRequests.map((req) => (
          <Card key={`${req.studentId.toString()}-${req.mentorId.toString()}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium text-sm">
                    {req.studentId.toString().slice(0, 20)}...
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {req.message}
                  </div>
                </div>
                {req.accepted ? (
                  <Badge className="bg-green-100 text-green-700 border-green-200">
                    <CheckCircle className="w-3 h-3 mr-1" /> Accepted
                  </Badge>
                ) : (
                  <Button size="sm" onClick={() => handleAccept(req.studentId)}>
                    Accept
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
