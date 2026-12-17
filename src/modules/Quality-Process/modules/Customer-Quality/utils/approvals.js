export const APPROVAL = Object.freeze({ NOT_SENT: 0, PENDING: 1, APPROVED: 2, REJECTED: 3 });
export const ROLE_NAMES = Object.freeze({ QH: 'Quality Head', UH: 'Unit Head' });
const STATUS_LABELS = ['Not Sent', 'Pending Approval', 'Approved', 'Rejected'];

export const statusLabel = (code) => STATUS_LABELS[code] ?? STATUS_LABELS[0];

// The fixed lists of the legacy page (they stay until the people are moved to the QH / UH table): [name, id, plant].
const toApprovers = (rows) => rows.map(([name, id, plant]) => ({ name, id, plant }));
const QUALITY_HEADS = toApprovers([
  ['DMS Support 2', 'dms.support2', 'Testing'], ['Besadmin', 'besadmin', 'Testing'], ['Rajesh Karn', 'rajesh.karn', 'Testing'],
  ['Shruti Salve', 'support.pp6', 'Testing'], ['Milind Patil', 'milind.patil', 'Vapi'], ['Kunal Kulkarni', 'kunal.kulkarni', 'Wada'],
  ['Pranjal Kalita', 'pranjal.kalita', 'Assam'], ['Mandeep Chandel', 'mandeep.chandel', 'Nalagarh'], ['Rajesh Shetty', 'rajesh.shetty', 'Goa'],
  ['Jacob Joshwa', 'jacob.joshwa', 'Vasind'], ['Jasneet Singh', 'jasneet.singh', 'Manpura'], ['Moaz Saqar', 'moaz.saqar', 'Egypt'],
  ['Dorota Graczyk', 'dorota.graczyk', 'Poland'], ['Sven Albinus', 'sven.albinus', 'Germany'], ['Lorranny Mendes', 'lorranny.mendes', 'Brazil'],
  ['Maria Paz', 'maria.paz', 'Colombia'], ['Alejandro Nacianceno', 'alejandro.nacianceno', 'Mexico'], ['Derek Dickens', 'derek.dickens', 'Danville'],
  ['Claire Huang', 'claire.huang', 'EPGL'], ['Wei Liu', 'wei.liu', 'EPSL'], ['Ying Zhang', 'ying.zhang', 'EPHB'],
  ['Nakharin Rittikraisorn', 'nakharin.rittikraisorn', 'EPTL'],
]);
const UNIT_HEADS = toApprovers([
  ['DMS Support 2', 'dms.support2', 'Testing'], ['Besadmin', 'besadmin', 'Testing'], ['Shruti Salve', 'support.pp6', 'Testing'],
  ['Radhakrishna', 'radhakrishna', 'Vapi'], ['Manoj Mahajan', 'manoj.mahajan', 'Wada'], ['Buddhadeb Ghosh', 'buddhadeb.ghosh', 'Assam'],
  ['Thangaraj', 'thangaraj', 'Nalagarh'], ['KY Jose', 'ky.jose', 'Goa'], ['Muralidhar Kini', 'muralidhar.kini', 'Vasind'],
  ['Somdutt Sharma', 'somdutt.sharma', 'Manpura'], ['Moetaz Afify', 'moetaz.afify', 'Egypt'], ['Marek Reinhardt', 'marek.reinhardt', 'Poland'],
  ['Benny Stefanski', 'benny.stefanski', 'Germany'], ['Paulo Costa', 'paulo.costa', 'Brazil'], ['Jose Luis Aragon Nieto', 'jose.aragon', 'Colombia'],
  ['Hector Estrada', 'hector.estrada', 'Mexico'], ['Gang Song', 'gang.song', 'EPGL'], ['Victor li', 'victor.li', 'EPSL'],
  ['Jason Dai', 'jason.dai', 'EPHB'], ['George Wan', 'george.wan', 'EPTL'], ['Pramod Menon', 'pramod.menon', 'Danville'],
]);

/** Two user ids are the same person when the part before an '@' matches, ignoring letter case (legacy userIdsMatch). */
export const userIdsMatch = (first, second) => {
  if (!first || !second) return false;
  const name = (id) => String(id).trim().toLowerCase().split('@')[0];
  return name(first) === name(second);
};

/** Dropdown options of one role: the fixed list plus the users added later (a person in both lists shows once). */
export const approverOptions = (role, addedUsers) => {
  const options = (role === 'QH' ? QUALITY_HEADS : UNIT_HEADS).map(({ name, id, plant }) => ({ value: id, label: name, plant }));
  addedUsers
    .filter((user) => user.role === role)
    .forEach((user) => {
      if (!options.some((option) => userIdsMatch(option.value, user.email))) options.push({ value: user.email, label: user.name, plant: user.plant });
    });
  return options;
};

/** Keeps a head that is already saved on the report selectable even when the lists no longer have him. */
export const withSavedApprover = (options, value, plant) =>
  value && !options.some((option) => userIdsMatch(option.value, value)) ? [{ value, label: value, plant: plant ?? '' }, ...options] : options;

export const plantFor = (options, value, fallback = '') => options.find((option) => userIdsMatch(option.value, value))?.plant ?? (value ? fallback : '');

export const plantOptions = (addedUsers) =>
  [...new Set([...QUALITY_HEADS, ...UNIT_HEADS, ...addedUsers].map((user) => user.plant).filter(Boolean))].sort();

/**
 * What the signed-in user can do on the approval part of the closure page (legacy loadQHApprovalStatus / loadUHApprovalStatus).
 * row is the object of getApprovalStatus.
 */
export const approvalView = (row, userId) => {
  const qhCode = Number(row.n_quality_appr_status) || APPROVAL.NOT_SENT;
  const uhCode = Number(row.n_unit_appr_status) || APPROVAL.NOT_SENT;
  const isCreator = !row.s_created_by || userIdsMatch(userId, row.s_created_by);
  const isQh = userIdsMatch(userId, row.s_quality_head);
  const isUh = userIdsMatch(userId, row.s_unit_head);
  const canSendAgain = (code) => code === APPROVAL.NOT_SENT || code === APPROVAL.REJECTED;
  const qhApproved = qhCode === APPROVAL.APPROVED;
  // A rejection by the unit head also marks the quality head as rejected; the page keeps showing the quality head as approved.
  const unitRejected = qhCode === APPROVAL.REJECTED && uhCode === APPROVAL.REJECTED;
  return {
    qh: {
      code: unitRejected ? APPROVAL.APPROVED : qhCode,
      unitRejected,
      canSend: canSendAgain(qhCode) && isCreator && !isQh,
      canDecide: qhCode === APPROVAL.PENDING && isQh,
    },
    uh: {
      code: uhCode,
      canSend: canSendAgain(uhCode) && qhApproved && isQh,
      waitingForQh: canSendAgain(uhCode) && !qhApproved,
      canDecide: uhCode === APPROVAL.PENDING && isUh,
    },
    qhApproved,
    uhApproved: uhCode === APPROVAL.APPROVED,
    canComplete: qhApproved && uhCode === APPROVAL.APPROVED && isCreator,
    addRole: isCreator ? 'QH' : isQh ? 'UH' : null, // who may add a new head, and of which kind
  };
};