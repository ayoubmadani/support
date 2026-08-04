import Cookies from 'js-cookie';

const KEY = 'support_access_token';

export const getToken  = ()        => Cookies.get(KEY);
export const setToken  = (token)   => Cookies.set(KEY, token, { expires: 7, sameSite: 'strict' });
export const clearToken = ()       => Cookies.remove(KEY);
export const isLoggedIn = ()       => Boolean(Cookies.get(KEY));

function decodeToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export const getRole    = ()       => decodeToken(getToken() ?? '')?.role ?? null;
export const isSupport  = ()       => getRole() === 'SUPPORT';
export const getUserId  = ()       => decodeToken(getToken() ?? '')?.sub ?? null;
