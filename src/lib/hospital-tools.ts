import { addMonths, completedMonths, isIsoDate } from "./rules/dates";
import { proportion } from "./rules/money";

export type RoomSimInput = {
  sumInsuredRupees: number;
  limitPercent: number;
  roomRentRupees: number;
  stayDays: number;
  reducedChargesRupees: number;
  exemptChargesRupees: number;
};

export type RoomSimResult = {
  limitPerDayPaise: number;
  rentPerDayPaise: number;
  isOverLimit: boolean;
  roomDifferencePaise: number;
  reducedDifferencePaise: number;
  overSumInsuredPaise: number;
  totalPaise: number;
  insurerPaise: number;
  familyPaise: number;
  roomSwitchSavingsPaise: number;
};

const safeInt = (value: number) => (Number.isFinite(value) && value > 0 ? Math.round(value) : 0);

/**
 * Interactive hospital pre-admission simulator backed by Haq's exact whole-paise proportion math.
 * Returns null if required positive inputs (sum insured, limit, room rent, stay days) are missing.
 */
export function simulateRoomRent(input: RoomSimInput): RoomSimResult | null {
  const sumInsuredPaise = safeInt(input.sumInsuredRupees) * 100;
  const limitHundredths = Number.isFinite(input.limitPercent) && input.limitPercent > 0 ? Math.round(input.limitPercent * 100) : 0;
  const rentPerDayPaise = safeInt(input.roomRentRupees) * 100;
  const days = safeInt(input.stayDays);
  const reducedPaise = safeInt(input.reducedChargesRupees) * 100;
  const exemptPaise = safeInt(input.exemptChargesRupees) * 100;

  if (sumInsuredPaise <= 0 || limitHundredths <= 0 || limitHundredths > 10_000 || rentPerDayPaise <= 0 || days <= 0) {
    return null;
  }

  const limitPerDayPaise = proportion(sumInsuredPaise, limitHundredths, 10_000);
  const roomTotalPaise = rentPerDayPaise * days;
  const totalPaise = roomTotalPaise + reducedPaise + exemptPaise;
  const isOverLimit = rentPerDayPaise > limitPerDayPaise;

  const roomDifferencePaise = isOverLimit ? (rentPerDayPaise - limitPerDayPaise) * days : 0;
  const reducedDifferencePaise = isOverLimit
    ? reducedPaise - proportion(reducedPaise, limitPerDayPaise, rentPerDayPaise)
    : 0;
  const payablePaise = totalPaise - roomDifferencePaise - reducedDifferencePaise;
  const insurerPaise = Math.min(payablePaise, sumInsuredPaise);
  const overSumInsuredPaise = Math.max(0, payablePaise - insurerPaise);
  const familyPaise = totalPaise - insurerPaise;

  return {
    limitPerDayPaise,
    rentPerDayPaise,
    isOverLimit,
    roomDifferencePaise,
    reducedDifferencePaise,
    overSumInsuredPaise,
    totalPaise,
    insurerPaise,
    familyPaise,
    roomSwitchSavingsPaise: roomDifferencePaise + reducedDifferencePaise,
  };
}

export type WaitSimResult = {
  completed: number;
  required: number;
  waitEnds: string;
  isComplete: boolean;
};

/**
 * Interactive TPA waiting-period calculator backed by Haq's exact calendar-month rules.
 * Returns null if dates are invalid or admission precedes policy start.
 */
export function simulateWaitingPeriod(startIso: string, admissionIso: string, requiredMonths: number): WaitSimResult | null {
  const required = safeInt(requiredMonths);
  if (!isIsoDate(startIso) || !isIsoDate(admissionIso) || required <= 0 || admissionIso < startIso) {
    return null;
  }
  const completed = completedMonths(startIso, admissionIso);
  const waitEnds = addMonths(startIso, required);
  return {
    completed,
    required,
    waitEnds,
    isComplete: completed >= required,
  };
}
