export const getUserDisplayName = (user) => (
  [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email || 'Farmacia'
);
