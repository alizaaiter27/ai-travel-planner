export const THEME_KEY = "theme";

// Runs in <head> before the page is painted, so the colours never flash.
// Without a saved choice the device's own setting decides.
export const THEME_SCRIPT = `var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme:dark)").matches)`;
