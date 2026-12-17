import { redirect } from 'next/navigation';

// Old roll number slip route now goes to the new Roll Number Slips page
// with Wafaq Gazette 2027 search, instead of the old external option.
export default function OldRollNumberSlipPage() {
  redirect('/roll-number-slips');
}
