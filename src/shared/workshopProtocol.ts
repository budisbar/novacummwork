import type { FinalOptionId, WellBeingStats } from '../data/storyData';

export type RoomPhase = 'lobby' | 'watching' | 'voting' | 'consequence' | 'ending';
export type ChoiceId = 'option1' | 'option2';
export type ClientRole = 'host' | 'audience';
export type FinalQuestionStage = 'hidden' | 'voting' | 'results' | 'reveal';

export interface DecisionRecord {
  sceneId: string;
  sceneTitle: string;
  choiceLabel: string;
  tone: 'overwork' | 'rest';
  voteCounts: { option1: number; option2: number };
}

export interface VoteResolution {
  choiceId: ChoiceId;
  voteCounts: { option1: number; option2: number };
  wasTie: boolean;
  manualOverride: boolean;
}

export interface FinalVoteCounts {
  option1: number;
  option2: number;
  option3: number;
}

export interface AudienceParticipant {
  clientId: string;
  avatarId: string;
  currentVote: ChoiceId | null;
  currentFinalVote: FinalOptionId | null;
}

export interface RoomSnapshot {
  roomCode: string;
  phase: RoomPhase;
  currentNodeId: string;
  stats: WellBeingStats;
  history: DecisionRecord[];
  audienceCount: number;
  participants: AudienceParticipant[];
  myAvatarId: string;
  votes: { option1: number; option2: number };
  totalVotes: number;
  votingEndsAt: number | null;
  votingDurationSec: number;
  lastResolution: VoteResolution | null;
  myVote: ChoiceId | null;
  finalQuestionStage: FinalQuestionStage;
  finalVotes: FinalVoteCounts;
  totalFinalVotes: number;
  myFinalVote: FinalOptionId | null;
  finalVotingEndsAt: number | null;
  finalVotingDurationSec: number;
  serverNow: number;
}

export type ClientMessage =
  | { type: 'host:start' }
  | { type: 'host:open_voting'; durationSec?: number }
  | { type: 'host:extend_voting'; extraSec?: number }
  | { type: 'host:close_voting'; fallbackChoice?: ChoiceId }
  | { type: 'host:manual_choose'; choiceId: ChoiceId }
  | { type: 'host:next_scene' }
  | { type: 'host:open_final_vote'; durationSec?: number }
  | { type: 'host:close_final_vote' }
  | { type: 'host:reveal_final_answer' }
  | { type: 'host:back_to_ending' }
  | { type: 'host:restart'; toLobby?: boolean }
  | { type: 'audience:vote'; choiceId: ChoiceId }
  | { type: 'audience:final_vote'; optionId: FinalOptionId }
  | { type: 'audience:avatar'; avatarId: string };

export type ServerMessage =
  | { type: 'room:state'; state: RoomSnapshot }
  | { type: 'error'; message: string };
