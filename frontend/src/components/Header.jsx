import { useEffect, useState } from 'react'
import { Bell, User } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import NotificationBell from './NotificationBell'

const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

const WEEKDAYS_KM = [
  'ថ្ងៃអាទិត្យ',
  'ថ្ងៃចន្ទ',
  'ថ្ងៃអង្គារ',
  'ថ្ងៃពុធ',
  'ថ្ងៃព្រហស្បតិ៍',
  'ថ្ងៃសុក្រ',
  'ថ្ងៃសៅរ៍',
]

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const MONTHS_KM = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
]

function toKhmerDigits(value) {
  const digits = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']
  return String(value).replace(/\d/g, (d) => digits[Number(d)])
}

function formatHeaderDate(date, lang) {
  const weekday = lang === 'km' ? WEEKDAYS_KM[date.getDay()] : WEEKDAYS_EN[date.getDay()]
  const month = lang === 'km' ? MONTHS_KM[date.getMonth()] : MONTHS_EN[date.getMonth()]
  const day = lang === 'km' ? toKhmerDigits(date.getDate()) : date.getDate()
  const year = lang === 'km' ? toKhmerDigits(date.getFullYear()) : date.getFullYear()

  return lang === 'km'
    ? `${weekday} ${day} ${month} ${year}`
    : `${weekday}, ${month} ${day}, ${year}`
}

function Header({ title = 'Dashboard Overview' }) {
  const { lang, setLang, t } = useLanguage()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const dateLabel = formatHeaderDate(now, lang)
  const timeLabel = now.toLocaleTimeString(lang === 'km' ? 'km-KH' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#EADCE2] bg-white px-6 py-3.5 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate font-serif text-xl leading-snug font-bold text-[#2A2226]">
          {title}
        </h2>
        <p className="truncate text-xs leading-normal text-[#6E5F66]">
          {dateLabel} • {timeLabel}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div
          className="inline-flex items-center rounded-full border border-[#EADCE2] bg-[#FAF7F8] p-0.5 text-xs font-semibold"
          role="group"
          aria-label="Language switcher"
        >
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1 leading-normal transition-colors ${
              lang === 'en'
                ? 'bg-[#C96A88] text-white'
                : 'text-[#6E5F66] hover:text-[#2A2226]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('km')}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1 leading-normal transition-colors ${
              lang === 'km'
                ? 'bg-[#C96A88] text-white'
                : 'text-[#6E5F66] hover:text-[#2A2226]'
            }`}
          >
            ខ្មែរ
          </button>
        </div>

        <button
          type="button"
          className="cursor-pointer  transition-colors hover:bg-[#FDF9FA] hover:text-[#A84F6B]"
          aria-label="Notifications"
          
        >
    
          <NotificationBell />
        </button>

        <div className="flex items-center gap-2.5 pl-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EADCE2] bg-[#F4DCE3]/60 text-[#A84F6B]">
            <User size={17} />
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-semibold text-[#2A2226]">
              {lang === 'km' ? 'អ្នកគ្រប់គ្រង' : 'Admin'}
            </p>
            <p className="text-[11px] text-[#8E7A82]">
              {lang === 'km'
                ? 'អ្នកគ្រប់គ្រងប្រព័ន្ធ'
                : t('receptionOps') || 'Administrator'}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header