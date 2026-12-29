# CIN Checker Project Plan (1)

**Curated conversation record**  
**Focus:** Project Brief, Research and Validation Planning  
**Source:** User-provided PDF print capture  

## You said

CIN checker
Thank you for applying to FileSure. This is your take-home
project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian
company and LLP: master data, directors, financials, filings and
the original MCA documents. A small team builds it with the best
AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything
you like. We are not testing whether you can work without AI. We
are testing how well you work with it: how you prompt it, how you
check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from
the Send your work tab by Thursday, 31 December at 11:59 pm
India time.
The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity
Number (CIN), for example L17110MH1973PLC019786. Every LLP
has an LLPIN, for example AAA-1234. Build a web page where
someone pastes a list of CINs and LLPINs, one per line, and gets
back what each one means:
Valid or not (and if not, exactly what is wrong)
Company or LLP
Listed or unlisted
State
Year of incorporation
Company type (public, private, one-person company,
government company, …)
Research the CIN format yourself. Then put the page online on
any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system
architecture 20, functionality 20, presentation 15 and design 10.
We use automated checks and AI to assess submissions and

rank qualified projects for interview slots. Design it as if it were
going live on filesure.in tomorrow, for CAs, lawyers and business
owners. We will judge:
How clear and pleasant it is to use, the first time, with no
instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
1. Live link to the page. It must open for anyone, without
signing in.
2. Code repository. A public GitHub link, with all your code
pushed.
3. Your full AI chats. Every conversation you had with AI for
this task, unedited. We read them to see how you prompt.
For Claude.ai or ChatGPT, share links to the chats, and
also save each chat as a Markdown file (.md) in a folder
named ai-chats in your repository. Use a chat-export
browser extension: it saves the whole chat as Markdown in
one click. We need Markdown, not PDF or screenshots.
Open the file and check it shows your own messages in
full. Donʼt ask the AI to write out the chat for you: that is a
rewrite, not the chat. We canʼt always open share links,
and a chat we canʼt read counts as not sent. For Claude
Code, Cursor or another editor, export the chat history
into that same folder.
4. A video where you show us your project, as you would in
a live interview. About 5 minutes, 10 at most. How to make
it is just below.
Without the AI chats and the video, the project is not
reviewed.
The video: show us your project, as you
would in a live interview
Imagine we are sitting across from you and we say, “Show us
what you built.” Share your screen, turn your camera on, and talk
us through it. About 5 minutes is enough, 10 at most.

---

## You said

Searched mca.gov.in for "Corporate Identity Number" OR "CIN"
21 digits structure listing state year classification
Searched MCA "Corporate Identity Number" CIN structure state
codes company classification PTC PLC OPC NPL GOI SGC FTC
FLC ULL
Searched MCA LLPIN "Limited Liability Partnership Identification
Number" format FLLPIN structure India
Searched MCA CIN NIC code 2004 or 2008 5 digit industry code
list mca.gov.in
Searched "CIN" state code list India MCA "TS" "TG" "OR" "OD"
"CT" "CG" "UK" "UA" "DN" "DD" "LD" "LA"
Searched MCA CIN "company type" OR "category" 3 letter code
"FTC" "FLC" "ULL" "ULT" "GAP" "GAT" "NPL" "OPC" "GOI"
"SGC"
Searched "FLLPIN" format example MCA India "F0" OR "F-" OR 6
digit
Searched MCA "NIC 2004" vs "NIC 2008" CIN 5 digit industry
code "74999" OR "72900" OR "00000"
Searched "State Code" CIN MCA list all states "AN" "AR" "AS"
"BR" "CH" "PY" "TR" "SK" "MZ" "MN" "ML" "NL" "DH"
Searched MCA CIN oldest company incorporation year 1857
1860 1913 registration number leading zero 000001
Searched "Company Type" OR "Company Category" CIN 21 digit
"NPL" "GOI" "SGC" "FTC" "FLC" "ULL" "ULT" "GAP" "GAT"
"OPC" other codes
Searched "UR" "UA" "UK" Uttarakhand CIN MCA state code
Searching NIC 2008 divisions list 01 to 99 MoSPI India
Searching "National Industrial Classification" 2008 sections
divisions "01" "99" MoSPI
Searched "UT" "UR" "CT" "CG" "OR" "OD" "TS" "TG" "DH"
"DD" "DN" CIN state code MCA table
Searched "LLPIN" "ACA-" OR "ABB-" OR "ABA-" OR "7
character" MCA format India
Searched MCA ROC codes Mumbai Pune Chennai Coimbatore
Ernakulam Ahmedabad Delhi CIN state code
Searched "ANDHRA PRADESH" "AP" "CHANDIGARH" "CH"
"CHHATTISGARH" "CT" "UTTARAKHAND" "UR" CIN state code
list
Created VALIDATION_SPECIFICATION.md
I have completed Phase 2 research and created
[VALIDATION_SPECIFICATION.md]
(file:///Users/pratikskanoj/filesure-cin-

checker/docs/VALIDATION_SPECIFICATION.md) with **no other
files created, no dependencies installed, and no application code
written**.
### Summary of Findings & Specification
- **Verified Official / Well-Established MCA Rules Documented:**
- **CIN (21-character positional anatomy):** [L|U] listing
status (index 0), 5-digit NIC industry code (1..5), 2-letter
State/UT ROC jurisdiction code (6..7 — noting state-level rather
than city-level ROC encoding, e.g., Mumbai & Pune both use MH),
4-digit incorporation year (8..11, historical records back to
1857), 3-letter company classification (12..14: PTC, PLC, OPC, 
NPL, GOI, SGC, FTC, FLC, ULL, ULT, GAP, GAT), and 6-digit
sequential ROC registration number (15..20, leading zeros
valid).
- **NIC-2004 vs. NIC-2008 Coexistence:** Legacy CINs retain
historical NIC-2004 codes (e.g., 74999, 72900), while newer
filings use NIC-2008; 00000 appears occasionally in migrated
legacy records.
- **State/UT Transition Pairs:** Verified dual/legacy MCA codes
including TS/TG (Telangana), OD/OR (Odisha), UT/UR
(Uttarakhand), CT (Chhattisgarh), DD/DN/DH (Daman & Diu /
Dadra & Nagar Haveli), and LA (Ladakh).
- **LLPIN:** Canonical AAA-1234 format (3 uppercase letters,
hyphen, 4 digits) advancing sequentially (AA*, AB*, AC*, ...),
strictly encoding **no** state, year, listing status, industry, or
classification.
- **Out-of-Scope Foreign IDs:** FCRN / FLLPIN (F-prefixed
identifiers) explicitly distinguished so they are not misclassified.
- **Uncertain Assumptions / Policy Decisions Requiring Your
Sign-Off (Section 8 of [VALIDATION_SPECIFICATION.md]
(file:///Users/pratikskanoj/filesure-cin-
checker/docs/VALIDATION_SPECIFICATION.md)):**
1. **Lowercase normalization:** Treat as Valid format
(silently uppercased) vs. Check. *(Recommended: Valid 
format, reserving Check for internal spaces and missing LLPIN
hyphens.)*
2. **Legacy state codes (OR, UR, TG, DD, DN, DH):** Accept as 
Valid format with an explanatory note vs. flag all as Check
(while keeping unconfirmed aliases CG, UK, UA as Check).
3. **Batch duplicates:** Mark 2nd+ occurrences as Check + 
Duplicates filter chip vs. keep Valid format with 
isDuplicate badge only.

---

## ChatGPT said

4. **NIC lookup granularity:** Embed verified 2-digit NIC-2008
+ NIC-2004 Division labels (to avoid false rejections on historical
CINs and keep bundle size minimal).
5. **Sample batch button:** Use explicitly labeled synthetic
structural test strings rather than real or fabricated company
records.
Let me know your preferences on Section 8 and confirm when
you are ready to proceed to Phase 3 (scaffolding &
implementation).

---

## You said

Analyzed VALIDATION_SPECIFICATION.md:L1-257
Searched mca.gov.in for "Corporate Identity Number" 21 digit
listing industry state year PTC PLC
Searched mca.gov.in for "LLPIN" OR "FLLPIN" "Limited Liability
Partnership Identification Number" Form FiLLiP Form 27
Searched mospi.gov.in for "NIC 2008" "NIC 2004" "NIC 2025"
National Industrial Classification
Searched mca.gov.in for "ROC" state code "TS" "TG" "OD" "OR"
"UT" "UR" "CT" "DH" "DD" "DN" "LA"
Searched site:mca.gov.in "Corporate Identity Number" OR "CIN"
21 digit OR "Listing" OR "PTC" OR "PLC"
Searched site:mca.gov.in "LLPIN" OR "FLLPIN" OR "FCRN" OR
"FiLLiP"
Searched site:pib.gov.in "NIC 2025" OR "NIC-2025" OR "NIC
2008" MoSPI
Searched site:mca.gov.in "One Person Company" "2014" OR
"Companies Act, 2013" OR "LLP Act, 2008"
Searched "https://www.mca.gov.in" CIN OR "Corporate Identity
Number" OR "Master Data" OR "ROC" URL
Searched "https://www.mca.gov.in" LLPIN OR "Form FiLLiP" OR
Pasted text.txt
Document

"Form 27" OR "LLP Act" URL
Searched "https://www.pib.gov.in" "NIC 2025" OR "NIC-2025"
PRID MoSPI URL
Searched "https://www.mospi.gov.in" "nic-2008" OR "nic_2008"
OR "nic-2004" PDF URL
Searched "https://www.mca.gov.in/content/mca" "CIN" OR
"Corporate Identity Number" OR "Find CIN" OR "SPICe" URL
Searched "https://www.mca.gov.in" "Section 12" "CIN" OR
"Section 2(62)" "One Person Company" OR "Companies Act,
2013" URL
Searched "https://www.mca.gov.in" "Registrar of Companies"
ROC list OR "State" URL
Searched "https://www.mospi.gov.in" "nic_2004" OR "NIC 2004"
OR "nic2004" PDF URL
Searched "https://www.data.gov.in" "Company Master Data"
"Registrar of Companies" MCA CIN URL
Searched "https://www.indiacode.nic.in" "Companies Act, 2013"
OR "Limited Liability Partnership Act, 2008" URL
Searched "https://www.mca.gov.in" "Find CIN" OR "CIN"
instruction kit PDF OR FAQ URL
Searched "https://www.mca.gov.in" "Registrar of Companies"
contact list OR jurisdiction URL
Searched "https://www.icsi.edu" "Corporate Identity Number" OR
"CIN" 21 digit PTC PLC NPL GOI SGC
Searched "https://www.mca.gov.in" "Corporate Identity Number"
PDF OR "LLPIN" PDF
Edited VALIDATION_SPECIFICATION.md
Ran verify workspace contents
I have completed the Phase 2.1 audit and updated
[VALIDATION_SPECIFICATION.md]
(file:///Users/pratikskanoj/filesure-cin-
checker/docs/VALIDATION_SPECIFICATION.md) directly,
removing all earlier contradictions rather than appending patch
notes.
---
### 1. Exactly What Was Corrected
- **Resolved Lowercase Contradiction:** Removed 
INPUT_LOWERCASE_NORMALIZED from the WARNING/CHECK
catalog and moved it to INFO (LOWERCASE_NORMALIZED).
Uppercase normalization occurs internally while preserving 
rawInput untouched; lowercase alone never downgrades a

result to CHECK.
- **Resolved State/ROC Code Contradiction & Over-Strict 
INVALID Rule:**
- Removed the conflict where OR, UR, TG, DD, DN, DH
were simultaneously listed as VALID_FORMAT in Section 4.2 and 
WARNING -> CHECK in Section 7.2.
- Confirmed historical codes (OR, UR, TG, DD, DN) remain 
VALID_FORMAT with an INFO note
(CIN_HISTORICAL_STATE_CODE).
- Moved unconfirmed/ambiguous aliases (CG, UK, UA, DH, 
LH) to CHECK (CIN_AMBIGUOUS_STATE_CODE).
- Changed unrecognized alphabetic [A-Z]{2} state codes
from ERROR (INVALID) to WARNING (CHECK via 
CIN_UNRECOGNIZED_STATE_CODE), because MCA does not
publish an official closed 2-letter enum. Only malformed non-
alphabetic segments (![A-Z]{2}) produce INVALID.
- **Resolved Company Classification Over-Strictness:** Changed
unrecognized alphabetic [A-Z]{3} classification codes from 
ERROR (INVALID) to WARNING (CHECK via 
CIN_UNRECOGNIZED_CLASSIFICATION), because the 12-code
enumeration is secondary-source supported rather than
established by an official closed MCA enum. Only malformed
non-alphabetic segments (![A-Z]{3}) produce INVALID.
- **Resolved Batch Duplicate Policy:** Standardized that the
**1st occurrence** retains its individual status, **2nd+
occurrences** become CHECK
(BATCH_DUPLICATE_IDENTIFIER) unless already INVALID,
and duplicate metadata (isDuplicate, duplicateCount, 
occurrenceIndex) is exposed separately across all matching
rows.
- **Resolved Incorporation Year Lower Bound:** Replaced the
hard ERROR (< 1850) with CHECK
(CIN_PRE_1857_OR_ANOMALOUS_YEAR for < 1857, and INFO
for 1857–1912), while keeping year > new 
Date().getFullYear() dynamically evaluated as ERROR
(CIN_FUTURE_YEAR).
- **Clarified Normalization & Punctuation Handling:** Specified
that only leading/trailing whitespace, invisible Unicode formatting
chars, and internal ASCII spaces (INPUT_WHITESPACE_CLEANED
→ CHECK) are stripped; arbitrary punctuation (., ,, /, _, ;) is
never silently dropped.
- **Clarified NIC-2004 / NIC-2008 / NIC-2025:** Embedded 2-
digit NIC-2008 & NIC-2004 division lookup for sector
descriptions, kept unknown numeric divisions as CHECK (never 
INVALID), and explicitly noted that MoSPI's November 2025 6-

digit **NIC-2025** release is **not** assumed to apply to 5-digit
MCA CINs.
- **Removed Overstated "Verified Official" Labels & Added
Required Audit Sections:** Replaced unsubstantiated official
claims with a strict 5-tier evidence classification across all 11
audited claims, added **Section 1 (What This Tool Cannot
Verify)**, **Section 2 (Five Final Policy Decisions)**, **Section 3
(Source-Evidence Audit Table)**, **Section 6 (Final Consistent
Validation Decision Table)**, **Section 7 (Final Consistent
Diagnostic Catalog)**, and **Section 8 (Unresolved Assumptions
List)**.
---
### 2. Claims That Remain Unverified (or Not Backed by an
Official Closed MCA Spec)
1. **Exhaustive closed list of the 12 Company Classification
codes** (PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, ULL, ULT, 
GAP, GAT) — secondary-source supported; no public official MCA
enum guarantees no legacy 3-letter code exists outside these 12.
2. **Exact public MCA enum of 2-letter State/UT codes** and
official transition circulars for TG/TS, OR/OD, UR/UT, DD/DN/DH, LA
— CG, UK, UA, DH, and LH remain **Unverified** for actual MCA
CIN issuance.
3. **Exact positional byte-offset CIN spec PDF** and **exact 
AAA-1234 LLPIN regex PDF** from MCA — existence and Master
Data usage are officially established, while exact positional
grammar and unhyphenated AAA1234 tolerance rely on
secondary sources / engineering assumptions.
4. **1850/1857 lower year bound & all-zero serials (000000, 
0000)** — no official MCA rule establishes a hard lower year
bound or proves zero-padded 000000/0000 cannot exist in
migrated records (**Engineering Assumption**).
5. **Private-to-OPC conversion year retention** (OPC with year 
< 2014) — statutory OPC introduction under the Companies Act,
2013 is officially established, but MCA CIN conversion year
retention is **Unverified**.
6. **Exact FCRN / FLLPIN regex patterns** — Form 27 / Foreign
LLP registration is officially established on MCA, but complete
format rules are **Unverified / Out of Scope**.
---
### 3. Official Source URLs Used

Every official URL cited in [VALIDATION_SPECIFICATION.md]
(file:///Users/pratikskanoj/filesure-cin-
checker/docs/VALIDATION_SPECIFICATION.md) was directly
observed in search tool output:
- https://www.mca.gov.in — Official MCA portal (Master
Data & ROC administration)
- 
https://www.mca.gov.in/content/mca/global/en/mca/
fo-llp-services/findCinFinalSingleCom.html — Official
MCA Find CIN / Company Master Data service
- 
https://www.mca.gov.in/content/mca/global/en/mca/
llp-e-filing.html — Official MCA LLP Forms & E-Filing
portal (Form FiLLiP, Form 27 / FLLPIN)
- https://www.indiacode.nic.in — Official India Code
repository (Companies Act, 2013 — Sec. 2(62) OPC, Sec. 12(3)
(c) mandatory CIN display)
- 
https://www.indiacode.nic.in/handle/123456789/202
3?view_type=search&col= — Official India Code record for
The Limited Liability Partnership Act, 2008
- https://www.data.gov.in — Official Open Government
Data Platform India (RoC-wise MCA Company Master Data
datasets)
- 
https://www.mospi.gov.in/sites/default/files/main
_menu/national_industrial_classification/nic_2008
_17apr09.pdf — Official MoSPI NIC-2008 classification
document (5-digit hierarchy)
- https://nicfinder.mospi.gov.in/ — Official MoSPI NIC
Code Finder portal
- https://microdata.gov.in/ — Official MoSPI Microdata
portal (NIC-2004 / NIC-2008 survey classifications)
- https://www.pib.gov.in/PressReleasePage.aspx?
PRID=2191142 — Official PIB press release on MoSPI's release
of 6-digit **NIC-2025** (November 2025, UN ISIC Rev. 5)
---
### 4. Remaining Decisions Requiring Your Approval
All five primary policy questions are now settled per your
directive. Two minor implementation-boundary details from

---

## ChatGPT said

Section 8 are ready for your sign-off (both already resolved
conservatively to CHECK so valid legacy inputs are never falsely
rejected):
1. Confirm that **DH** (alongside CG, UK, UA, LH) should be
treated as **CHECK** (CIN_AMBIGUOUS_STATE_CODE) unless
you prefer DH in the VALID_FORMAT historical list alongside 
DD/DN.
2. Confirm that **year < 1857** should emit **CHECK**
(CIN_PRE_1857_OR_ANOMALOUS_YEAR), while **year > new 
Date().getFullYear()** emits **INVALID**
(CIN_FUTURE_YEAR).
---
### 5. Confirmation of Restrictions
Verified via directory listing (ls -la && ls -la docs): **no
application files, configuration files, or dependencies were
created, installed, or modified.** Only
[VALIDATION_SPECIFICATION.md]
(file:///Users/pratikskanoj/filesure-cin-
checker/docs/VALIDATION_SPECIFICATION.md) exists in the
workspace. Waiting for your review before proceeding to Phase
3.

---

## You said

# Validation Specification — Indian CIN & LLPIN Checker
**Document Status:** Phase 2.1 Audited Specification (Pre-
Implementation)  
**Scope:** Browser-local structural parsing and reference-table
validation for Indian Corporate Identification Numbers (**CIN**)
and domestic Limited Liability Partnership Identification Numbers
(**LLPIN**).
---
## 1. What This Tool Cannot Verify (Compliance & Technical
Boundaries)

This application performs **offline format and reference-table
inspection only**. It **cannot** and **does not** verify any of the
following:
1. **Legal Existence or Registration:** A VALID_FORMAT result
never proves that a company or LLP is registered with the
Ministry of Corporate Affairs (MCA). Format validity is strictly
syntactic and reference-table conformance.
2. **Entity Status:** Cannot determine whether an entity is 
Active, Strike Off, Under Liquidation, Amalgamated, 
Dissolved, or Inactive for e-filing.
3. **No Cryptographic or Mathematical Checksum:** Neither
Indian CINs nor LLPINs contain a check digit (unlike GSTIN or
PAN/Aadhaar Verhoeff checksums). A single mistyped digit in the
registration serial or industry code can still pass as 
VALID_FORMAT.
4. **Cross-Entity Consistency:** Cannot verify whether a CIN
matches a specific company name, registered office address,
current listing status on NSE/BSE, or current business activity.
5. **Live MCA Master Data:** Official existence and status
verification requires querying MCA's Master Data service
(https://www.mca.gov.in/content/mca/global/en/mca/
fo-llp-services/findCinFinalSingleCom.html).
6. **LLPIN Metadata Inference:** An LLPIN is a sequential
registry identifier and encodes **no** state/ROC jurisdiction,
incorporation year, listing status, industry code, or company
classification. All such fields must remain null (— / Not
applicable) for LLPINs.
---
## 2. Five Final Policy Decisions
All rules across this specification strictly adhere to the following
five settled policies:
1. **Lowercase Input Policy:**
- Uppercase normalization is permitted during internal
normalization.
- rawInput must always be preserved untouched; never
silently mutate the displayed original identifier.
- Record a non-fatal informational normalization note
(LOWERCASE_NORMALIZED).
- Lowercase input alone **never** downgrades a result to 
CHECK; an otherwise valid lowercase CIN/LLPIN remains 

VALID_FORMAT.
2. **Legacy & Ambiguous State/ROC Codes Policy:**
- Accept as VALID_FORMAT only current and historical codes
supported by credible evidence of actual MCA CIN usage,
attaching an informational note for confirmed historical codes
(OR, UR, TG, DD, DN).
- Flag unconfirmed aliases (CG, UK, UA, DH, LH) and any other
unrecognized 2-letter alphabetic [A-Z]{2} state codes as 
CHECK (WARNING), not INVALID.
- Do not claim any state code table is "officially verified"
without direct official MCA documentation.
3. **Batch Duplicate Policy:**
- The **first occurrence** of a normalized identifier retains its
individual validation status (VALID_FORMAT, CHECK, or 
INVALID).
- **Subsequent occurrences** (2nd, 3rd, etc.) are downgraded
to CHECK with BATCH_DUPLICATE_IDENTIFIER warning,
**unless already INVALID** (INVALID rows remain INVALID).
- Duplicate metadata (isDuplicate, duplicateCount, 
occurrenceIndex) is exposed separately on **all**
occurrences (including the 1st) to support UI filtering and
auditing.
4. **NIC Industry Code Policy:**
- Embed verified two-digit division-level reference descriptions
from MoSPI's NIC-2008 publication (nic_2008_17apr09.pdf)
and documented NIC-2004 historical divisions.
- Malformed non-numeric industry segments (![0-9]{5}) are 
INVALID.
- Numeric 5-digit codes that are 00000 or have an
unrecognized 2-digit division produce CHECK (WARNING), never 
INVALID.
- Acknowledge MoSPI's publication of **NIC-2025** (6-digit
structure, November 2025), and explicitly **do not assume**
NIC-2025 is used in 5-digit MCA CIN issuance.
5. **Synthetic Samples Policy:**
- Any built-in "Load Sample" preset must contain **synthetic
structural test patterns only** (e.g., U74900MH2018PTC000001-
style test patterns), explicitly labeled in the UI as synthetic
format test cases—never actual or fabricated registered company
records.
---
## 3. Source-Evidence Audit Table

Each rule or claim used by this specification is audited
individually below. Secondary blogs/compliance portals alone
never qualify a claim as officially verified.
**Evidence Classifications:**
- **Officially Supported:** Directly established by a primary
Government of India / statutory URL (mca.gov.in, 
mospi.gov.in, pib.gov.in, indiacode.nic.in, 
data.gov.in).
- **Secondary-Source Supported:** Consistently documented
across CA/CS/legal compliance references and empirical registry
usage, but lacking a direct official MCA specification PDF/page
establishing the exact rule.
- **Unverified:** Lacks reliable primary or consistent secondary
confirmation of actual MCA CIN/LLPIN issuance.
- **Engineering Assumption:** Deterministic software design
boundary or UX tolerance rule (not an official MCA rule).
- **Out of Scope:** Explicitly excluded from domestic CIN/LLPIN
format validation.
| # | Claim Audited | Classification | Official Source URL (If Found)
| What Official Source Establishes (vs. Gap) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **21-character CIN structure & 6 positional segments**
([LU], 5-digit NIC, 2-char State, 4-digit Year, 3-char Class, 6-
digit ROC serial) | **Officially Supported (Existence & Statutory
Use)** + **Secondary-Source Supported (Positional Grammar)**
| 
https://www.mca.gov.in/content/mca/global/en/mca/
fo-llp-
services/findCinFinalSingleCom.html<br>https://www
.indiacode.nic.in<br>https://www.data.gov.in | MCA
portal confirms 21-char CIN Master Data lookup; Companies Act
2013 Sec. 12(3)(c) mandates printing CIN; data.gov.in MCA
Company Master Data datasets expose live 21-char CINs
alongside State, Category, Listing, and Date fields. **Gap:** No
single public MCA PDF documents the exact byte-offset
grammar. |
| **2** | **12 Company Classification codes** (PTC, PLC, OPC, 
NPL, GOI, SGC, FTC, FLC, ULL, ULT, GAP, GAT) | **Secondary-
Source Supported** *(with statutory entity backing)* | 
https://www.indiacode.nic.in<br>https://www.data.g
ov.in | Companies Act 2013 defines underlying legal categories
(e.g., Sec. 2(62) OPC, Sec. 2(68) Private, Sec. 2(71) Public, Sec.
2(45) Govt., Sec. 8 Non-Profit, Sec. 2(92) Unlimited); 

data.gov.in MCA datasets show empirical codes. **Gap:** No
official MCA public document guarantees these 12 codes are an
exhaustive closed set—hence unrecognized [A-Z]{3} codes
must be CHECK, not INVALID. |
| **3** | **Current & historical State/ROC 2-letter codes** |
**Secondary-Source Supported** (for standard & documented
historical codes) / **Unverified** (for CG, UK, UA, DH, LH) | 
https://www.mca.gov.in<br>https://www.data.gov.in |
mca.gov.in establishes ROC jurisdictions and data.gov.in
publishes RoC-wise Master Data. **Gap:** MCA does not publish
an official canonical 2-letter CIN state-code enum. Unrecognized
[A-Z]{2} codes must therefore produce CHECK, not INVALID. |
| **4** | **Telangana (TS/TG), Odisha (OD/OR), Uttarakhand
(UT/UR), Merged UTs (DD/DN/DH)** | **Secondary-Source
Supported** (TS, TG, OD, OR, UT, UR, DD, DN) / **Unverified** (DH,
UK, UA) | https://www.mca.gov.in | MCA administers ROCs
across reorganized states/UTs. **Gap:** No official MCA circular
URL was found documenting the exact CIN transition dates or DH
usage. Historical TG, OR, UR, DD, DN have credible
secondary/empirical support (VALID_FORMAT + historical note); 
DH, CG, UK, UA, LH are treated as unverified (CHECK). |
| **5** | **NIC-2004 & NIC-2008 coexistence in CINs; NIC-2025
status** | **Officially Supported (NIC Standards)** +
**Secondary-Source Supported (MCA CIN NIC-2004/2008
usage)** | 
https://www.mospi.gov.in/sites/default/files/main
_menu/national_industrial_classification/nic_2008
_17apr09.pdf<br>https://nicfinder.mospi.gov.in/<br
>https://microdata.gov.in/<br>https://www.pib.gov.
in/PressReleasePage.aspx?PRID=2191142 | MoSPI PDF
establishes NIC-2008's 5-digit hierarchy (2-digit Division to 5-
digit Sub-class). microdata.gov.in & 
nicfinder.mospi.gov.in document NIC-2004 & NIC-2008.
PIB PRID=2191142 establishes MoSPI released 6-digit **NIC-
2025** in Nov 2025 (UN ISIC Rev. 5). **Gap:** Neither MoSPI nor
MCA states that 5-digit CINs use NIC-2025; retention of NIC-
2004 in older CINs is secondary/empirically supported. |
| **6** | **1857 historical registration & proposed 1850 lower
bound** | **Secondary-Source Supported** (1857 examples) /
**Engineering Assumption** (1850 floor) | *None found on
primary MCA/IndiaCode URLs for CIN year bounds* | Secondary
corporate registries document 1857-incorporated Indian
companies on MCA. 1850 as a hard cutoff is an engineering
assumption—therefore years < 1857 (other than non-numeric)
should emit CHECK rather than INVALID. |

| **7** | **Future-year validation rule (year > currentYear)** |
**Engineering Assumption** (temporal logic) | 
https://www.mca.gov.in | MCA assigns CINs upon
incorporation; an incorporation year strictly greater than the
actual dynamic current calendar year (new 
Date().getFullYear()) cannot reflect an already-issued
registration (subject to client clock accuracy). |
| **8** | **OPC incorporation-year consistency (OPC + year < 
2014)** | **Officially Supported (Statutory Origin)** +
**Engineering Assumption / Unverified (Conversion CIN
behavior)** | https://www.indiacode.nic.in | Companies
Act, 2013 (Sec. 2(62)) introduced One Person Company
(implemented 2014). **Gap:** Official MCA behavior on whether
a pre-2014 private company converting to OPC retains its
historical incorporation year in its CIN is unverified—hence OPC
with year < 2014 must emit CHECK, not INVALID. |
| **9** | **Canonical LLPIN structure (AAA-1234) &
unhyphenated (AAA1234) variants** | **Officially Supported
(Existence & Form FiLLiP)** + **Secondary-Source Supported
(AAA-1234)** + **Engineering Assumption (AAA1234
normalization)** | 
https://www.mca.gov.in/content/mca/global/en/mca/
llp-e-
filing.html<br>https://www.indiacode.nic.in/handle
/123456789/2023?view_type=search&col= | LLP Act, 2008
and MCA LLP e-filing portal establish statutory LLP registration
via Form FiLLiP and LLPIN issuance. **Gap:** No public MCA
PDF specifies [A-Z]{3}-[0-9]{4} or unhyphenated input
tolerance. Unhyphenated AAA1234 normalization to AAA-1234
(CHECK) is an engineering assumption. |
| **10** | **FCRN / FLLPIN identification & out-of-scope
handling** | **Officially Supported (Existence & Form 27)** +
**Unverified (Exact Grammar)** + **Out of Scope** | 
https://www.mca.gov.in/content/mca/global/en/mca/
llp-e-filing.html | MCA LLP portal confirms Foreign LLP
filings (Form 27 / FLLPIN). **Gap:** No official MCA regex
specification exists publicly for all FCRN/FLLPIN formats.
Handled strictly as **Out of Scope** (INVALID with explanatory
diagnostic when foreign pattern is detected). |
| **11** | **All-zero serials (000000 CIN / 0000 LLPIN)** |
**Engineering Assumption** | *None found on primary MCA
URLs* | Sequential registry counters typically begin at 1; no
official MCA document proves 000000 or 0000 cannot appear in
legacy/test data—hence emitted as CHECK, never INVALID. |

---
## 4. Three-State Validation Outcome Model & Precedence
Every non-blank input line resolves to one of three mutually
exclusive statuses:
| Status | Internal Enum | Meaning | Diagnostic Composition |
| :--- | :--- | :--- | :--- |
| **Valid format** | VALID_FORMAT | Passes structural parsing
and all confirmed reference/consistency checks. May include
benign INFO normalization notes (e.g., lowercase uppercased,
confirmed historical state code). | 0 Errors, 0 Warnings |
| **Check** | CHECK | Passes structural character-class checks,
but triggers one or more warnings (unconfirmed reference value,
missing LLPIN hyphen, internal whitespace stripped,
historical/cross-field anomaly, or 2nd+ batch duplicate). | 0
Errors, >= 1 Warnings |
| **Invalid** | INVALID | Fails mandatory structural length,
character-class syntax, temporal future-year constraint, or
matches an out-of-scope foreign identifier pattern. | >= 1 Errors
|
**Precedence:** ERROR (INVALID) > WARNING (CHECK) > INFO /
Clean (VALID_FORMAT).
---
## 5. Architecture Boundary: Normalization vs. Structural Parsing
vs. Reference Validation
The engine enforces strict three-stage separation and
**preserves three distinct representations** on every result
record:
- rawInput: Exact untouched line from the user.
- normalizedInput: Deterministically normalized string used
for parsing and duplicate matching.
- parsedSegments: Raw positional tokens extracted by the
parser (or null if structural slicing is impossible).
### 5.1 Stage 1 — Input Normalization Rules
1. Preserve lineNumber (1-indexed) and exact rawInput.
2. Strip invisible Unicode formatting characters (\uFEFF BOM, 
\u200B–\u200D zero-width chars, \u00A0 NBSP converted to
space) and trim() leading/trailing whitespace.

3. Skip blank lines (normalized.length === 0), incrementing 
blankLinesSkipped.
4. Strip internal ASCII spaces **only** (recording 
INPUT_WHITESPACE_CLEANED → WARNING / CHECK).
- **Strict Rule:** Never silently strip arbitrary punctuation (., ,,
/, _, ;, etc.). Leave non-space punctuation intact so malformed
inputs fail structural validation visibly.
- **Exception for LLPIN hyphen:** Internal spaces immediately
around a single hyphen (e.g., AAA - 1234) collapse cleanly
during space stripping; if the result is AAA-1234 and original had
internal spaces, INPUT_WHITESPACE_CLEANED (CHECK) is
recorded.
5. Uppercase ASCII letters (toUpperCase()). If rawTrimmed 
!== uppercased, record INFO note LOWERCASE_NORMALIZED
(does **not** trigger CHECK).
### 5.2 Stage 2 — Candidate Classification & Structural Parsing
(Zero Reference-Table Logic)
- **Foreign Pattern Check (Heuristic Pre-Screen):** Matches 
^F[0-9]{4,6}$ or ^F-[0-9]{4,6}$ → classify as UNKNOWN
and emit FOREIGN_ENTITY_OUT_OF_SCOPE (ERROR / INVALID).
- **LLPIN Parser (src/domain/parsers/llpinParser.ts):**
- Canonical pattern: ^([A-Z]{3})-([0-9]{4})$ → extracts { 
prefix, registrationNumber, hadHyphen: true },
canonical form AAA-1234.
- Unhyphenated variant: ^([A-Z]{3})([0-9]{4})$ →
extracts { prefix, registrationNumber, hadHyphen: 
false }, canonical form AAA-1234.
- Malformed LLPIN-like candidate (contains hyphen with 6–9
alphanumeric chars, or 7-char ^[A-Z0-9]{7}$ not matching
CIN) → fails structural LLPIN parse (LLPIN_INVALID_FORMAT).
- **CIN Parser (src/domain/parsers/cinParser.ts):**
- Invoked when candidate is length 21 without hyphens, OR
length 18–24 alphanumeric without hyphens (or starts with L/U
followed by digits).
- If length !== 21 → fails structural length check
(CIN_INVALID_LENGTH).
- If length === 21 → slices purely by index without judging
validity:
- listingStatus: slice(0, 1)
- industryCode: slice(1, 6)
- stateCode: slice(6, 8)
- incorporationYear: slice(8, 12)
- companyClassification: slice(12, 15)
- registrationNumber: slice(15, 21)

### 5.3 Stage 3 — Reference-Table & Semantic Validation Rules
Structural syntax (ERROR / INVALID) is strictly separated from
reference-table lookups (WARNING / CHECK unless invalidity is
proven):
#### CIN Rules
1. **Listing Status ([0]):** Must be 'L' or 'U'. Anything else → 
ERROR (CIN_INVALID_LISTING_STATUS).
2. **Industry Code ([1..5]):**
- Must match ^[0-9]{5}$. Otherwise → ERROR
(CIN_INVALID_INDUSTRY_FORMAT).
- If '00000' → WARNING
(CIN_PLACEHOLDER_INDUSTRY_CODE) → CHECK.
- Else check 2-digit prefix ([1..2]) against verified MoSPI
NIC-2008 & documented NIC-2004 2-digit Divisions:
- Present → attach division label (VALID_FORMAT).
- Absent → WARNING (CIN_UNRECOGNIZED_NIC_DIVISION)
→ CHECK.
3. **State / UT Code ([6..7]):**
- Must match ^[A-Z]{2}$. Otherwise → ERROR
(CIN_INVALID_STATE_FORMAT).
- **Confirmed Current Codes (VALID_FORMAT):** AN, AP, 
AR, AS, BR, CH, CT, DL, GA, GJ, HP, HR, JH, JK, 
KA, KL, LA, LD, MH, ML, MN, MP, MZ, NL, OD, PB, 
PY, RJ, SK, TN, TR, TS, UP, UT, WB.
- **Confirmed Historical Codes (VALID_FORMAT + INFO
note):** OR (Odisha legacy; modern OD), UR (Uttarakhand legacy;
modern UT), TG (Telangana initial; modern TS), DD (Daman &
Diu), DN (Dadra & Nagar Haveli).
- **Unverified / Ambiguous Aliases (WARNING → CHECK):** CG, 
UK, UA, DH, LH (CIN_AMBIGUOUS_STATE_CODE).
- **Any other [A-Z]{2} code (WARNING → CHECK):** 
CIN_UNRECOGNIZED_STATE_CODE (not INVALID, because MCA
has no published closed enum).
4. **Incorporation Year ([8..11]):**
- Must match ^[0-9]{4}$. Otherwise → ERROR
(CIN_INVALID_YEAR_FORMAT).
- Let currentYear = new Date().getFullYear()
(computed dynamically at evaluation time, never hardcoded).
- If year > currentYear → ERROR (CIN_FUTURE_YEAR).
- If year < 1857 → WARNING
(CIN_PRE_1857_OR_ANOMALOUS_YEAR) → CHECK (engineering
assumption, not hard INVALID).
- If year >= 1857 && year <= 1912 → INFO note (pre-

1913 Companies Act historical registration; remains 
VALID_FORMAT).
5. **Company Classification ([12..14]):**
- Must match ^[A-Z]{3}$. Otherwise → ERROR
(CIN_INVALID_CLASS_FORMAT).
- If in documented 12 codes (PTC, PLC, OPC, NPL, GOI, SGC, 
FTC, FLC, ULL, ULT, GAP, GAT) → attach label (VALID_FORMAT).
- Any other [A-Z]{3} → WARNING
(CIN_UNRECOGNIZED_CLASSIFICATION) → CHECK (not 
INVALID, because the 12-code list is secondary-source
supported rather than an official closed enum).
6. **Registration Number ([15..20]):**
- Must match ^[0-9]{6}$. Otherwise → ERROR
(CIN_INVALID_REG_NUMBER).
- If '000000' → WARNING
(CIN_ZERO_REGISTRATION_NUMBER) → CHECK.
7. **Cross-Segment Consistency Checks (Always WARNING → 
CHECK):**
- companyClassification === 'OPC' && year < 2014
→ CIN_OPC_PRE_2014.
- listingStatus === 'L' && ['PTC', 'OPC', 
'ULT'].includes(companyClassification) → 
CIN_LISTED_PRIVATE_CLASS (could reflect debt-listed private
company or typo).
#### LLPIN Rules
1. **Format Check:** Must match ^[A-Z]{3}-?[0-9]{4}$ after
space/invisible cleanup. Otherwise → ERROR
(LLPIN_INVALID_FORMAT).
2. **Hyphen Normalization:** If hadHyphen === false → 
WARNING (LLPIN_HYPHEN_NORMALIZED) → CHECK (normalized
output uses AAA-1234).
3. **Zero Sequence:** If registrationNumber === '0000'
→ WARNING (LLPIN_ZERO_SEQUENCE) → CHECK.
4. **Strict Non-Inference:** listingStatus, stateCode, 
incorporationYear, companyClassification, and 
industryCode must all be null.
---
## 6. Final Consistent Validation Decision Table
| Rule / Condition | Structural / Semantic Tier | Diagnostic Severity
| Resulting Row Status |
| :--- | :--- | :--- | :--- |

| Foreign FCRN/FLLPIN pattern (F + 4–6 digits) | Out of Scope | 
ERROR | INVALID |
| Unrecognized length/shape (neither CIN-like nor LLPIN-like) |
Structural | ERROR | INVALID |
| CIN normalized length !== 21 (including unstripped non-space
punctuation) | Structural | ERROR | INVALID |
| CIN [0] not in {L, U} | Structural | ERROR | INVALID |
| CIN [1..5] non-numeric, [6..7] non-alpha, [8..11] non-
numeric, [12..14] non-alpha, [15..20] non-numeric |
Structural | ERROR | INVALID |
| CIN incorporation year > new Date().getFullYear() |
Temporal Logic | ERROR | INVALID |
| LLPIN candidate fails [A-Z]{3}-?[0-9]{4} | Structural | 
ERROR | INVALID |
| Internal ASCII spaces stripped during normalization |
Normalization | WARNING | CHECK (unless ERROR present) |
| LLPIN valid without canonical hyphen (AAA1234) | Normalization
| WARNING | CHECK (unless duplicate/error) |
| LLPIN sequence 0000 or CIN serial 000000 | Engineering
Assumption | WARNING | CHECK |
| CIN industry 00000 or unrecognized 2-digit NIC division |
Reference Table | WARNING | CHECK |
| CIN state [A-Z]{2} in unverified aliases (CG, UK, UA, DH, 
LH) or unrecognized | Reference Table | WARNING | CHECK |
| CIN class [A-Z]{3} unrecognized outside documented 12
codes | Reference Table | WARNING | CHECK |
| CIN year < 1857 | Engineering Assumption | WARNING | CHECK |
| CIN OPC with year < 2014, or L with PTC/OPC/ULT | Cross-
Segment | WARNING | CHECK |
| 2nd+ occurrence of identical normalizedInput in batch |
Batch Duplicate | WARNING | CHECK (unless already INVALID) |
| Lowercase input normalized to uppercase (no other issues) |
Normalization | INFO | **VALID_FORMAT** |
| Confirmed historical state code (OR, UR, TG, DD, DN) or
1857–1912 year (no other issues) | Reference Metadata | INFO |
**VALID_FORMAT** |
| 1st occurrence of clean canonical CIN or AAA-1234 LLPIN | All
Checks Passed | None / INFO | **VALID_FORMAT** |
---
## 7. Final Consistent Diagnostic Catalog
### 7.1 Errors (severity: 'ERROR' → Status INVALID)

| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| UNKNOWN_IDENTIFIER_FORMAT | General | Does not match
CIN-like or LLPIN-like structure | Identifier does not match the
21-character CIN or AAA-1234 LLPIN format. |
| FOREIGN_ENTITY_OUT_OF_SCOPE | General | Matches foreign
registration heuristic (^F-?[0-9]{4,6}$) | Foreign entity
identifiers (FCRN/FLLPIN) are outside domestic CIN/LLPIN format
scope. |
| CIN_INVALID_LENGTH | CIN | CIN-like candidate length !== 
21 | A CIN must be exactly 21 characters (found N). |
| CIN_INVALID_LISTING_STATUS | CIN[0] | Character 1 is not L
or U | Listing status (position 1) must be L (Listed) or U (Unlisted).
|
| CIN_INVALID_INDUSTRY_FORMAT | CIN[1..5] | Positions 2–6
are not 5 ASCII digits | Industry code (positions 2–6) must be 5
numeric digits. |
| CIN_INVALID_STATE_FORMAT | CIN[6..7] | Positions 7–8 are
not 2 ASCII letters | State/UT code (positions 7–8) must be 2
alphabetic letters. |
| CIN_INVALID_YEAR_FORMAT | CIN[8..11] | Positions 9–12 are
not 4 ASCII digits | Incorporation year (positions 9–12) must be 4
numeric digits. |
| CIN_FUTURE_YEAR | CIN[8..11] | Parsed year > new 
Date().getFullYear() | Incorporation year cannot exceed the
current calendar year (based on local system clock). |
| CIN_INVALID_CLASS_FORMAT | CIN[12..14] | Positions 13–15
are not 3 ASCII letters | Company classification (positions 13–15)
must be 3 alphabetic letters. |
| CIN_INVALID_REG_NUMBER | CIN[15..20] | Positions 16–21 are
not 6 ASCII digits | ROC registration number (positions 16–21)
must be 6 numeric digits. |
| LLPIN_INVALID_FORMAT | LLPIN | LLPIN candidate fails ^[A-
Z]{3}-?[0-9]{4}$ | Domestic LLPIN must follow AAA-1234 (3
letters, hyphen, 4 digits). |
### 7.2 Warnings (severity: 'WARNING' → Status CHECK, if
no ERROR)
| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| INPUT_WHITESPACE_CLEANED | Input | Internal ASCII spaces or
invisible Unicode characters stripped | Internal whitespace or
invisible characters were removed during normalization. |
| LLPIN_HYPHEN_NORMALIZED | LLPIN | Valid AAA1234 supplied

without canonical hyphen | Missing hyphen in LLPIN was
normalized to canonical AAA-1234 format. |
| LLPIN_ZERO_SEQUENCE | LLPIN | Registration digits are 0000 |
Sequential digits 0000 are atypical for LLPIN issuance; verify
against MCA records. |
| CIN_PLACEHOLDER_INDUSTRY_CODE | CIN[1..5] | Industry code
is 00000 | 00000 is not a MoSPI NIC activity code; may be a
legacy MCA migration placeholder. |
| CIN_UNRECOGNIZED_NIC_DIVISION | CIN[1..2] | 2-digit NIC
division not found in NIC-2008 or documented NIC-2004
divisions | 2-digit NIC division is unrecognized in standard NIC-
2008/2004 tables; verify activity code. |
| CIN_AMBIGUOUS_STATE_CODE | CIN[6..7] | State code is CG, 
UK, UA, DH, or LH | Uses an unconfirmed or ambiguous state/UT
alias; verify exact MCA CIN state code. |
| CIN_UNRECOGNIZED_STATE_CODE | CIN[6..7] | [A-Z]{2} not
in documented current, historical, or alias lists | Unrecognized 2-
letter state/UT code; verify against MCA Master Data. |
| CIN_PRE_1857_OR_ANOMALOUS_YEAR | CIN[8..11] | Year < 
1857 | Incorporation year predates the 1857 Joint Stock
Companies Act; verify for typo. |
| CIN_UNRECOGNIZED_CLASSIFICATION | CIN[12..14] | [A-Z]
{3} not in the 12 documented MCA classification codes |
Unrecognized 3-letter classification code; verify against MCA
Master Data. |
| CIN_OPC_PRE_2014 | CIN[8..14] | Class is OPC and year < 
2014 | One Person Company (OPC) was introduced under the
Companies Act, 2013 (effective 2014); verify if converted from an
older entity. |
| CIN_LISTED_PRIVATE_CLASS | CIN[0,12..14] | Listing is L with 
PTC, OPC, or ULT | Listed flag L paired with private/OPC
classification; verify if debt-listed or typo. |
| CIN_ZERO_REGISTRATION_NUMBER | CIN[15..20] | Registration
number is 000000 | Serial 000000 is atypical for ROC sequential
numbering; verify against MCA records. |
| BATCH_DUPLICATE_IDENTIFIER | Batch | 2nd or subsequent
occurrence of normalizedInput in batch | Duplicate identifier
(occurrence #N in this batch). |
### 7.3 Informational Notes (severity: 'INFO' → Does NOT
downgrade VALID_FORMAT)
| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| LOWERCASE_NORMALIZED | Input | Trimmed raw input contained

lowercase ASCII letters | Lowercase letters were normalized to
uppercase for validation; original input preserved. |
| CIN_HISTORICAL_STATE_CODE | CIN[6..7] | State code in {OR, 
UR, TG, DD, DN} | Uses a confirmed historical/transitional
MCA state/UT code (e.g., OR for Odisha, UR for Uttarakhand, TG
for Telangana). |
| CIN_PRE_1913_HISTORICAL_YEAR | CIN[8..11] | Year between 
1857 and 1912 inclusive | Historical incorporation under pre-
1913 Indian Companies Act legislation. |
---
## 8. Unresolved Assumptions List
The following items cannot be settled purely from public static
MCA documentation and remain documented assumptions:
1. **Exhaustiveness of the 12 Company Classification Codes:**
No public MCA enum specification proves that only those 12 3-
letter codes exist across legacy 1956-era migrations (mitigated
by emitting CHECK rather than INVALID for unknown [A-Z]{3}).
2. **Exact Cutoff Between DH vs DN/DD and LA Issuance:**
Whether merged DNHDD uses DH, DN, or DD in newer CINs, and
exact ROC issuance start for LA (Ladakh), remain unverified by
an official MCA circular (DH and LH emit CHECK).
3. **Complete Historical NIC-2004 / NIC-1998 Division
Coverage:** While NIC-2008 is backed by MoSPI's official PDF,
pre-2008 CINs may carry legacy NIC-1998/2004 divisions
(mitigated by emitting CHECK rather than INVALID on
unrecognized 2-digit divisions).
4. **MCA Conversion Behavior for OPC Year:** Unverified
whether every Private-to-OPC conversion preserves the pre-
2014 incorporation year in the regenerated CIN (mitigated by 
CHECK rather than INVALID).
5. **Exact Format Variations of FCRN / FLLPIN:** MCA does not
publish a public regex spec for foreign entity numbers (F +
digits); foreign detection uses a conservative heuristic and marks
them out-of-scope (INVALID).
6. **Client System Clock Accuracy:** Future-year checks (year 
> currentYear) depend on the user's browser clock (new 
Date().getFullYear()).
Worked for 10s

---
