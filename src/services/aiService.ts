/**
 * @deprecated Legacy local AI mock service.
 *
 * Do not import this service in production UI flows.
 * Final AI Profiling and AI Session Summary use backend APIs.
 * AI Progress remains local simulation until Backend AI Progress Analysis is implemented.
 */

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
