export const legalVersion = '2026-12-19-draft.2'

export const references = {
  act: ['Republic Act No. 10173', 'https://privacy.gov.ph/DATA-PRIVACY-ACT/'],
  rules: ['Implementing rules as amended (PDF)', 'https://privacy.gov.ph/wp-content/uploads/2023/06/IRR_RA-10173-as-amended.pdf'],
  consent: ['NPC Circular 2023-04 on consent (PDF)', 'https://privacy.gov.ph/wp-content/uploads/2024/05/2023-compendium-2.pdf#page=30'],
  children: ['NPC Advisory 2024-03 on child-oriented transparency (PDF)', 'https://privacy.gov.ph/wp-content/uploads/2024/12/Advisory-2024.12.17-Guidelines-on-Child-Oriented-Transparency-w-SGD.pdf'],
  erasure: ['NPC guidance on erasure and blocking', 'https://privacy.gov.ph/right-to-erasure-or-blocking/'],
  complaint: ['How to file a complaint with the NPC', 'https://privacy.gov.ph/filing-a-complaint/'],
} as const

type LegalDocument = {
  slug: string
  title: string
  summary: string
  sections: [string, string][]
  sources: (keyof typeof references)[]
}

export const legalDocuments: LegalDocument[] = [
  {
    slug: 'terms',
    title: 'Terms of use',
    summary: 'Shotclock helps organizers and officials run basketball leagues. Families and fans can follow published competitions without an account.',
    sections: [
      ['Who can use an account', 'Accept an invitation only for yourself. Use a current email address and act within the duties the organizer gave you. You must have authority to act for an organization. Tell the organizer promptly if your role ends or someone else may have accessed your account.'],
      ['Your responsibilities', 'Protect your password and sign out of shared devices. Enter accurate rosters, scores and decisions. Review unsent scorekeeping changes before leaving a device. The organizer decides eligibility, resolves game disputes and corrects official records.'],
      ['Using other people’s information', 'Give players and families a clear notice before collecting data. Check the legal basis for each use, collect only what the league needs and keep supporting documents outside Shotclock. Agree on processing instructions with the operator before submitting live records.'],
      ['Publishing a league', 'Publishing schedules and results is a separate choice from sharing a player’s identity or performance. Obtain and record permission for each season and field before publication. Respect objections and withdrawals promptly. Accepting these terms and acknowledging the privacy notice give no permission to publish a player.'],
      ['Using reports', 'Keep internal reports within the authorized league staff. Use the shareable version for distribution. Obtain separate permission before including a named player in downloadable or printed reports. Earlier publication consent does not cover this choice. To change an active grant, withdraw it and record fresh evidence for the agreed uses.'],
      ['Fair use and access', 'Use league information for its intended purpose. Do not bypass access controls, impersonate others, scrape personal data, identify hidden players, harass participants or disrupt games. The operator may restrict access to protect people or investigate misuse. Contact the organizer if access appears incorrect.'],
      ['Content, changes and disputes', 'You retain rights in material you provide and authorize Shotclock to process and display it only as instructed and permitted. Service interruptions and delayed scores are possible. We will identify updated versions for review. Philippine law applies, including mandatory consumer and privacy protections. Raise concerns with the organizer or operator without losing your right to seek a remedy.'],
    ],
    sources: ['act', 'consent'],
  },
  {
    slug: 'privacy',
    title: 'Privacy notice',
    summary: 'This notice explains how the organizer and the Shotclock operator use information about players, representatives, officials, account holders and site visitors.',
    sections: [
      ['Who decides how data is used', 'The organizer generally decides why league and player data is collected and acts as its personal information controller. Shotclock processes those records on the organizer’s instructions. The operator is the controller for its own accounts, service security and handling of privacy cases. Ask the organizer named on the league page for its own notice and privacy contact.'],
      ['Accounts and security', 'You or your inviter provide your name, email and assignment. We use account details, a password hash, session records and invitation history to provide access. We record sign-in and administrative events, which may include IP addresses, to protect the service and investigate misuse. We keep a record of the document versions you accepted and when.'],
      ['Player records', 'Organizers and officials enter names, dates of birth for eligibility, positions, team and jersey assignments, participation, scores, fouls and play records. A publication record specifies permitted fields, authority, dates and a reference to evidence held by the organizer. Birth dates, verification evidence and account details stay off public score pages.'],
      ['Why processing is allowed', 'Ordinary account processing may be necessary to provide a requested service or perform a contract. Security requires a documented legal basis, such as a legitimate interest weighed against your rights. Legal duties and claims may require limited use. For sensitive information such as age, the organizer must establish a separate condition under Section 13 of the Data Privacy Act, such as valid, specific prior consent where applicable.'],
      ['Who sees the records', 'Access depends on assigned duties. Authorized officials, organization administrators, the operator and instructed service providers may handle relevant data. Information may also be provided to authorities when legally required. The organizer must identify processing locations and safeguards for transfers, including overseas processing, before use.'],
      ['What becomes public', 'Anyone can see a published schedule, team result or standing. A current permission can also cover a player’s name, jersey number, statistics or plays for one season. Each choice is separate. Information online can be copied, indexed or recognized from context. Withdrawing permission stops the covered future use, but copies made by others may persist.'],
      ['Reports and copies', 'Owners and organization administrators can prepare internal reports for league operations. For a public season, they can also distribute shareable files and printouts to teams, families and fans. Including your name and statistics in these copies requires separate permission for downloadable reports as well as approval for both fields. A jersey number needs its own approval. You can decline reports and still allow website display. Withdrawal stops inclusion in new shareable reports. Shotclock cannot recall copies people already saved, printed or passed on.'],
      ['Your device and retention', 'Session cookies keep you signed in. A browser may remember a followed team, workspace selections and scoring changes awaiting sync. Clear local data on shared devices after checking that changes have synced. The retention policy explains when records are reviewed, removed or restricted.'],
      ['Your rights', 'You can ask to be informed, access or correct data, object, withdraw consent, request blocking or erasure, and seek a portable copy where applicable. You may seek damages or complain to the National Privacy Commission. Our request procedure explains verification and how an authorized representative can help. Acknowledging this notice records receipt only.'],
    ],
    sources: ['act', 'rules', 'consent', 'complaint'],
  },
  {
    slug: 'dpa',
    title: 'Organizer data processing agreement',
    summary: 'This proposed agreement covers league records that the organizer controls and the Shotclock operator processes on its behalf. The parties must complete and sign their processing schedule before live use.',
    sections: [
      ['Parties and schedule', 'Record both legal names, addresses, authorized signatories, privacy and incident contacts, effective dates, storage and processing countries, approved providers, transfer safeguards and deletion deadlines in the signed schedule. The organizer remains accountable for its instructions. Separate operator purposes are covered by the privacy notice.'],
      ['Scope and duration', 'For the service term, the operator may host, organize, retrieve, correct, secure, display and delete league data to run competitions. Data subjects include players, guardians, officials and staff. Records include identifiers, age and eligibility details, team assignments, participation, game events, results, consent references and rights requests.'],
      ['Organizer duties', 'The organizer determines and documents a lawful basis for each use, including sensitive data. It gives notices, verifies guardian or representative authority, manages publication permissions, limits staff access, reviews child privacy risks, handles rights requests and keeps evidence securely. It instructs the operator to publish only approved data.'],
      ['Exported reports', 'The organizer limits internal copies to authorized staff and verifies separate permission for named players in shareable reports. It controls recipients, secure transfer, storage, correction and disposal of exported files and printouts. The operator records report generation in the organization activity log.'],
      ['Instructions and confidentiality', 'The operator follows documented instructions, including for international transfers, except where law authorizes otherwise. It must alert the organizer immediately to an instruction it believes violates applicable privacy rules. Personnel must be bound to confidentiality and receive access only for assigned work. Independent marketing or reuse of league records is prohibited.'],
      ['Safeguards and incidents', 'The parties must maintain proportionate organizational, physical and technical controls. These include access reviews, protected transmission and storage, recovery procedures, audit trails and incident response. The operator must promptly alert the organizer to suspected breaches, preserve evidence and assist with risk assessment, containment, updates and required notifications.'],
      ['Other processors and cooperation', 'The operator needs prior documented authorization before engaging a further processor. It must impose equivalent protections, assist with assessments and rights requests, and provide compliance information and access for proportionate audits or inspections by the organizer or its appointed auditor.'],
      ['End of service', 'At the organizer’s choice, return or securely erase the records and copies at the end of service. Document any legally authorized retention, restrict its use, apply the agreed backup disposal schedule and confirm completion. Confidentiality continues after termination.'],
    ],
    sources: ['act', 'rules'],
  },
  {
    slug: 'children',
    title: 'For children and guardians',
    summary: 'You can ask what your league writes down about you. You can also ask a trusted adult to help.',
    sections: [
      ['Why does my league need my details?', 'Your league uses your name to put you on the right team. It may check your birthday to see which group you can play in. During a game, officials write down what happens, like a basket you made.'],
      ['Can everyone see me?', 'People can see a public game schedule and the team score. Your name, shirt number, scores or plays can be shared online only when the league has permission for those details. People outside your gym could see or save them. Your birthday stays off the public score page.'],
      ['Can people take a report home?', 'Your league must ask your parent or guardian separately before sharing a file or printout with your name and scores. You can say no to this and still play. Tell a trusted adult if you change your mind. The league can leave you out of new reports it shares, but people may still have old copies.'],
      ['What if I feel uncomfortable?', 'Tell a parent, guardian, coach or another adult you trust. You can say “Please show me what you kept” or “Please stop showing my name.” Ask your organizer to fix mistakes. You do not need a Shotclock account. Never send a password, a photo of an ID or your birth certificate in a request.'],
      ['For parents and guardians', 'Ask the organizer to explain each choice to the child in a way they understand and listen to their wishes. Check which season, fields and end date are covered. Shotclock requires verified guardian authority for publication when a player is under 18 or age is unverified. Declining optional publicity must stay separate from deciding whether to play.'],
      ['Changing your mind', 'Use the registration contact to raise a concern or withdraw permission. Ask for prompt removal if there is a safety risk. The organizer should check authority privately and explain the result to you and the child. Some team results may remain without the child’s identifying details.'],
    ],
    sources: ['children', 'consent', 'complaint'],
  },
  {
    slug: 'retention',
    title: 'Retention policy',
    summary: 'Keep identifying information only for a defined purpose and as long as that purpose requires. These proposed review points distinguish policy decisions from automatic cleanup.',
    sections: [
      ['Accounts and access', 'Keep account details and version acknowledgements while the account exists. Removing the account removes its acceptance records. Ownership must be transferred before an owner can delete their account. Expired sign-in sessions and action tokens are scheduled for hourly cleanup. Authentication security events are scheduled for removal after 365 days.'],
      ['League records', 'At season close and before reuse, review eligibility data, roster entries and named performances. Remove unused details when the purpose ends. Archiving changes visibility and preserves stored records. An organizer must document why identifying records are still needed and set a new review date.'],
      ['Publication and evidence', 'Stop displaying player details when permission expires, is withdrawn or is restricted. Review evidence references and permission history separately for accountability. Retain only the minimum necessary for a documented purpose and securely dispose of supporting material when that purpose ends.'],
      ['Files and printed reports', 'Keep an inventory of organizer copies, their recipients and deletion dates. Restrict access to saved files and paper reports. When no longer needed, securely delete files and shred printed copies. Request removal of outdated copies from recipients where appropriate.'],
      ['Requests, disputes and legal holds', 'At case closure review the request, verification method, audit trail and outcome. Record a specific reason, scope, responsible person and review date for any continuing need, including legal claims. Restrict other use. Release the hold and erase unnecessary material when the reason ends. These reviews require human action.'],
      ['Results and disposal', 'Where justified, keep a result without direct player identifiers. Consider whether a small team, rare event or linked record still identifies someone. Restrict or remove remaining details if needed. Review each organization separately. Securely dispose of active copies, instruct providers, document backup expiry and reapply deletions if a backup is restored.'],
    ],
    sources: ['act', 'rules', 'erasure'],
  },
  {
    slug: 'requests',
    title: 'Privacy request procedure',
    summary: 'Ask for access, a correction, withdrawal of consent, or deletion. You can also object, ask for processing to stop or request a portable copy where applicable.',
    sections: [
      ['1. Contact the right person', 'For a player record, contact the league organizer using your registration channel. Players and guardians can do this without signing in. An owner or organization admin can relay the request for a selected player. For your own account, open Privacy requests in the organizer app. If you cannot sign in, contact the operator through your established support channel.'],
      ['2. Describe the issue', 'Give the organization, season and type of record, the outcome you want, and a safe way to reach you through the established channel. For an objection or a safety concern, name the use you want paused. Keep your reference. Leave passwords, ID scans, birth dates and sensitive proof out of free text.'],
      ['Withdrawing report permission', 'Tell the organizer if you want to stop inclusion in shareable reports and which other uses you still allow. The organizer can withdraw the current grant and record fresh permission for the remaining uses. Ask the organizer to contact previous recipients about copies already distributed.'],
      ['3. Verify privately', 'A reviewer checks identity through a known contact or in person and confirms authority for a child or representative. A sign-in alone cannot establish authority over another person. Ask why any extra evidence is needed and how to present it securely. If verification fails, the reviewer should explain how to try again without disclosing the record.'],
      ['4. Review and restrict', 'The reviewer checks the purpose, permission, recipients and any reason to retain data. A restriction on a player stops publication in that organization. Withdrawing consent applies to future processing covered by it. If another legal basis requires limited retention, ask for the reason and review date.'],
      ['5. Receive a decision', 'Check Your requests in the organizer app or follow up through the organizer. Ask for copies over a verified private channel. A decision should explain corrections, removals, remaining restrictions or the reasons for a refusal. The organizer should notify affected recipients when required.'],
      ['6. Challenge the result', 'Keep your written request, date, reference and any replies. Ask the controller’s privacy officer for a review. If unresolved, consult the National Privacy Commission’s current complaint procedure, including its documentary and timing requirements.'],
    ],
    sources: ['rules', 'erasure', 'complaint'],
  },
]

export function findLegalDocument(slug: string) {
  return legalDocuments.find((document) => document.slug === slug)
}

export function privacyContact(value?: string) {
  const address = value?.trim()
  return address && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(address) ? address : null
}
