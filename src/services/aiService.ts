import { Member, AssessmentAwal, AIProfilingResult, Session, DetailedAISummary, AIProgressAnalysis } from '../types';
import { generateMockAIProfiling, generateMockSessionSummary, generateMockAIProgressAnalysis } from '../utils/aiGenerator';

export async function generateAIProfiling(member: Member, assessment: AssessmentAwal): Promise<AIProfilingResult> {
  return Promise.resolve(generateMockAIProfiling(member, assessment));
}

export async function generateSessionSummary(session: Session, member: Member): Promise<DetailedAISummary> {
  return Promise.resolve(generateMockSessionSummary(session, member));
}

export async function generateProgressAnalysis(member: Member, sessions: Session[]): Promise<AIProgressAnalysis> {
  return Promise.resolve(generateMockAIProgressAnalysis(member, sessions));
}
