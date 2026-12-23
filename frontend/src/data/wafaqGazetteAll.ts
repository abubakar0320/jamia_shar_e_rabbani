// Overwritten by scripts/download_wafaq_slips.py with 2024-2027 data.
import { wafaqGazette2027 } from './wafaqGazette2027';
export type WafaqCandidate = { year: number; rollNumber: string; name: string; fatherName: string; className: string; gender: string; session: string; slipUrl: string | null; withheld: boolean };
export const wafaqCandidatesAll: WafaqCandidate[] = wafaqGazette2027.map((c) => ({ year: 2027, rollNumber: c.rollNumber, name: c.name, fatherName: c.fatherName, className: c.className, gender: c.gender, session: c.session, slipUrl: c.slipUrl, withheld: c.withheld }));
