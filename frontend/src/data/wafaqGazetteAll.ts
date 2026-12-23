// Overwritten by scripts/download_wafaq_slips.py with 2024-2027 data.
import { wafaqGazette2027 } from './wafaqGazette2027';
export type WafaqCandidate = { year: number; rollNumber: string; candidateName: string; fatherName: string; gender: string; academicSession: string; affiliationNumber: string; program: string; slipUrl: string | null };
export const wafaqCandidatesAll: WafaqCandidate[] = wafaqGazette2027.map((c) => ({ year: 2027, ...c }));
