import { SITE } from "@/src/lib/portfolio/site";

const { light, dark } = SITE.themeColor;

/**
 * Keeps the browser-chrome colour (`<meta name="theme-color">`) in step with the portfolio theme.
 * Next emits two theme-color metas keyed on `prefers-color-scheme`, i.e. the OS setting; since the
 * default is dark, a light-OS first visit would otherwise get light chrome around a dark page.
 * Runs right after MUI's InitColorSchemeScript (which sets the `light`/`dark` class on <html>),
 * before first paint, and re-syncs whenever that class changes (toggle) or React re-creates the metas.
 */
const script = `(function(){try{
var root=document.documentElement,light=${JSON.stringify(light)},dark=${JSON.stringify(dark)};
function sync(){
var metas=document.head.querySelectorAll('meta[name="theme-color"]');
if(!metas.length)return;
var color=root.classList.contains('dark')?dark:root.classList.contains('light')?light:dark;
for(var i=0;i<metas.length;i++){
if(metas[i].hasAttribute('media'))metas[i].removeAttribute('media');
if(metas[i].getAttribute('content')!==color)metas[i].setAttribute('content',color);
}}
sync();
var observer=new MutationObserver(sync);
observer.observe(root,{attributes:true,attributeFilter:['class']});
observer.observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:['media','content']});
}catch(e){}})();`;

const ThemeColorSync = () => <script dangerouslySetInnerHTML={{ __html: script }} />;

export default ThemeColorSync;
