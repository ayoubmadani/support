import Cookies from 'js-cookie';

const KEY = 'support_access_token';

export const getToken  = ()        => Cookies.get(KEY);
export const setToken  = (token)   => Cookies.set(KEY, token, { expires: 7, sameSite: 'strict' });
export const clearToken = ()       => Cookies.remove(KEY);
export const isLoggedIn = ()       => Boolean(Cookies.get(KEY));
