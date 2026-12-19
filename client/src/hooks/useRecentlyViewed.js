const KEY = 'cd_recent';
export const getRecent = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export const addRecent = (id) => { const l = [id, ...getRecent().filter((x) => x !== id)].slice(0, 8); localStorage.setItem(KEY, JSON.stringify(l)); };
