const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('aitrol-pharmacy-user'));
  } catch {
    return null;
  }
};

export const useAuth = () => ({ user: readUser() });
