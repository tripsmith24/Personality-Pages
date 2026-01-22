export type AssessmentType =
  | 'working_genius'
  | 'cliftonstrengths'
  | 'big_five'
  | 'enneagram'
  | 'predictive_index'
  | 'mbti'
  | 'hogan';

export interface Profile {
  id: string;
  email: string | null;
  name: string | null;
  headline: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface Assessment {
  id: string;
  user_id: string;
  type: AssessmentType;
  raw_text: string | null;
  raw_file_url: string | null;
  parsed_data: ParsedAssessmentData | null;
  confirmed: boolean;
  created_at: string;
}

export interface ProfileSummary {
  id: string;
  user_id: string;
  content: ProfileSummaryContent;
  version: number;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string | null;
  messages: ChatMessage[];
  created_at: string;
  updated_at: string;
}

export interface GrowthPath {
  id: string;
  user_id: string;
  emphases: string[];
  practices: string[];
  experiment: string | null;
  reflection_prompt: string | null;
  created_at: string;
}

// Chat message type
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Profile summary content structure
export interface ProfileSummaryContent {
  summary: string;
  communication_conflict: string;
  decision_making: string;
  stress_depletion: string;
  blind_spots: string;
  team_needs: string;
  tired_leadership: string;
  best_fit_roles: string;
}

// Parsed assessment data types
export type ParsedAssessmentData =
  | WorkingGeniusData
  | CliftonStrengthsData
  | BigFiveData
  | EnneagramData
  | PredictiveIndexData
  | MBTIData
  | HoganData;

export interface WorkingGeniusData {
  type: 'working_genius';
  geniuses: string[];
  competencies: string[];
  frustrations: string[];
}

export interface CliftonStrengthsData {
  type: 'cliftonstrengths';
  themes: { rank: number; name: string }[];
}

export interface BigFiveData {
  type: 'big_five';
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  scale: 'percentile' | 'raw' | 'sten';
}

export interface EnneagramData {
  type: 'enneagram';
  core_type: number;
  type_name: string;
  wing: number | null;
  instinctual_variant: 'sp' | 'so' | 'sx' | null;
}

export interface PredictiveIndexData {
  type: 'predictive_index';
  a_dominance: number;
  b_extraversion: number;
  c_patience: number;
  d_formality: number;
  pattern: string | null;
}

export interface MBTIData {
  type: 'mbti';
  four_letter: string;
  extraversion_introversion: { preference: 'E' | 'I'; strength: number };
  sensing_intuition: { preference: 'S' | 'N'; strength: number };
  thinking_feeling: { preference: 'T' | 'F'; strength: number };
  judging_perceiving: { preference: 'J' | 'P'; strength: number };
}

export interface HoganData {
  type: 'hogan';
  hpi: Record<string, number>;
  hds: Record<string, number>;
  mvpi: Record<string, number>;
}

// Database types for Supabase
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'> & { created_at?: string };
        Update: Partial<Omit<Profile, 'id'>>;
      };
      assessments: {
        Row: Assessment;
        Insert: Omit<Assessment, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<Assessment, 'id' | 'user_id'>>;
      };
      profile_summaries: {
        Row: ProfileSummary;
        Insert: Omit<ProfileSummary, 'id' | 'created_at' | 'version'> & {
          id?: string;
          created_at?: string;
          version?: number;
        };
        Update: Partial<Omit<ProfileSummary, 'id' | 'user_id'>>;
      };
      conversations: {
        Row: Conversation;
        Insert: Omit<Conversation, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Conversation, 'id' | 'user_id'>>;
      };
      growth_paths: {
        Row: GrowthPath;
        Insert: Omit<GrowthPath, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<GrowthPath, 'id' | 'user_id'>>;
      };
    };
    Enums: {
      assessment_type: AssessmentType;
    };
  };
}
