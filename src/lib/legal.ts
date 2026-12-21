// NutriGoal's legal documents: shared Terms of Service, the terms and consent for each account type,
// and the Privacy and Cookie policies. Plain data so the website renders them and the app links to them.
// Each document has a version; changing a version asks affected users to accept again (lib/legal-accept.ts).
//
// Set the legal entity and governing-law state with NUTRIGOAL_LEGAL_NAME and NUTRIGOAL_LEGAL_STATE.

export const LEGAL = {
  name: process.env.NUTRIGOAL_LEGAL_NAME || "NutriGoal",
  state: process.env.NUTRIGOAL_LEGAL_STATE || "Delaware",
  effective: "November 29, 2026",
};

export type DocId = "terms" | "member" | "consent" | "clinician" | "organization" | "privacy" | "cookies";
export type Section = { h: string; p: string[] };
export type LegalDoc = { id: DocId; title: string; short: string; audience: string; version: string; summary: string; sections: Section[] };

const N = LEGAL.name;
const V = "2026-11-29";

/** "• " at the start of a paragraph renders it as a list item. */
export const DOCS: Record<DocId, LegalDoc> = {
  terms: {
    id: "terms",
    title: "Terms of Service",
    short: "Terms of Service",
    audience: "Everyone who uses NutriGoal",
    version: V,
    summary: `The rules for using NutriGoal's website and app. They apply to every account type, together with the terms for your role.`,
    sections: [
      { h: "1. Agreement", p: [
        `These Terms of Service ("Terms") are a binding agreement between you and ${N} ("NutriGoal," "we," "us"). By creating an account, checking a box that refers to these Terms, or using the NutriGoal website, mobile app or related services (the "Services"), you agree to these Terms and to the documents they include: the terms for your account type (the Member Terms and Member Consent Form, the Clinician Services Agreement, or the Organization Agreement), our Privacy Policy and our Cookie Policy. If you do not agree, do not use the Services.`,
        `If you use the Services for an organization, you agree on its behalf and confirm you have authority to do so.`,
      ] },
      { h: "2. Who can use NutriGoal", p: [
        `You must be at least 18 years old and able to form a binding contract. The Services are offered in the United States. You may not use the Services if we have previously suspended or removed your account, or if doing so would violate any law.`,
      ] },
      { h: "3. Not emergency care and not a substitute for your own clinician", p: [
        `NutriGoal is not for emergencies. If you think you may have a medical emergency, call 911 or your local emergency number immediately. If you are thinking about harming yourself, call or text 988 (the Suicide & Crisis Lifeline).`,
        `Plans and other information on NutriGoal are general nutrition guidance based on the information you provide. They do not replace an in-person examination, diagnosis or treatment by your own physician or other healthcare professional, and NutriGoal does not guarantee any result, including weight change or changes in lab values.`,
      ] },
      { h: "4. NutriGoal is a technology platform", p: [
        `NutriGoal provides software that connects members with independent, licensed clinicians (physicians, registered dietitians and nutritionists) and with organizations and marketplace partners. ${N} does not practice medicine, dietetics or any other licensed profession and does not control or direct any clinician's professional judgment. Each clinician is solely responsible for the professional services they provide. Listing a clinician, partner or product is not an endorsement.`,
      ] },
      { h: "5. Your account", p: [
        `You agree to give accurate, current and complete information, to keep it up to date, and to keep your password and sign-in methods secure. You are responsible for everything that happens under your account. Tell us right away through our contact page if you believe your account has been used without permission.`,
      ] },
      { h: "6. Acceptable use", p: [
        `You agree not to:`,
        `• use the Services for anything unlawful, harmful, fraudulent or misleading, or to impersonate anyone;`,
        `• upload anything you don't have the right to share, or any malware or harmful code;`,
        `• access another person's account or information, or try to identify any person from de-identified information;`,
        `• scrape, crawl, copy, resell, reverse engineer or interfere with the Services or their security, or get around any limit or access control;`,
        `• harass, threaten or abuse members, clinicians, partners or NutriGoal staff; or`,
        `• use the Services to build a competing product or to train artificial-intelligence models.`,
      ] },
      { h: "7. Automated and AI-assisted tools", p: [
        `Some features use software, including artificial intelligence from third-party providers, to organize information: for example sorting a spoken ticket into fields, tidying a clinician's wording, or estimating a body-fat range from an optional photo. These tools do not make clinical decisions. Every plan is reviewed and signed by a licensed clinician, and plans show when wording help was used. Automated output can be wrong; rely on the clinician's signed plan and your own healthcare professionals.`,
      ] },
      { h: "8. Third-party services, partners and links", p: [
        `The Services may link to or work with services we don't control, such as payment processors, sign-in providers, health-record systems, food-tracking apps, trainers, retailers and other marketplace partners. Your use of them is governed by their own terms and privacy policies. NutriGoal is not responsible for third-party services, products, content, prices or availability, and any dealings between you and a third party are solely between you and that third party.`,
      ] },
      { h: "9. Fees and payments", p: [
        `Fees are shown before you pay and are charged through our payment processor. You authorize us and our processor to charge your payment method for all fees you incur, plus any applicable taxes. We may change prices for future purchases at any time; for recurring memberships we will give notice before a new price applies to your next renewal. Organization fees are set only in a written quote or order form.`,
      ] },
      { h: "10. Intellectual property", p: [
        `The Services, including software, designs, text, graphics, logos, avatars, food lists and other content (other than content you provide), are owned by ${N} or its licensors and are protected by law. We grant you a limited, personal, non-exclusive, non-transferable, revocable license to use the Services for their intended purpose under these Terms. Nothing else is licensed to you.`,
        `You keep ownership of the content you submit. You grant ${N} a worldwide, royalty-free license to host, store, copy, process, transmit and display your content as needed to provide, secure and improve the Services, as described in the Privacy Policy, and to create de-identified and aggregated data that we own and may use for any lawful purpose. If you send us feedback or ideas, we may use them without any obligation to you.`,
      ] },
      { h: "11. Disclaimers", p: [
        `TO THE FULLEST EXTENT PERMITTED BY LAW, THE SERVICES AND ALL CONTENT ARE PROVIDED "AS IS" AND "AS AVAILABLE," WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, ACCURACY, AND ANY WARRANTIES ARISING FROM COURSE OF DEALING OR USAGE. ${N.toUpperCase()} DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, SECURE OR ERROR-FREE, THAT ANY PLAN, FOOD LIST, CALCULATION OR ESTIMATE IS ACCURATE OR SUITABLE FOR YOU, OR THAT YOU WILL ACHIEVE ANY RESULT.`,
      ] },
      { h: "12. Limitation of liability", p: [
        `TO THE FULLEST EXTENT PERMITTED BY LAW, ${N.toUpperCase()} AND ITS OFFICERS, DIRECTORS, EMPLOYEES, CONTRACTORS, AGENTS, LICENSORS AND SUCCESSORS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY OR PUNITIVE DAMAGES, OR FOR ANY LOSS OF PROFITS, REVENUE, DATA, GOODWILL OR HEALTH OUTCOMES, ARISING OUT OF OR RELATING TO THE SERVICES OR THESE TERMS, EVEN IF ADVISED OF THEIR POSSIBILITY.`,
        `TO THE FULLEST EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THE SERVICES OR THESE TERMS WILL NOT EXCEED THE GREATER OF (A) THE AMOUNTS YOU PAID TO NUTRIGOAL IN THE 12 MONTHS BEFORE THE EVENT GIVING RISE TO THE CLAIM AND (B) ONE HUNDRED U.S. DOLLARS ($100). ${N.toUpperCase()} IS NOT LIABLE FOR THE ACTS OR OMISSIONS OF ANY CLINICIAN, ORGANIZATION, PARTNER OR OTHER THIRD PARTY. Some jurisdictions don't allow certain limitations, so some of these may not apply to you.`,
      ] },
      { h: "13. Indemnification", p: [
        `You will defend, indemnify and hold harmless ${N} and its officers, directors, employees, contractors and agents from and against any claims, damages, losses, liabilities, costs and expenses (including reasonable attorneys' fees) arising out of or relating to your use of the Services, your content, your violation of these Terms or any law, or your violation of anyone else's rights.`,
      ] },
      { h: "14. Disputes: informal resolution, arbitration and class-action waiver", p: [
        `Please contact us first. Before starting any claim, you and NutriGoal agree to try to resolve the dispute informally for at least 30 days after one side sends written notice describing it.`,
        `Except for claims that qualify for small-claims court and claims to protect intellectual property, any dispute arising out of or relating to the Services or these Terms will be resolved by binding individual arbitration administered by the American Arbitration Association under its Consumer Arbitration Rules (or, for organizations and clinicians, its Commercial Arbitration Rules). The arbitrator, not a court, decides questions of arbitrability. Judgment on the award may be entered in any court with jurisdiction.`,
        `YOU AND NUTRIGOAL EACH WAIVE THE RIGHT TO A JURY TRIAL AND TO PARTICIPATE IN A CLASS, COLLECTIVE OR REPRESENTATIVE ACTION. Claims may be brought only individually. If this class-action waiver is found unenforceable for a claim, that claim will proceed in court, not arbitration.`,
        `You may opt out of this arbitration agreement by sending notice through our contact page (topic "Legal notice") within 30 days after you first accept these Terms.`,
      ] },
      { h: "15. Governing law", p: [
        `These Terms are governed by the laws of the State of ${LEGAL.state} and applicable federal law, without regard to conflict-of-law rules, and the Federal Arbitration Act governs the arbitration agreement. For any claim not subject to arbitration, you and NutriGoal consent to the exclusive jurisdiction of the state and federal courts located in ${LEGAL.state}.`,
      ] },
      { h: "16. Suspension and termination", p: [
        `You may stop using the Services and ask us to close your account at any time. We may suspend or end your access at any time, with or without notice, if we believe you have violated these Terms, created risk or possible legal exposure for NutriGoal or others, or if we discontinue the Services. Sections that by their nature should survive (including fees owed, intellectual property, disclaimers, limitation of liability, indemnification, and dispute resolution) survive termination.`,
      ] },
      { h: "17. Changes to these Terms", p: [
        `We may update these Terms from time to time. If a change is material, we will ask you to review and accept the updated version before you continue using the Services. Changes do not apply retroactively to disputes we already knew about.`,
      ] },
      { h: "18. Electronic communications and signatures", p: [
        `You consent to receive agreements, notices, receipts and other communications from us electronically, and agree that checking a box or clicking a button to accept is your electronic signature with the same effect as a handwritten one. We keep a record of each acceptance, including the document version and time.`,
      ] },
      { h: "19. General", p: [
        `These Terms and the documents they include are the entire agreement between you and NutriGoal about the Services. If any provision is unenforceable, the rest remains in effect. Our failure to enforce a provision is not a waiver. You may not assign these Terms without our consent; we may assign them in connection with a merger, acquisition or sale of assets. Neither side is liable for delays caused by events beyond its reasonable control. Notices to NutriGoal must be sent through our contact page.`,
      ] },
    ],
  },

  member: {
    id: "member",
    title: "Member Terms",
    short: "Member Terms",
    audience: "Members",
    version: V,
    summary: "How goal tickets, plans, memberships, payments and refunds work for members.",
    sections: [
      { h: "1. What members get", p: [
        `As a member you can send a goal ticket describing one nutrition goal. NutriGoal routes it to an independent licensed clinician, who writes and signs a plan, usually within 48 hours of payment. You also get a physical build and biometric card, food guides, progress tracking, optional data connections and marketplace access as described in the Services. These Member Terms add to the Terms of Service.`,
      ] },
      { h: "2. The nature of a plan", p: [
        `A plan is general nutrition guidance for the goal in your ticket, written from the information you provide. It is asynchronous: there is no physical exam or live visit unless a clinician arranges one. Depending on the clinician's profession and your state's law, reviewing your ticket may create a limited professional relationship that covers only that ticket. A clinician may decline a ticket, ask for more information, or tell you to see a healthcare professional in person.`,
      ] },
      { h: "3. Your responsibilities", p: [
        `• Give complete and accurate information, including medications, allergies, conditions, pregnancy or breastfeeding, and any history of eating disorders.`,
        `• Talk with your own physician before making significant changes, especially if you take medication for diabetes, blood pressure or weight (including GLP-1 medicines), have kidney, liver or heart disease, or are pregnant.`,
        `• Stop and seek care if you feel unwell, and never ignore or delay professional advice because of something you read on NutriGoal.`,
        `• Keep your account to yourself. Plans are for the member who sent the ticket.`,
      ] },
      { h: "4. Timing", p: [
        `We aim to deliver every plan within 48 hours of payment, but this is a target, not a guarantee. If we cannot match a clinician or a plan is not delivered within 7 days of payment, you may ask for a refund of that ticket (or the ticket credit back, for membership tickets). This is your sole and exclusive remedy for a late or undelivered plan.`,
      ] },
      { h: "5. Prices, memberships and renewals", p: [
        `Prices are shown before you pay. A one-time ticket covers one plan. A membership renews automatically at the end of each monthly or yearly period, at the price then in effect, until you cancel; we will notify you before a price change applies to your renewal. You can cancel any time in Membership; cancellation takes effect at the end of the current period, and you keep membership benefits until then. Included tickets that go unused in a period may not carry over unless the Services say otherwise.`,
      ] },
      { h: "6. Refunds", p: [
        `Except as stated in section 4 or required by law, fees are non-refundable once a clinician has begun reviewing your ticket, and membership fees are non-refundable for any partial period. Add-ons and marketplace purchases follow the terms shown at checkout and the partner's own policies.`,
      ] },
      { h: "7. Marketplace, trainers and partners", p: [
        `Marketplace listings, trainers, apps, retailers and partners are independent third parties. NutriGoal may receive referral or partnership compensation from some of them, which we disclose where required. We do not guarantee any third party's products, services, prices, qualifications or conduct.`,
      ] },
      { h: "8. Assistant, voice and photo features", p: [
        `The NutriGoal Assistant helps with logistics (orders, ticket status, reminders, finding stores) and does not give medical advice. Voice features may send audio or transcripts to service providers to convert speech to text. The optional photo body scan samples skin tone in your browser and, only if you choose, sends the photo once to an AI provider for a rough estimate; the photo is not saved by NutriGoal.`,
      ] },
      { h: "9. Organizations", p: [
        `If you join an organization (such as an employer, health plan or school) with its invite link or code, that organization sees only de-identified totals for groups of five or more people. It never receives your name, contact details, health information, tickets or plans, and your clinician is not told which organization, if any, sponsors you. Joining is voluntary and you can leave at any time in Membership.`,
      ] },
      { h: "10. Reminders and messages", p: [
        `We send in-app notifications, reminders and nudges that you can adjust or turn off in Membership → Settings. Account and payment messages can't be turned off while your account is open.`,
      ] },
      { h: "11. Closing your account", p: [
        `You may ask us to close your account and delete or export your information through our contact page (topic "Privacy or my data"). We keep some records where the law requires it, as described in the Privacy Policy.`,
      ] },
    ],
  },

  consent: {
    id: "consent",
    title: "Member Consent Form",
    short: "Member Consent Form",
    audience: "Members",
    version: V,
    summary: "Your informed consent to receive nutrition guidance through NutriGoal and to the use of your information to provide it.",
    sections: [
      { h: "Consent to receive guidance", p: [
        `I ask for and consent to nutrition guidance from independent licensed clinicians through NutriGoal, based on the information, records and photos I choose to provide. I understand this guidance is delivered asynchronously ("store and forward"), without a physical examination.`,
      ] },
      { h: "Benefits, risks and alternatives", p: [
        `I understand possible benefits include convenient access to credentialed clinicians and a written plan for my goal. I understand the risks include that guidance may be incomplete or less suitable if my information is incomplete or inaccurate, that a clinician may miss something an in-person exam would find, that technology can fail or be delayed, and that, despite safeguards, information sent electronically could be accessed without authorization. I understand I can instead see a physician, registered dietitian or other professional in person.`,
      ] },
      { h: "Emergencies and safety", p: [
        `I understand NutriGoal is not for emergencies. I will call 911 (or my local emergency number) for any emergency, and call or text 988 if I am in crisis. I will consult my own physician before major changes to my diet, exercise or medications, and I will not stop or change prescribed medication based on NutriGoal content without talking to my prescriber.`,
      ] },
      { h: "Use and sharing of my information", p: [
        `I consent to NutriGoal collecting, using, storing and sharing my personal and health information, including my demographics, biometrics, lab values, uploaded reports, tickets, plans and messages, to provide the Services: with the clinician assigned to my ticket; with authorized NutriGoal staff for care operations, quality, safety, payment and support; with service providers bound by confidentiality (such as hosting, payment, sign-in and AI-processing providers); and as required by law. If I join an organization, I consent to my information being included in de-identified totals for groups of five or more people. More detail is in the Privacy Policy.`,
      ] },
      { h: "Automated and AI-assisted tools", p: [
        `I understand some features use automated and AI tools to organize information, format a clinician's wording or estimate values from a photo I choose to share, and that a licensed clinician reviews and signs every plan.`,
      ] },
      { h: "Electronic records and communications", p: [
        `I consent to receiving records, plans, notices and messages electronically and to my electronic acceptance of this form serving as my signature.`,
      ] },
      { h: "My choices", p: [
        `I may withdraw this consent at any time through the contact page or by closing my account. Withdrawing stops future services but does not undo uses and disclosures already made in reliance on it. I confirm I am at least 18 years old, that I have read this form, and that I had the chance to ask questions before agreeing.`,
      ] },
    ],
  },

  clinician: {
    id: "clinician",
    title: "Clinician Services Agreement",
    short: "Clinician Services Agreement",
    audience: "Clinicians (physicians and registered dietitians)",
    version: "2026-12-20", // new pay rates: clinicians re-accept; members' documents keep V
    summary: "The terms for licensed clinicians who answer goal tickets on NutriGoal.",
    sections: [
      { h: "1. Independent contractor", p: [
        `You provide professional services to NutriGoal members as an independent contractor, not as an employee, partner, joint venturer or agent of ${N}. You control how you exercise your professional judgment. You are not entitled to employee benefits, and you are solely responsible for your own taxes, business expenses and insurance. NutriGoal will issue tax forms as required by law.`,
      ] },
      { h: "2. Licensure and credentials", p: [
        `You represent and warrant that you hold, and will maintain, an active, unrestricted license or credential to practice your profession in every jurisdiction where you serve a member; that you have a valid NPI where applicable; that you are not excluded, debarred or suspended from any federal or state healthcare program; and that everything in your application is true. You consent to NutriGoal verifying your credentials through the NPPES NPI Registry, state licensing boards, credentialing bodies and exclusion lists, now and periodically. You will tell NutriGoal within two business days of any investigation, discipline, restriction, lapse, malpractice claim or exclusion. You will serve only members located in jurisdictions where you are authorized to practice.`,
      ] },
      { h: "3. Professional liability insurance", p: [
        `You will maintain, at your own cost, professional liability (malpractice) insurance with limits of at least $1,000,000 per claim and $3,000,000 aggregate (or the minimum your jurisdiction requires, if higher) that covers the services you provide through NutriGoal, and provide proof on request.`,
      ] },
      { h: "4. Standards of practice", p: [
        `You will practice within your scope and the standard of care, use evidence-based methods you have used and seen work in practice, write and sign each plan yourself, and keep your plan within the member's goal. You will decline or refer any ticket outside your scope or competence, and you will direct a member to emergency services or in-person care whenever their information suggests urgency. You are solely responsible for the content of the plans you sign, including when you use NutriGoal's optional wording assistance, which is disclosed automatically on the plan.`,
      ] },
      { h: "5. Turnaround", p: [
        `You will aim to sign each accepted ticket within 48 hours of assignment and keep your weekly capacity accurate. NutriGoal may reassign tickets to protect members' timelines.`,
      ] },
      { h: "6. Compensation", p: [
        `NutriGoal pays you the per-plan rate shown in your clinician portal for each plan you sign and deliver (currently $40 for physicians and $17.50 for registered dietitians, plus $13.13 for each new member's intake review), paid monthly in arrears to the payout method on file. NutriGoal may withhold payment for plans that are incomplete, outside the member's goal, or subject to a member complaint under review, and may change rates for future plans with 30 days' notice. Referral links are a convenience; NutriGoal does not pay for referrals of members.`,
      ] },
      { h: "7. Confidentiality and health information", p: [
        `You will keep all member information confidential and use it only to answer the ticket assigned to you, in compliance with HIPAA and applicable state privacy laws. You will not download, copy, export or share member information except as needed for that ticket, and you will not use NutriGoal member information to solicit members for services outside NutriGoal. You will report any actual or suspected unauthorized access or disclosure to NutriGoal within 24 hours and sign any business associate or data-protection agreement NutriGoal reasonably requires.`,
      ] },
      { h: "8. Content and intellectual property", p: [
        `You grant ${N} a perpetual, irrevocable, worldwide, royalty-free license to host, store, display, deliver, archive and use the plans and notes you create through NutriGoal to provide the Services and, in de-identified form, to improve quality and train staff. You keep your general professional knowledge and know-how. The NutriGoal platform, software and brand remain NutriGoal's property.`,
      ] },
      { h: "9. Indemnification", p: [
        `You will defend, indemnify and hold harmless ${N} and its officers, directors, employees and agents from any claims, damages, liabilities, costs and expenses (including reasonable attorneys' fees) arising out of or relating to your professional services, any negligence, malpractice or misconduct, your breach of this Agreement, any inaccurate statement about your credentials, or your violation of law.`,
      ] },
      { h: "10. Limitation of liability", p: [
        `TO THE FULLEST EXTENT PERMITTED BY LAW, NUTRIGOAL'S TOTAL LIABILITY TO YOU UNDER OR RELATING TO THIS AGREEMENT WILL NOT EXCEED THE AMOUNTS PAID TO YOU UNDER IT IN THE THREE MONTHS BEFORE THE CLAIM, AND NUTRIGOAL WILL NOT BE LIABLE FOR ANY INDIRECT, CONSEQUENTIAL, SPECIAL OR PUNITIVE DAMAGES OR LOST PROFITS.`,
      ] },
      { h: "11. Term and termination", p: [
        `Either party may end this Agreement at any time on notice. NutriGoal may suspend or end your access immediately if your license or insurance lapses, you are excluded or disciplined, a member's safety is at risk, or you breach this Agreement. On termination you will complete or release open tickets as NutriGoal directs, and NutriGoal will pay for plans properly delivered before termination. Sections 2 (reporting obligations), 3, 7, 8, 9, 10 and 12 survive.`,
      ] },
      { h: "12. Disputes", p: [
        `This Agreement is governed by the dispute-resolution, arbitration, class-action waiver and governing-law sections of the Terms of Service, which apply to you as a business user.`,
      ] },
    ],
  },

  organization: {
    id: "organization",
    title: "Organization Agreement",
    short: "Organization Agreement",
    audience: "Organizations (employers, health plans, schools, unions and other partners)",
    version: V,
    summary: "The terms for organizations that offer NutriGoal to their people and view de-identified wellness reports.",
    sections: [
      { h: "1. Authority", p: [
        `The person accepting this Agreement represents that they are authorized to bind the organization they register ("Organization"). This Agreement adds to the Terms of Service.`,
      ] },
      { h: "2. The services", p: [
        `NutriGoal provides the Organization with an invite link and code, an organization portal and de-identified wellness reporting about people who choose to join (the "Organization Services"). People who join use NutriGoal as members under the Member Terms; their relationship with NutriGoal and with their clinicians is their own.`,
      ] },
      { h: "3. Quotes, fees and payment", p: [
        `Pricing is set only in a written quote or order form agreed by both parties ("Order Form"), which controls if it conflicts with this Agreement. Until an Order Form is agreed, the Organization's account is a pilot with no charge. Unless the Order Form says otherwise, invoices are due within 30 days, unpaid amounts accrue interest at 1.5% per month (or the maximum allowed by law, if lower), fees are exclusive of taxes, and NutriGoal may suspend the Organization Services for non-payment after notice.`,
      ] },
      { h: "4. De-identified data only", p: [
        `The Organization will receive only de-identified, aggregated information. NutriGoal withholds any view describing fewer than five people and rounds shares. The Organization will not, and will not allow anyone to: (a) attempt to identify any individual or learn whether a particular person joined; (b) combine NutriGoal reports with other data to identify individuals; (c) ask employees, members or students to disclose their NutriGoal participation, tickets, plans or health information; or (d) use NutriGoal information to make or influence any decision about employment, compensation, promotion, discipline, insurance coverage, premiums, underwriting, eligibility or benefits.`,
      ] },
      { h: "5. Voluntary participation and wellness-program compliance", p: [
        `Participation must be voluntary. The Organization will not require participation, penalize anyone for not joining, or tie any reward to a health outcome, and is solely responsible for its own benefit and wellness programs complying with applicable law, including ERISA, the ADA, GINA, HIPAA's wellness-program rules and state law. The Organization will not send NutriGoal any protected health information unless the parties first sign a business associate agreement.`,
      ] },
      { h: "6. Organization responsibilities", p: [
        `The Organization is responsible for its communications about NutriGoal (which must not describe NutriGoal as medical care or promise results), for the accuracy of the eligible headcount it provides, for keeping its portal credentials secure, and for its users' compliance with this Agreement.`,
      ] },
      { h: "7. Confidentiality", p: [
        `Each party will protect the other's non-public business information with reasonable care and use it only for this Agreement. NutriGoal's pricing, Order Forms, reports and portal are NutriGoal confidential information.`,
      ] },
      { h: "8. Ownership and license", p: [
        `NutriGoal owns the Organization Services, the reports and all aggregated and de-identified data. NutriGoal grants the Organization a non-exclusive, non-transferable license, during the term, to use reports internally to understand and improve its wellness offerings. NutriGoal may use the Organization's name and logo to identify it as a customer unless the Organization opts out in writing.`,
      ] },
      { h: "9. Disclaimers", p: [
        `NUTRIGOAL DOES NOT GUARANTEE ANY ENROLLMENT, ENGAGEMENT, HEALTH OUTCOME, COST SAVING OR RETURN ON INVESTMENT. REPORTS ARE ESTIMATES BASED ON SELF-REPORTED AND PARTIAL DATA. THE DISCLAIMERS IN THE TERMS OF SERVICE APPLY.`,
      ] },
      { h: "10. Limitation of liability", p: [
        `TO THE FULLEST EXTENT PERMITTED BY LAW, NUTRIGOAL'S TOTAL LIABILITY UNDER OR RELATING TO THIS AGREEMENT WILL NOT EXCEED THE FEES THE ORGANIZATION PAID UNDER IT IN THE 12 MONTHS BEFORE THE CLAIM, AND NUTRIGOAL WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR LOST PROFITS, REVENUE OR SAVINGS.`,
      ] },
      { h: "11. Indemnification", p: [
        `The Organization will defend, indemnify and hold harmless ${N} and its officers, directors, employees and agents from any claims, damages, penalties, costs and expenses (including reasonable attorneys' fees) arising out of or relating to the Organization's breach of sections 4–6, its benefit or wellness programs, its employment or coverage decisions, its communications to its people, or its violation of law.`,
      ] },
      { h: "12. Term and termination", p: [
        `This Agreement runs while the Organization has an account, and any Order Form runs for its stated term. Either party may end the pilot at any time. NutriGoal may suspend or terminate the Organization Services immediately if the Organization breaches section 4 or 5. When the Organization Services end, members who joined may keep their individual NutriGoal accounts.`,
      ] },
      { h: "13. Disputes", p: [
        `The dispute-resolution, arbitration (under the AAA Commercial Arbitration Rules), class-action waiver and governing-law sections of the Terms of Service apply.`,
      ] },
    ],
  },

  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    short: "Privacy Policy",
    audience: "Everyone",
    version: V,
    summary: "What information NutriGoal collects, how we use and share it, and your choices, including our consumer health data notice.",
    sections: [
      { h: "1. Scope", p: [
        `This Privacy Policy explains how ${N} collects, uses, shares and protects personal information when you use the Services. Where NutriGoal handles protected health information as a business associate of a HIPAA-covered entity, HIPAA and the applicable agreement also govern that information.`,
      ] },
      { h: "2. Information we collect", p: [
        `• Account information: name, email, password (stored only as a hash), role, and sign-in provider identifiers.`,
        `• Demographics: age, gender, occupation, location, household, languages, cultural background, eating pattern and cuisines you choose to share.`,
        `• Health information (consumer health data): biometrics, goals, weigh-ins, nutrition logs, lab values, medications and conditions you enter, uploaded reports, connected health records, tickets, plans and clinician notes.`,
        `• Photos you choose to use for a body scan (processed but not stored by NutriGoal) and avatar choices.`,
        `• Payment information: handled by our payment processor; we receive confirmation, amounts and limited card details, never full card numbers.`,
        `• Clinician information: license, NPI, registry and verification results, payouts and performance data.`,
        `• Organization information: contacts, eligible headcount and quote requests.`,
        `• Usage and device information: pages and features used, timestamps, device and browser type, and, for members who accept analytics cookies, the pages they visit in the member area (see the Cookie Policy).`,
      ] },
      { h: "3. How we use information", p: [
        `We use information to provide the Services (routing tickets, delivering plans, building your avatar and food guides), process payments, verify clinicians, communicate with you, keep the Services safe and secure, comply with law, enforce our terms, and improve the Services. NutriGoal management uses analytics from consenting members to understand which features help members and to fix problems. We create de-identified and aggregated data that cannot reasonably identify you and may use it for any lawful purpose.`,
      ] },
      { h: "4. How we share information", p: [
        `• With the clinician assigned to your ticket, and with authorized NutriGoal staff who need it for care operations, quality, support and payment.`,
        `• With service providers who process it for us under confidentiality obligations, such as cloud hosting, payment processing, sign-in, mapping and AI processing when you use AI features.`,
        `• With organizations you join: de-identified totals for groups of five or more only.`,
        `• With marketplace partners only when you choose to connect with them.`,
        `• When required by law or legal process, to protect rights, safety and security, or in connection with a merger, acquisition or sale of assets (subject to this policy).`,
        `• With your consent.`,
        `NutriGoal does not sell personal information or consumer health data and does not share it for cross-context behavioral advertising.`,
      ] },
      { h: "5. Consumer health data notice", p: [
        `We collect the consumer health data described in section 2 to provide the Services you request, and we share it only as described in section 4. You may access, export or delete your consumer health data and withdraw consent through our contact page. We do not use consumer health data for advertising.`,
      ] },
      { h: "6. Your choices and rights", p: [
        `You can update most information in your account and change notification, privacy and cookie settings in Membership → Settings. Depending on where you live, you may have rights to access, correct, delete or port your information, to opt out of certain processing, and to appeal our decision. Submit requests through our contact page (topic "Privacy or my data"); we will verify your identity before acting and will not discriminate against you for exercising your rights. We honor Global Privacy Control signals as an opt-out of analytics cookies.`,
      ] },
      { h: "7. Retention", p: [
        `We keep information while your account is open and afterward as needed to provide records you ask for, comply with legal, tax, medical-record and audit obligations, resolve disputes and enforce agreements. Member analytics are deleted after 13 months, or sooner if you turn them off.`,
      ] },
      { h: "8. Security", p: [
        `We use administrative, technical and physical safeguards, including encryption in transit, hashed passwords, role-based access and audit records. No system is perfectly secure, and we cannot guarantee the security of information.`,
      ] },
      { h: "9. Children", p: [
        `NutriGoal is only for adults 18 and older. We do not knowingly collect information from children.`,
      ] },
      { h: "10. Changes and contact", p: [
        `We may update this policy and will notify you of material changes. Contact us through our contact page with any questions.`,
      ] },
    ],
  },

  cookies: {
    id: "cookies",
    title: "Cookie Policy",
    short: "Cookie Policy",
    audience: "Everyone",
    version: V,
    summary: "The cookies NutriGoal uses: essential cookies for everyone, and analytics cookies only for members who accept them.",
    sections: [
      { h: "1. Essential cookies (everyone)", p: [
        `These keep the Services working and secure and are always on:`,
        `• ng_session: keeps you signed in (up to 7 days).`,
        `• ng_oauth: protects sign-in with Google, Apple or your organization's SSO (about 10 minutes).`,
        `• ng_consent: remembers your cookie choice (12 months).`,
      ] },
      { h: "2. Analytics cookies (members only, with your permission)", p: [
        `If you are signed in as a member and choose "Accept analytics," NutriGoal sets ng_aid, a random identifier, for 12 months. It lets NutriGoal management see which pages and features members use, so we can improve them. We record the page (with ticket and record numbers removed) and the time, linked to your member account. We do not record what you type, your health values or anything inside your tickets.`,
        `These are first-party cookies: the data stays with NutriGoal and is not shared with advertisers or used for advertising. Analytics cookies are never set for clinicians, organizations, NutriGoal staff or visitors who aren't signed in as members, and are not set if your browser sends a Global Privacy Control signal.`,
      ] },
      { h: "3. Cookies set by others", p: [
        `When you pay, our payment processor sets its own cookies on its checkout pages. Sign-in providers may set cookies on their own sites. Those are governed by their policies.`,
      ] },
      { h: "4. Your choices", p: [
        `Members can change their choice any time in Membership → Settings → Cookies. Turning analytics off deletes the analytics cookie and the analytics history linked to your account. You can also block or delete cookies in your browser; blocking essential cookies will stop sign-in from working.`,
      ] },
    ],
  },
};

export const DOC_ORDER: DocId[] = ["terms", "member", "consent", "clinician", "organization", "privacy", "cookies"];

/** Documents each account type must accept (current versions). */
export const REQUIRED: Record<"member" | "clinician" | "manager" | "org_manager", DocId[]> = {
  member: ["terms", "member", "consent", "privacy"],
  clinician: ["terms", "clinician", "privacy"],
  org_manager: ["terms", "organization", "privacy"],
  manager: ["terms", "privacy"],
};

export const docUrl = (id: DocId) => `/legal/${id}`;

/** Contract layout: "1. Agreement" → { num: "1", title: "AGREEMENT" }; unnumbered headings are numbered in order. */
export function contractSections(doc: LegalDoc) {
  return doc.sections.map((s, i) => {
    const m = s.h.match(/^(\d+)\.\s*(.*)$/);
    let letter = 0;
    return {
      num: m ? m[1] : String(i + 1),
      title: (m ? m[2] : s.h).toUpperCase(),
      paras: s.p.map((p) => (p.startsWith("• ") ? { kind: "item" as const, label: `(${String.fromCharCode(97 + letter++)})`, text: p.slice(2) } : { kind: "para" as const, label: "", text: p })),
    };
  });
}

/** Opening paragraph in the style of a contract preamble. */
export function contractPreamble(doc: LegalDoc) {
  const party = doc.id === "organization" ? "the organization on whose behalf it is accepted" : doc.id === "clinician" ? "the licensed clinician accepting it" : doc.id === "privacy" || doc.id === "cookies" ? "users of the NutriGoal website and mobile application" : "the person accepting it";
  return `This ${doc.title} (this "${doc.id === "privacy" || doc.id === "cookies" ? "Policy" : doc.id === "consent" ? "Consent" : "Agreement"}") is made by ${LEGAL.name} ("NutriGoal") and ${party}, and is effective as of ${LEGAL.effective}. ${doc.summary}`;
}
