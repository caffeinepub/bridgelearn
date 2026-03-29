import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BootcampSchedule {
    day: string;
    startTime: Time;
    topic: string;
    description: string;
}
export interface MentorProfile {
    bio: string;
    available: boolean;
    expertise: string;
}
export interface StudentProfile {
    branch: string;
    completedModules: bigint;
}
export type Time = bigint;
export interface MentorshipRequest {
    studentId: Principal;
    message: string;
    accepted: boolean;
    mentorId: Principal;
}
export interface LearningModule {
    id: bigint;
    title: string;
    subject: string;
    moduleType: Variant_video_quiz_notes;
    contentUrl: string;
    description: string;
}
export interface GapQuestion {
    subject: string;
    correctAnswer: string;
    questionText: string;
    options: Array<string>;
}
export interface UserProfile {
    name: string;
    profileType: {
        __kind__: "mentor";
        mentor: MentorProfile;
    } | {
        __kind__: "student";
        student: StudentProfile;
    };
}
export interface QuestionAnswer {
    isCorrect: boolean;
    questionId: bigint;
    selectedAnswer: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_video_quiz_notes {
    video = "video",
    quiz = "quiz",
    notes = "notes"
}
export interface backendInterface {
    acceptMentorshipRequest(studentId: Principal): Promise<void>;
    addBootcampSchedule(day: string, topic: string, description: string, startTime: Time): Promise<void>;
    addGapQuestion(subject: string, questionText: string, options: Array<string>, correctAnswer: string): Promise<bigint>;
    addLearningModule(title: string, subject: string, moduleType: Variant_video_quiz_notes, contentUrl: string, description: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeModule(moduleId: bigint): Promise<void>;
    deleteGapQuestion(questionId: bigint): Promise<void>;
    deleteLearningModule(moduleId: bigint): Promise<void>;
    filterGapQuestionsBySubject(subject: string): Promise<Array<GapQuestion>>;
    filterLearningModulesBySubject(subject: string): Promise<Array<LearningModule>>;
    filterLearningModulesByType(moduleType: Variant_video_quiz_notes): Promise<Array<LearningModule>>;
    getAllBootcampSchedules(): Promise<Array<BootcampSchedule>>;
    getAllGapQuestions(): Promise<Array<GapQuestion>>;
    getAllLearningModules(): Promise<Array<LearningModule>>;
    getAvailableMentors(): Promise<Array<Principal>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedModules(student: Principal): Promise<Array<bigint>>;
    getMentorshipRequests(mentor: Principal): Promise<Array<MentorshipRequest>>;
    getStudentAnswers(student: Principal): Promise<Array<QuestionAnswer>>;
    getStudentProgress(student: Principal): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    requestMentorship(mentorId: Principal, message: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitAnswer(questionId: bigint, selectedAnswer: string): Promise<boolean>;
    updateMentorAvailability(available: boolean): Promise<void>;
}
