export const ROLE_RANK = { subscriber: 0, author: 1, editor: 2, admin: 3 };
export const ROLES = Object.keys(ROLE_RANK);
export const hasRole = (user, role) => ROLE_RANK[user?.role] >= ROLE_RANK[role];

export const STATUS_LABELS = {
  draft: 'Draft',
  review: 'In review',
  published: 'Published',
  archived: 'Archived',
  pending: 'Pending',
  approved: 'Approved',
  spam: 'Spam',
};

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// photos shipped with the app, offered in the editor as a small media library
export const COVERS = [
  'library', 'reading-corner', 'reading-challenge', 'exams', 'coding-club',
  'computer-lab', 'graduation', 'new-school-year', 'school-bus', 'study-tips',
].map((name) => `/covers/${name}.jpg`);
