import { useEffect, useState } from "react";
import type { UserProfile } from "./backend";
import Layout from "./components/Layout";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AdminPanel from "./pages/AdminPanel";
import Bootcamp from "./pages/Bootcamp";
import Dashboard from "./pages/Dashboard";
import GapAssessment from "./pages/GapAssessment";
import LandingPage from "./pages/Landing";
import LearningPath from "./pages/LearningPath";
import Mentoring from "./pages/Mentoring";
import Onboarding from "./pages/Onboarding";

export type Page =
  | "dashboard"
  | "assessment"
  | "learning"
  | "mentoring"
  | "bootcamp"
  | "admin";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor } = useActor();
  const [page, setPage] = useState<Page>("dashboard");
  const [userProfile, setUserProfile] = useState<
    UserProfile | null | undefined
  >(undefined);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!actor || !identity) {
      setUserProfile(undefined);
      return;
    }
    setLoading(true);
    Promise.all([actor.getCallerUserProfile(), actor.isCallerAdmin()])
      .then(([profile, admin]) => {
        setUserProfile(profile ?? null);
        setIsAdmin(admin);
      })
      .catch(() => {
        setUserProfile(null);
      })
      .finally(() => setLoading(false));
  }, [actor, identity]);

  if (isInitializing || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading BridgeLearn...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <LandingPage />;
  }

  if (userProfile === null) {
    return <Onboarding actor={actor} onComplete={(p) => setUserProfile(p)} />;
  }

  if (userProfile === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Layout
      page={page}
      setPage={setPage}
      userProfile={userProfile}
      isAdmin={isAdmin}
    >
      {page === "dashboard" && (
        <Dashboard actor={actor} userProfile={userProfile} setPage={setPage} />
      )}
      {page === "assessment" && (
        <GapAssessment actor={actor} setPage={setPage} />
      )}
      {page === "learning" && <LearningPath actor={actor} />}
      {page === "mentoring" && (
        <Mentoring actor={actor} userProfile={userProfile} />
      )}
      {page === "bootcamp" && <Bootcamp actor={actor} isAdmin={isAdmin} />}
      {page === "admin" && isAdmin && <AdminPanel actor={actor} />}
    </Layout>
  );
}
