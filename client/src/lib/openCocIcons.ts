/** Public `/images` assets used on the Open CoC summary / review page. */
export const OPEN_COC_ICONS = {
  applicantMale: "/images/Adult-Male-Emirati.svg",
  applicantFemale: "/images/Adult-Female-Emirati.svg",
  unknown: "/images/unknown.svg",
  /** Summary strip */
  document: "/images/document.svg",
  totalMembers: "/images/Total_Members.svg",
  notEligible: "/images/Ineligible_Members.svg",
  benefitAmount: "/images/Benefit Amount Blue.svg",
  members: "/images/Ineligible_Members.svg",
  ineligibleMembers: "/images/Ineligible Members.svg",
  archive: "/images/archive.svg",
  moneyBag: "/images/Money Bag.svg",
  newProcess: "/images/new_process.svg",
  applicationStatus: "/images/Application_Status.svg",
  submissionChannel: "/images/Submission_Channel.svg",
  bankStatements: "/images/Bank_Statements.svg",
  bankFiles: "/images/BankFiles.svg",
  regularCase: "/images/Regular_Case.svg",
  contract: "/images/Contract.svg",
  declaration: "/images/Declaration.svg",
  history: "/images/History.svg",
  search: "/images/search_icon_.png",
  siteVisit: "/images/Contract.svg",
  pdf: "/images/PDFIcon.svg",
  eye: "/images/eye.svg",
  download: "/images/download.svg",
} as const;

export type OpenCocIconSrc = (typeof OPEN_COC_ICONS)[keyof typeof OPEN_COC_ICONS];
