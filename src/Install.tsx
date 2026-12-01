import {useEffect,useRef,useState} from 'react';
import {Download,Share2,X,Plus,Check} from 'lucide-react';
import {asset} from './data';
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let deferredPrompt:InstallEvent|null=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event as InstallEvent;window.dispatchEvent(new Event('4play-install-ready'));});
export default function StoreInstall(){
  const [prompt,setPrompt]=useState<InstallEvent|null>(deferredPrompt),[hidden,setHidden]=useState(false),[installed,setInstalled]=useState(false);
  const guide=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    setInstalled(matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & {standalone?:boolean}).standalone===true);
    try{setHidden(Date.now()-Number(localStorage.getItem('4play-store-install-dismissed'))<7*86400000);}catch{}
    const offer=()=>setPrompt(deferredPrompt);
    const done=()=>setInstalled(true);
    window.addEventListener('4play-install-ready',offer);window.addEventListener('appinstalled',done);
    if('serviceWorker' in navigator)navigator.serviceWorker.register(asset('sw.js'),{scope:import.meta.env.BASE_URL}).catch(()=>{});
    return()=>{window.removeEventListener('4play-install-ready',offer);window.removeEventListener('appinstalled',done);};
  },[]);
  if(installed||hidden)return null;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  async function install(){if(prompt){await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted')setInstalled(true);setPrompt(null);}else guide.current?.showModal();}
  return <><aside className="store-install"><img src={asset('icons/icon-180.png')} alt=""/><span><b>4PLAY всегда под рукой</b><small>Каталог на главном экране</small></span><button onClick={install}><Download size={16}/>Добавить</button><button aria-label="Скрыть предложение установки" className="install-dismiss" onClick={()=>{setHidden(true);try{localStorage.setItem('4play-store-install-dismissed',String(Date.now()));}catch{}}}><X size={16}/></button></aside>
    <dialog ref={guide} className="install-dialog" onClick={event=>{if(event.target===event.currentTarget)guide.current?.close();}}><button className="icon-button install-close" aria-label="Закрыть" onClick={()=>guide.current?.close()}><X/></button><img className="install-icon" src={asset('icons/icon-180.png')} alt="4PLAY"/><h2>Твоя игра. В одно касание.</h2><p>Добавь 4PLAY на главный экран — магазин будет открываться отдельным приложением.</p><ol>{ios?<><li><Share2/>Открой «Поделиться» в Safari</li><li><Plus/>Выбери «На экран Домой»</li><li><Check/>Нажми «Добавить»</li></>:<><li>Открой меню своего браузера</li><li>Выбери «Установить приложение» или «На главный экран»</li><li>Подтверди добавление</li></>}</ol></dialog></>;
}
