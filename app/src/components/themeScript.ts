export const STORAGE_KEY = "theme";

/**
 * Runs in <head> before paint: the stored choice wins, otherwise the system
 * setting, so the page never flashes the wrong theme.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem('${STORAGE_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.classList.add(t)}catch(e){document.documentElement.classList.add('dark')}})()`;
