/**
 * @deprecated Legacy local AI mock service.
 *
 * Do not import this service in production UI flows.
 * Final AI Profiling and AI Session Summary use backend APIs.
 * AI Progress now uses backend aiProgressService.ts.
 */

import { Member, AssessmentAwal, AIProfilingResult, Session, DetailedAISummary } from '../types';
import { generateMockAIProfiling, generateMockSessionSummary } from '../utils/aiGenerator';

export async function generateAIProfiling(member: Member, assessment: AssessmentAwal): Promise<AIProfilingResult> {
  return Promise.resolve(generateMockAIProfiling(member, assessment));
}

export async function generateSessionSummary(session: Session, member: Member): Promise<DetailedAISummary> {
  return Promise.resolve(generateMockSessionSummary(session, member));
}

