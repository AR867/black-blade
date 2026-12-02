import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, MapPin, Menu, Phone, Plus, Scissors, Share2, X} from 'lucide-react'
import {Booking} from './Booking'
import {categories,services,masters,gallery,reviews,nav,rub} from './data'
import '@fontsource-variable/oswald'
import '@fontsource-variable/manrope'
import './style.css'

type Modal = {kind:'booking';service?:string;master?:string} | {kind:'photo';index:number}
const photo = (name:string)=>'./photos/'+name+'.jpg'
const telephone = '+7 (343) 000-00-00'
const map = 'https://www.openstreetmap.org/?mlat=56.8366&mlon=60.5991#map=17/56.8366/60.5991'

function Logo() {
  return <a className="brand" href="#home" aria-label="Black Blade, на главную"><span className="brand-icon"><Scissors size={24} strokeWidth={1.45}/></span><span>BLACK BLADE<small>BARBERSHOP</small></span></a>
}
function Heading({tag,title,text}:{tag?:string;title:string;text?:string}) {
  return <div className="heading">{tag && <div className="kicker">{tag}</div>}<h2>{title}</h2>{text && <p>{text}</p>}</div>
}
function Footer(){
  const [copied,setCopied]=useState(false)
  async function copyLink(){
    try {await navigator.clipboard.writeText(new URL('./',location.href).href);setCopied(true)}
    catch {setCopied(false)}
  }
  const url=encodeURIComponent(new URL('./',location.href).href)
  return <footer><div className="wrap"><div className="footer-main"><Logo/><nav aria-label="Навигация в подвале">{nav.map(([label,id])=><a key={id} href={'#'+id}>{label}</a>)}</nav><div className="social"><span>Поделиться сайтом</span><a href={'https://vk.com/share.php?url='+url} target="_blank" rel="noreferrer">VK</a><a href={'https://t.me/share/url?url='+url+'&text=BLACK%20BLADE%20BARBERSHOP'} target="_blank" rel="noreferrer">Telegram</a><button className="icon" onClick={copyLink} aria-label={copied?'Ссылка скопирована':'Скопировать ссылку'}>{copied?<Check size={17}/>:<Share2 size={17}/>}</button></div></div><div className="footer-end"><span>© {new Date().getFullYear()} BLACK BLADE · Учебный проект</span><span>Екатеринбург · {telephone} · 10:00–21:00</span></div></div></footer>
}
function App(){
  const [category,setCategory]=useState(categories[0])
  const [menu,setMenu]=useState(false)
  const [modal,setModal]=useState<Modal>()
  const dialog=useRef<HTMLDialogElement>(null)
  const open=Boolean(modal)
  useEffect(()=>{
    const node=dialog.current
    if(open && node && !node.open) node.showModal()
    if(!open && node?.open) node.close()
    document.body.classList.toggle('locked',open)
    return ()=>document.body.classList.remove('locked')
  },[open])
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}
    }),{threshold:0.15})
    document.querySelectorAll('.heading').forEach(node=>observer.observe(node))
    return ()=>observer.disconnect()
  },[])
  const book=(service?:string,master?:string)=>{setMenu(false);setModal({kind:'booking',service,master})}
  const slide=(offset:number)=>setModal(current=>current?.kind==='photo'?{kind:'photo',index:(current.index+offset+gallery.length)%gallery.length}:current)
  const image=modal?.kind==='photo'?gallery[modal.index]:undefined

  return <>
    <header className="header"><div className="wrap header-inner"><Logo/><nav id="site-nav" aria-label="Основная навигация" className={menu?'nav open':'nav'}>{nav.map(([label,id])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{label}</a>)}</nav><button className="btn header-book" onClick={()=>book()}>Записаться</button><button className="icon menu" aria-label={menu?'Закрыть меню':'Открыть меню'} aria-controls="site-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
    <main id="home">
      <section className="hero" aria-labelledby="intro-title">
        <img className="hero-photo" src={photo('hero')} alt="" fetchPriority="high"/>
        <div className="wrap hero-copy"><div className="kicker"><span className="line"/> Барбершоп в Екатеринбурге</div><h1 id="intro-title">BLACK <br/>BLADE<span className="blade-mark" aria-hidden="true"/></h1><p>Мужские стрижки, бритьё и уход за бородой в центре Екатеринбурга.</p><div className="actions"><button className="btn" onClick={()=>book()}><CalendarDays size={17}/> Онлайн-запись</button><a className="btn outline" href="#services">Посмотреть цены</a></div></div>
        <div className="wrap hero-foot"><span><MapPin size={16}/> <a href="#contacts">ул. Вайнера, 16</a></span><span><Clock3 size={16}/> Ежедневно 10:00–21:00</span></div>
      </section>
      <section id="services" className="section wrap">
        <Heading title="Услуги и цены"/>
        <div className="filters" aria-label="Категории услуг">{categories.map(item=><button key={item} onClick={()=>setCategory(item)} aria-pressed={category===item}>{item}</button>)}</div>
        <div className="service-grid">{services.filter(item=>category===categories[0] || item.category===category).map(item=><article className="service" key={item.id}><div className="service-info"><h3>{item.name}</h3><span><Clock3 size={14}/> {item.minutes} мин</span></div><strong>{rub(item.price)}</strong><button className="service-book" aria-label={'Записаться на услугу «'+item.name+'»'} onClick={()=>book(item.id)}>Записаться</button></article>)}</div>
      </section>
      <section id="barbers" className="section tinted"><div className="wrap"><Heading tag="Команда" title="Барберы"/><div className="three">{masters.map(person=><article className="person" key={person.id}><div className="portrait"><img src={photo(person.photo)} alt="" loading="lazy"/><span>{person.years}</span></div><div className="person-copy"><div className="kicker">{person.role}</div><h3>{person.name}</h3><p>{person.text}</p><button className="text-button" onClick={()=>book(undefined,person.id)}>Записаться к барберу</button></div></article>)}</div><p className="caption">Вымышленные профили. Портреты приведены для иллюстрации.</p></div></section>
      <section id="gallery" className="section wrap"><Heading tag="Портфолио" title="Стрижки и атмосфера"/><div className="gallery">{gallery.map((item,index)=><button key={item.photo} onClick={()=>setModal({kind:'photo',index})}><img src={photo(item.photo)} alt="" loading="lazy"/><span><small>{item.detail}</small><strong>{item.name}</strong></span><Plus size={20} className="zoom"/></button>)}</div><a className="caption photo-link" href="https://unsplash.com/" target="_blank" rel="noreferrer">Фотографии с Unsplash</a></section>
      <section className="banner"><div className="wrap"><div><div className="kicker">Онлайн-запись</div><h2>Выбери своё время</h2><p>Услуга, барбер и свободный интервал в одной форме.</p></div><button className="btn" onClick={()=>book()}><CalendarDays size={18}/> Записаться</button></div></section>
      <section id="reviews" className="section wrap"><Heading tag="Отзывы" title="После визита" text="Примеры отзывов для учебного проекта."/><div className="three">{reviews.map(review=><figure className="review" key={review.name}><div className="stars" aria-label="5 из 5">★★★★★</div><blockquote>«{review.text}»</blockquote><figcaption><strong>{review.name}</strong><small>{review.service}</small></figcaption></figure>)}</div></section>
      <section id="contacts" className="section tinted"><div className="wrap"><Heading tag="Контакты" title="Где нас найти"/><div className="contacts"><div className="contact-copy"><p><MapPin/> <span>Екатеринбург, ул. Вайнера, 16<small>Адрес для демонстрации</small></span></p><p><Clock3/> <span>Ежедневно, 10:00–21:00</span></p><p><Phone/> <span>{telephone}<small>Демонстрационный номер</small></span></p><div className="actions"><a href={map} target="_blank" rel="noreferrer" className="btn outline">Открыть на карте</a><button className="btn" onClick={()=>book()}>Записаться</button></div></div><div className="map"><iframe title="Карта района улицы Вайнера" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=60.5906%2C56.8318%2C60.6081%2C56.8418&amp;layer=mapnik&amp;marker=56.8366%2C60.5991"/></div></div></div></section>
    </main>
    <Footer/>
    <dialog ref={dialog} aria-label={modal?.kind==='booking'?'Онлайн-запись':'Фотография из галереи'} onCancel={()=>setModal(undefined)} onClick={e=>{if(e.target===e.currentTarget)setModal(undefined)}} onKeyDown={e=>{if(image && e.key==='ArrowLeft')slide(-1);if(image && e.key==='ArrowRight')slide(1)}}>
      {modal?.kind==='booking' && <Booking initial={modal} close={()=>setModal(undefined)}/>}
      {image && <div className="lightbox"><button className="icon close" aria-label="Закрыть" onClick={()=>setModal(undefined)}><X/></button><img src={photo(image.photo)} alt={image.name}/><div><button className="icon" aria-label="Предыдущее фото" onClick={()=>slide(-1)}><ChevronLeft/></button><strong>{image.name}</strong><button className="icon" aria-label="Следующее фото" onClick={()=>slide(1)}><ChevronRight/></button></div></div>}
    </dialog>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
