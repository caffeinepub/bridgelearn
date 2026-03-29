import Iter "mo:core/Iter";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Bool "mo:core/Bool";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Int "mo:core/Int";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization Setup
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Data Types
  public type UserProfile = {
    name : Text;
    profileType : { #student : StudentProfile; #mentor : MentorProfile };
  };

  type StudentProfile = {
    branch : Text;
    completedModules : Nat;
  };

  type GapQuestion = {
    subject : Text;
    questionText : Text;
    options : [Text];
    correctAnswer : Text;
  };

  type LearningModule = {
    id : Nat;
    title : Text;
    subject : Text;
    moduleType : { #video; #quiz; #notes };
    contentUrl : Text;
    description : Text;
  };

  type MentorProfile = {
    expertise : Text;
    bio : Text;
    available : Bool;
  };

  type BootcampSchedule = {
    day : Text;
    topic : Text;
    description : Text;
    startTime : Time.Time;
  };

  public type QuestionAnswer = {
    questionId : Nat;
    selectedAnswer : Text;
    isCorrect : Bool;
  };

  public type MentorshipRequest = {
    studentId : Principal;
    mentorId : Principal;
    message : Text;
    accepted : Bool;
  };

  // Persistent Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let gapQuestions = Map.empty<Nat, GapQuestion>();
  let learningModules = Map.empty<Nat, LearningModule>();
  let bootcampSchedules = Map.empty<Time.Time, BootcampSchedule>();
  let studentAnswers = Map.empty<Principal, List.List<QuestionAnswer>>();
  let mentorshipRequests = Map.empty<Principal, List.List<MentorshipRequest>>();
  let moduleCompletions = Map.empty<Principal, List.List<Nat>>();

  var nextQuestionId : Nat = 0;
  var nextModuleId : Nat = 0;

  // Comparison modules
  module LearningModule {
    public func compare(m1 : LearningModule, m2 : LearningModule) : Order.Order {
      Nat.compare(m1.id, m2.id);
    };
  };

  module BootcampSchedule {
    public func compare(b1 : BootcampSchedule, b2 : BootcampSchedule) : Order.Order {
      Int.compare(b1.startTime, b2.startTime);
    };
  };

  // User Profile Management (Required by Frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin access required");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin Functions - Content Management
  public shared ({ caller }) func addGapQuestion(subject : Text, questionText : Text, options : [Text], correctAnswer : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add gap questions");
    };
    let id = nextQuestionId;
    nextQuestionId += 1;
    let question : GapQuestion = {
      subject;
      questionText;
      options;
      correctAnswer;
    };
    gapQuestions.add(id, question);
    id;
  };

  public shared ({ caller }) func addLearningModule(title : Text, subject : Text, moduleType : { #video; #quiz; #notes }, contentUrl : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add learning modules");
    };
    let id = nextModuleId;
    nextModuleId += 1;
    let learningModule : LearningModule = {
      id;
      title;
      subject;
      moduleType;
      contentUrl;
      description;
    };
    learningModules.add(id, learningModule);
    id;
  };

  public shared ({ caller }) func addBootcampSchedule(day : Text, topic : Text, description : Text, startTime : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add bootcamp schedules");
    };
    let schedule : BootcampSchedule = {
      day;
      topic;
      description;
      startTime;
    };
    bootcampSchedules.add(startTime, schedule);
  };

  public shared ({ caller }) func deleteGapQuestion(questionId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete gap questions");
    };
    gapQuestions.remove(questionId);
  };

  public shared ({ caller }) func deleteLearningModule(moduleId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete learning modules");
    };
    learningModules.remove(moduleId);
  };

  // Student Functions
  public shared ({ caller }) func submitAnswer(questionId : Nat, selectedAnswer : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only students can submit answers");
    };
    let question = switch (gapQuestions.get(questionId)) {
      case (null) { Runtime.trap("Question not found") };
      case (?q) { q };
    };
    let isCorrect = question.correctAnswer == selectedAnswer;

    let answersList = switch (studentAnswers.get(caller)) {
      case (null) { List.empty<QuestionAnswer>() };
      case (?list) { list };
    };
    let answer : QuestionAnswer = {
      questionId;
      selectedAnswer;
      isCorrect;
    };
    answersList.add(answer);
    studentAnswers.add(caller, answersList);
    isCorrect;
  };

  public shared ({ caller }) func completeModule(moduleId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only students can complete modules");
    };
    if (not learningModules.containsKey(moduleId)) {
      Runtime.trap("Module not found");
    };

    let completionsList = switch (moduleCompletions.get(caller)) {
      case (null) { List.empty<Nat>() };
      case (?list) { list };
    };

    // Check if already completed
    let alreadyCompleted = completionsList.toArray().filter(func(id : Nat) : Bool { id == moduleId }).size() > 0;
    if (not alreadyCompleted) {
      completionsList.add(moduleId);
      moduleCompletions.add(caller, completionsList);
    };
  };

  public shared ({ caller }) func requestMentorship(mentorId : Principal, message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only students can request mentorship");
    };
    
    // Verify mentor exists and is a mentor
    switch (userProfiles.get(mentorId)) {
      case (null) { Runtime.trap("Mentor does not exist") };
      case (?profile) {
        switch (profile.profileType) {
          case (#mentor(_)) { /* Valid mentor */ };
          case (#student(_)) { Runtime.trap("User is not a mentor") };
        };
      };
    };

    let requestsList = switch (mentorshipRequests.get(mentorId)) {
      case (null) { List.empty<MentorshipRequest>() };
      case (?list) { list };
    };
    let request : MentorshipRequest = {
      studentId = caller;
      mentorId;
      message;
      accepted = false;
    };
    requestsList.add(request);
    mentorshipRequests.add(mentorId, requestsList);
  };

  // Mentor Functions
  public shared ({ caller }) func acceptMentorshipRequest(studentId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only mentors can accept requests");
    };
    
    // Verify caller is a mentor
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) {
        switch (profile.profileType) {
          case (#mentor(_)) { /* Valid mentor */ };
          case (#student(_)) { Runtime.trap("Only mentors can accept requests") };
        };
      };
    };

    switch (mentorshipRequests.get(caller)) {
      case (null) { Runtime.trap("No requests found") };
      case (?requestsList) {
        let updatedRequests = requestsList.map<MentorshipRequest, MentorshipRequest>(
          func(request : MentorshipRequest) : MentorshipRequest {
            if (request.studentId == studentId) {
              {
                studentId = request.studentId;
                mentorId = request.mentorId;
                message = request.message;
                accepted = true;
              };
            } else {
              request;
            };
          }
        );
        mentorshipRequests.add(caller, updatedRequests);
      };
    };
  };

  public shared ({ caller }) func updateMentorAvailability(available : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update availability");
    };

    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) {
        switch (profile.profileType) {
          case (#mentor(mentorProfile)) {
            let updatedProfile : UserProfile = {
              name = profile.name;
              profileType = #mentor({
                expertise = mentorProfile.expertise;
                bio = mentorProfile.bio;
                available = available;
              });
            };
            userProfiles.add(caller, updatedProfile);
          };
          case (#student(_)) { Runtime.trap("Only mentors can update availability") };
        };
      };
    };
  };

  // Retrieval Functions - Public access (guests can view educational content)
  public query ({ caller }) func getAllGapQuestions() : async [GapQuestion] {
    gapQuestions.values().toArray();
  };

  public query ({ caller }) func getAllLearningModules() : async [LearningModule] {
    learningModules.values().toArray().sort();
  };

  public query ({ caller }) func getAllBootcampSchedules() : async [BootcampSchedule] {
    bootcampSchedules.values().toArray().sort();
  };

  public query ({ caller }) func getStudentAnswers(student : Principal) : async [QuestionAnswer] {
    if (caller != student and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own answers or admin access required");
    };
    switch (studentAnswers.get(student)) {
      case (null) { [] };
      case (?answersList) { answersList.toArray() };
    };
  };

  public query ({ caller }) func getMentorshipRequests(mentor : Principal) : async [MentorshipRequest] {
    if (caller != mentor and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own mentorship requests or admin access required");
    };
    switch (mentorshipRequests.get(mentor)) {
      case (null) { [] };
      case (?requestsList) { requestsList.toArray() };
    };
  };

  public query ({ caller }) func getCompletedModules(student : Principal) : async [Nat] {
    if (caller != student and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own completed modules or admin access required");
    };
    switch (moduleCompletions.get(student)) {
      case (null) { [] };
      case (?completionsList) { completionsList.toArray() };
    };
  };

  public query ({ caller }) func getStudentProgress(student : Principal) : async Nat {
    if (caller != student and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own progress or admin access required");
    };
    
    let totalModules = learningModules.size();
    if (totalModules == 0) {
      return 0;
    };

    let completedCount = switch (moduleCompletions.get(student)) {
      case (null) { 0 };
      case (?completionsList) { completionsList.size() };
    };

    (completedCount * 100) / totalModules;
  };

  // Filtering Functions - Public access
  public query ({ caller }) func filterGapQuestionsBySubject(subject : Text) : async [GapQuestion] {
    gapQuestions.values().filter(func(q : GapQuestion) : Bool { q.subject == subject }).toArray();
  };

  public query ({ caller }) func filterLearningModulesBySubject(subject : Text) : async [LearningModule] {
    learningModules.values().filter(func(m : LearningModule) : Bool { m.subject == subject }).toArray();
  };

  public query ({ caller }) func filterLearningModulesByType(moduleType : { #video; #quiz; #notes }) : async [LearningModule] {
    learningModules.values().filter(func(m : LearningModule) : Bool { m.moduleType == moduleType }).toArray();
  };

  public query ({ caller }) func getAvailableMentors() : async [Principal] {
    userProfiles.entries().filter(
      func((principal : Principal, profile : UserProfile)) : Bool {
        switch (profile.profileType) {
          case (#mentor(mentorProfile)) { mentorProfile.available };
          case (#student(_)) { false };
        };
      }
    ).map(func((principal : Principal, profile : UserProfile)) : Principal { principal }).toArray();
  };
};
