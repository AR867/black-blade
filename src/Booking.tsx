import {useState, type FormEvent} from 'react'
import {CalendarDays, Check, X} from 'lucide-react'
import {masters,services,rub} from './data'

type Visit = {id:string; service:string; master:string; date:string; time:string; name:string; phone:string}
const key = 'black-blade-visits-v1'
const studioTime = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const minutes = (time:string) => Number(time.slice(0,2))*60 + Number(time.slice(3))
const displayDate = (date:string) => new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(new Date(date+'T12:00:00'))

function readVisits(): Visit[] {
  try { const records = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(records) ? records : [] }
  catch { return [] }
}

export function Booking({initial,close}:{initial:{service?:string;master?:string};close:()=>void}) {
  const [service,setService] = useState(initial.service ?? '')
  const [master,setMaster] = useState(initial.master ?? '')
  const [date,setDate] = useState('')
  const [time,setTime] = useState('')
  const [error,setError] = useState('')
  const [saved,setSaved] = useState<Visit>()
  const [records,setRecords] = useState(readVisits)
  const [today,now] = studioTime.format(new Date()).split(' ')
  const limit = studioTime.format(new Date(Date.now()+30*86400000)).split(' ')[0]
  const selection = services.find(item=>item.id===service)
  const availableMasters = masters.filter(item=>!selection || item.cats.includes(selection.category))
  const availableServices = services.filter(item=>!master || masters.find(person=>person.id===master)?.cats.includes(item.category))
  function slots(visits:Visit[], currentTime = now) {
    if (!selection || !master || date<today || date>limit) return []
    return Array.from({length:22},(_,index)=>600+index*30)
      .filter(start=>start+selection.minutes<=1260 && (date!==today || start>minutes(currentTime)))
      .filter(start=>!visits.some(visit=>visit.master===master && visit.date===date &&
        start<minutes(visit.time)+(services.find(item=>item.id===visit.service)?.minutes ?? 60) &&
        start+selection.minutes>minutes(visit.time)))
      .map(start=>String(Math.floor(start/60)).padStart(2,'0')+':'+String(start%60).padStart(2,'0'))
  }

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const phone = String(data.get('phone') ?? '').trim()
    const digits = phone.replace(/\D/g,'')
    if (name.length<2 || !/\p{L}/u.test(name)) {setError('Укажите имя, чтобы мы могли к вам обратиться.');return}
    if (!/^[+\d()\s-]+$/.test(phone) || digits.length<10 || digits.length>15) {setError('Введите корректный номер телефона.');return}
    const latest = readVisits()
    if (!slots(latest,studioTime.format(new Date()).split(' ')[1]).includes(time)) {
      setRecords(latest);setTime('');setError('Это время уже недоступно. Выберите другое.');return
    }
    const visit = {id:crypto.randomUUID(),service,master,date,time,name,phone}
    try {localStorage.setItem(key,JSON.stringify([...latest,visit]));setSaved(visit);setError('')}
    catch {setError('Браузер не разрешил сохранить запись. Проверьте настройки хранения данных.')}
  }

  return <div className="booking">
    <button className="icon close" onClick={close} aria-label="Закрыть"><X/></button>
    {saved ? <div className="success"><Check size={36}/><h2>Визит сохранён</h2><p>{saved.name}, ваша запись на услугу «{selection?.name}» у барбера {masters.find(item=>item.id===saved.master)?.name} сохранена на {displayDate(saved.date)} в {saved.time}.</p><p className="muted">Запись сохранена на этом устройстве.</p><button className="btn" onClick={close}>Готово</button></div> :
    <><div className="kicker"><CalendarDays size={16}/> Онлайн-запись</div><h2>Запланируйте визит</h2><p className="muted">Выберите удобное время по Екатеринбургу.</p>
    <form onSubmit={submit}>
      <div className="fields">
        <label>Услуга<select required value={service} onChange={e=>{setService(e.target.value);setTime('');setError('')}}><option value="">Выберите услугу</option>{availableServices.map(item=><option key={item.id} value={item.id}>{item.name} · {rub(item.price)}</option>)}</select></label>
        <label>Барбер<select required value={master} onChange={e=>{setMaster(e.target.value);setTime('');setError('')}}><option value="">Выберите барбера</option>{availableMasters.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label>Дата<input type="date" required min={today} max={limit} value={date} onInput={e=>{setDate(e.currentTarget.value);setTime('');setError('')}}/></label>
        <label>Время<select required value={time} disabled={!service || !master || !date} onChange={e=>{setTime(e.target.value);setError('')}}><option value="">{service && master && date && !slots(records).length?'Нет свободного времени':'Выберите время'}</option>{slots(records).map(slot=><option key={slot}>{slot}</option>)}</select></label>
        <label>Ваше имя<input name="name" required autoComplete="name" minLength={2} maxLength={70} placeholder="Имя"/></label>
        <label>Телефон<input name="phone" type="tel" required autoComplete="tel" maxLength={25} placeholder="+7 (___) ___-__-__"/></label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {selection && <p className="booking-total">{rub(selection.price)} · {selection.minutes} мин</p>}
      <button className="btn" type="submit">Подтвердить запись</button>
      <p className="muted demo-note">Учебная запись. Используйте вымышленные контакты. Данные сохраняются только в этом браузере.</p>
    </form></>}
  </div>
}
