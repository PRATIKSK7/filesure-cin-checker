import { BookOpen, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { Card } from '../ui/Card';

/**
 * In-page CIN & LLPIN structural reference guide aligned with docs/VALIDATION_SPECIFICATION.md.
 */
export function FormatGuideSection() {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="text-base font-semibold text-white">
            CIN &amp; LLPIN Reference Guide
          </h2>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-300">
          Offline Specification Summary
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#070e1d] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              21-Character CIN Structure
            </h3>
            <code className="rounded border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-200">
              L62011MH2019PLC000001
            </code>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            <li>
              <strong className="text-cyan-300">Pos 1 (Listing):</strong>{' '}
              <code className="font-mono">L</code> (Listed) or{' '}
              <code className="font-mono">U</code> (Unlisted).
            </li>
            <li>
              <strong className="text-blue-300">Pos 2–6 (Industry):</strong> 5-digit NIC code
              (NIC-2008 &amp; legacy NIC-2004 2-digit divisions supported; unknown divisions emit{' '}
              <em>Needs review</em>).
            </li>
            <li>
              <strong className="text-indigo-300">Pos 7–8 (State/UT):</strong> 2-letter RoC
              jurisdiction code. Historical codes (<code className="font-mono">OR</code>,{' '}
              <code className="font-mono">UR</code>, <code className="font-mono">TG</code>,{' '}
              <code className="font-mono">DD</code>, <code className="font-mono">DN</code>) pass
              with an info note; unverified aliases (<code className="font-mono">CG</code>,{' '}
              <code className="font-mono">UK</code>, <code className="font-mono">DH</code>,{' '}
              <code className="font-mono">LA</code>, <code className="font-mono">LD</code>,{' '}
              <code className="font-mono">LH</code>, <code className="font-mono">UA</code>) emit{' '}
              <em>Needs review</em>.
            </li>
            <li>
              <strong className="text-emerald-300">Pos 9–12 (Year):</strong> 4-digit
              incorporation year (future years are <code className="font-mono">INVALID</code>;
              pre-1857 emits <em>Needs review</em>).
            </li>
            <li>
              <strong className="text-amber-300">Pos 13–15 (Class):</strong> 3-letter legal
              classification (<code className="font-mono">PTC</code>,{' '}
              <code className="font-mono">PLC</code>, <code className="font-mono">OPC</code>,{' '}
              <code className="font-mono">NPL</code>, <code className="font-mono">GOI</code>,{' '}
              <code className="font-mono">SGC</code>, <code className="font-mono">FTC</code>,{' '}
              <code className="font-mono">FLC</code>, <code className="font-mono">ULL</code>,{' '}
              <code className="font-mono">ULT</code>, <code className="font-mono">GAP</code>,{' '}
              <code className="font-mono">GAT</code>).
            </li>
            <li>
              <strong className="text-violet-300">Pos 16–21 (Serial):</strong> 6-digit ROC
              registration sequence.
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#070e1d] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                LLPIN Format (AAA-1234)
              </h3>
              <code className="rounded border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-xs text-violet-200">
                ABA-0001
              </code>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              Domestic LLPINs consist of a 3-letter prefix, a hyphen, and a 4-digit sequence.
              Unhyphenated inputs (<code className="font-mono">ABA0001</code>) are normalized to{' '}
              <code className="font-mono">ABA-0001</code> with a <em>Needs review</em> warning.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              <strong className="text-slate-200">Strict Non-Inference:</strong> LLPINs do not
              encode state, incorporation year, listing status, NIC industry code, or company
              classification.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#070e1d] p-4">
            <h3 className="text-sm font-semibold text-white">
              Validation Status Meanings
            </h3>
            <div className="mt-2.5 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Valid Format:</strong> Structural &amp; confirmed reference checks
                  passed. Does not prove active MCA registration or live legal status.
                </span>
              </div>
              <div className="flex items-start gap-2 text-amber-300">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Needs Review:</strong> Syntactically plausible, but contains warnings
                  (unverified state/class/NIC code, whitespace cleaned, unhyphenated LLPIN, or
                  duplicate).
                </span>
              </div>
              <div className="flex items-start gap-2 text-rose-300">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Invalid:</strong> Structural length/character error, future year, or
                  out-of-scope foreign identifier.
                </span>
              </div>
            </div>
            <p className="mt-3 border-t border-slate-800 pt-2.5 text-[11px] leading-relaxed text-slate-400">
              <strong className="text-slate-300">Reference Evidence Tiers:</strong> 33 current CIN
              state codes and MoSPI NIC-2008/2004 divisions are distinguished from
              secondary-supported historical codes (<code className="font-mono">OR</code>,{' '}
              <code className="font-mono">UR</code>, <code className="font-mono">TG</code>,{' '}
              <code className="font-mono">DD</code>, <code className="font-mono">DN</code>) and
              unverified statistical/secondary aliases (<code className="font-mono">CG</code>,{' '}
              <code className="font-mono">UK</code>, <code className="font-mono">DH</code>,{' '}
              <code className="font-mono">LA</code>, <code className="font-mono">LD</code>,{' '}
              <code className="font-mono">LH</code>, <code className="font-mono">UA</code>).
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
