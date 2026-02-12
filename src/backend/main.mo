import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

import Nat "mo:core/Nat";

// Specify the data migration function in with-clause

actor {
  public type UserProfile = {
    name : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  let bestScores = Map.empty<Principal, Nat>();

  public query ({ caller }) func getBestScore() : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can read best score");
    };
    bestScores.get(caller);
  };

  public query ({ caller }) func getAllBestScores() : async [(Principal, Nat)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can read all best scores");
    };
    bestScores.toArray();
  };

  public query ({ caller }) func getTopTenBestScores() : async [(Principal, Nat)] {
    let topTenVec : [(Principal, Nat)] = bestScores.toArray();
    topTenVec.sliceToArray(0, Nat.min(topTenVec.size(), 10));
  };

  public shared ({ caller }) func submitScore(score : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can submit scores");
    };
    switch (bestScores.get(caller)) {
      case (?currentBest) {
        if (score > currentBest) {
          bestScores.add(caller, score);
        };
      };
      case (null) {
        bestScores.add(caller, score);
      };
    };
  };
};

