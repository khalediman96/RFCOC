import type { FamilyMember } from "../models/Household.model.js";

/** Shared demo household used in seed and dev SSP auto-provision. */
export const DEMO_FAMILY_MEMBERS: FamilyMember[] = [
  {
    emiratesId: "784199012345671",
    fullName: "Salem Al Neyadi",
    relationship: "Head of Household",
    isHeadOfHousehold: true,
    isEligibleHoH: false,
    mobile: "+971 56 758 3627",
    age: 36,
    gender: "MALE",
  },
  {
    emiratesId: "784198512345672",
    fullName: "Maryam Al Neyadi",
    relationship: "Spouse",
    isHeadOfHousehold: false,
    isEligibleHoH: true,
    age: 28,
    gender: "FEMALE",
  },
  {
    emiratesId: "784201012345673",
    fullName: "Khalid Al Neyadi",
    relationship: "Son",
    isHeadOfHousehold: false,
    isEligibleHoH: true,
    age: 8,
    gender: "MALE",
  },
  {
    emiratesId: "784201512345674",
    fullName: "Hessa Al Neyadi",
    relationship: "Daughter",
    isHeadOfHousehold: false,
    isEligibleHoH: true,
    age: 5,
    gender: "FEMALE",
  },
  {
    emiratesId: "784201812345675",
    fullName: "Omar Al Neyadi",
    relationship: "Son",
    isHeadOfHousehold: false,
    isEligibleHoH: true,
    age: 3,
    gender: "MALE",
  },
];