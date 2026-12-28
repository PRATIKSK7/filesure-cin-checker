import type { StateEvidenceCategory, ValidationResult } from '../../domain';
import { DiagnosticList } from './DiagnosticList';

interface ResultDetailsProps {
  readonly result: ValidationResult;
}

const STATE_EVIDENCE_LABELS: Record<StateEvidenceCategory, string> = {
  CONFIRMED_CURRENT: 'Standard CIN state/UT code',
  HISTORICAL_SECONDARY_SUPPORTED: 'Historical / transitional CIN code',
  UNVERIFIED_ALIAS: 'MCA statistical abbreviation / unverified CIN alias',
  UNRECOGNIZED: 'Unrecognized alphabetic code',
};

function DetailField({
  label,
  value,
  subvalue,
  mono = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly subvalue?: string | null;
  readonly mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-[#070e1d] px-3 py-2.5">
      <dt className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
        {label}
      </dt>
      <dd
        className={`mt-1 text-xs font-medium text-white ${
          mono ? 'font-mono break-all tabular-nums' : 'break-words'
        }`}
      >
        {value}
      </dd>
      {subvalue && (
        <dd className="mt-0.5 text-[11px] break-words text-slate-400">{subvalue}</dd>
      )}
    </div>
  );
}

/**
 * Dark-theme expanded inspector panel tailored strictly to CIN, LLPIN, or UNKNOWN records.
 */
export function ResultDetails({ result }: ResultDetailsProps) {
  if (result.identifierType === 'CIN') {
    const cinSegments = result.parsedSegments?.kind === 'CIN' ? result.parsedSegments : null;

    const listingValue =
      result.listingStatus === 'L'
        ? 'Listed (L)'
        : result.listingStatus === 'U'
          ? 'Unlisted (U)'
          : 'Invalid / not decoded';

    const industryCodeValue = result.industryCode ?? 'Invalid / not decoded';
    const industryDivisionValue = result.industryDivisionCode
      ? `Division ${result.industryDivisionCode}`
      : 'Not available';
    const industryDivisionSubvalue =
      result.industryDivisionDescription ??
      (result.industryCode === '00000'
        ? '00000 is not a standard MoSPI NIC activity code'
        : result.industryDivisionCode
          ? 'Division not present in NIC-2008 / documented NIC-2004 division table'
          : null);

    const stateValue = result.stateCode
      ? result.stateName
        ? `${result.stateCode} — ${result.stateName}`
        : `${result.stateCode} (Unrecognized code)`
      : 'Invalid / not decoded';

    const stateSubvalue = result.stateEvidenceCategory
      ? STATE_EVIDENCE_LABELS[result.stateEvidenceCategory]
      : null;

    const yearValue =
      result.incorporationYear !== null
        ? String(result.incorporationYear)
        : 'Invalid / not decoded';

    const classValue = result.companyClassification
      ? result.companyClassificationLabel
        ? `${result.companyClassification} — ${result.companyClassificationLabel}`
        : `${result.companyClassification} (Unrecognized code)`
      : 'Invalid / not decoded';

    const regNumberValue = result.registrationNumber ?? 'Invalid / not decoded';

    return (
      <div className="space-y-4">
        {cinSegments && (
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              21-character CIN positional segments
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: 'Listing [1]', val: cinSegments.listingStatus },
                { label: 'Industry [2–6]', val: cinSegments.industryCode },
                { label: 'State [7–8]', val: cinSegments.stateCode },
                { label: 'Year [9–12]', val: cinSegments.incorporationYear },
                { label: 'Class [13–15]', val: cinSegments.companyClassification },
                { label: 'Serial [16–21]', val: cinSegments.registrationNumber },
              ].map((seg) => (
                <div
                  key={seg.label}
                  className="rounded-lg border border-cyan-500/20 bg-[#070e1d] px-2.5 py-1.5"
                >
                  <div className="text-[10px] font-medium text-slate-400">{seg.label}</div>
                  <div className="font-mono text-xs font-semibold text-cyan-200 tabular-nums">
                    {seg.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="Listing status" value={listingValue} />
          <DetailField label="Five-digit industry code" value={industryCodeValue} mono />
          <DetailField
            label="Industry division"
            value={industryDivisionValue}
            subvalue={industryDivisionSubvalue}
          />
          <DetailField label="State / UT" value={stateValue} subvalue={stateSubvalue} />
          <DetailField label="Incorporation year" value={yearValue} mono />
          <DetailField label="Company classification" value={classValue} />
          <DetailField label="Six-digit registration number" value={regNumberValue} mono />
        </dl>

        <div>
          <h4 className="mb-2 text-xs font-semibold text-slate-200">Diagnostics</h4>
          <DiagnosticList diagnostics={result.diagnostics} />
        </div>
      </div>
    );
  }

  if (result.identifierType === 'LLPIN') {
    const llpinSegments =
      result.parsedSegments?.kind === 'LLPIN' ? result.parsedSegments : null;

    return (
      <div className="space-y-4">
        <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <DetailField
            label="Three-letter prefix"
            value={llpinSegments?.prefix ?? 'Invalid / not decoded'}
            mono
          />
          <DetailField
            label="Four-digit registration number"
            value={result.registrationNumber ?? 'Invalid / not decoded'}
            mono
          />
          <DetailField
            label="Canonical format"
            value={llpinSegments?.canonicalFormat ?? 'Invalid / not decoded'}
            mono
          />
        </dl>

        <p className="rounded-lg border border-slate-800 bg-[#070e1d] px-3 py-2 text-xs text-slate-400">
          LLPINs are sequential registry identifiers and do not encode state/UT, incorporation
          year, listing status, industry code, or company classification.
        </p>

        <div>
          <h4 className="mb-2 text-xs font-semibold text-slate-200">Diagnostics</h4>
          <DiagnosticList diagnostics={result.diagnostics} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <DetailField label="Original input" value={result.rawInput} mono />
        <DetailField
          label="Normalized input"
          value={result.normalizedInput || '—'}
          mono
        />
      </dl>

      <div>
        <h4 className="mb-2 text-xs font-semibold text-slate-200">
          Reason not recognized
        </h4>
        <DiagnosticList diagnostics={result.diagnostics} />
      </div>
    </div>
  );
}
