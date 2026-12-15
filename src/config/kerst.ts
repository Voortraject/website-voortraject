/**
 * Tot wanneer de kerstaankleding zichtbaar is (muts, slinger en boompjes, zie
 * src/components/Kerst.tsx). Daarna verdwijnt hij vanzelf, zonder deploy.
 * Volgend jaar opnieuw: zet hier een begin en een nieuw einde neer.
 */
const KERST_EINDE = new Date("2027-01-01T00:00:00+01:00");

export const isKerst = (nu: Date = new Date()): boolean => nu < KERST_EINDE;
