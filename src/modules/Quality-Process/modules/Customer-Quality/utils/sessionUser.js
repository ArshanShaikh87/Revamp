import { EIGHT_D_ADMIN_VALUE } from '../constants/customerQualityConstants';
const EIGHT_D_ADMIN_KEY = '8D_ADMIN';
const NOT_ADMIN = '0';

/**
 * Legacy flag that lets a user see complaints of all plants.
 * Defaults to "not admin" so a missing value shows only the user's own plants.
 */
export const getEightDAdminFlag = () => {
  try {
    return localStorage.getItem(EIGHT_D_ADMIN_KEY) ?? NOT_ADMIN;
  } catch {
    return NOT_ADMIN; // storage blocked (private mode etc.)
  }
  
};
/** True for corporate 8D admins (Loc Auth / Corporate Dashboard tabs, "Check for Admin"). */
export const isEightDAdmin = () => getEightDAdminFlag() === EIGHT_D_ADMIN_VALUE;