// Runs before the page paints, so the reader's theme, accent and text size apply with no flash.
// Mirrors applySettings() in lib/settings.js.
export const SETTINGS_KEY = "ot-settings";

export const SETTINGS_BOOT_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("${SETTINGS_KEY}")||"{}")||{},r=document.documentElement,t=s.theme||"dark";if(t==="system")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";r.dataset.theme=t==="light"?"light":"dark";r.dataset.accent=s.accent||"violet";r.dataset.text=s.textSize||"md";r.dataset.density=s.density||"comfortable";r.dataset.motion=s.reduceMotion?"reduce":"full"}catch(e){}`;
