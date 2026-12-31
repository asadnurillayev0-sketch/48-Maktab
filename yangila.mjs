import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const fayl = 'src/App.tsx'
const asl = readFileSync(fayl, 'utf8')
let s = asl.replace(/\r\n/g, '\n')
const xatolar = []

// nom: qadam, bor: allaqachon qilinganini bildiradigan belgi
function qadam(nom, bor, qidir, almash) {
  if (bor.test(s)) return
  if (!qidir.test(s)) return xatolar.push(nom)
  s = s.replace(qidir, almash)
}

qadam('import', /import ZakovatPage/, /import '\.\/App\.css'/,
  m => `import ZakovatPage from './components/ZakovatPage'\n${m}`)

qadam('ZakovatRoute', /function ZakovatRoute/, /export default function App\(\)/,
  m => `function ZakovatRoute() {
  const { isAdmin } = useAdminStatus()
  return <ZakovatPage isAdmin={isAdmin} />
}

${m}`)

qadam('route', /path="\/zakovat"/, /( *)<Route path="\/contact".*\n/,
  (m, joy) => `${m}${joy}<Route path="/zakovat" element={<ZakovatRoute />} />\n`)

qadam('menyu', /to: '\/zakovat'/, /( *)\{ to: '\/gallery', label: t\.gallery \}/,
  (m, joy) => `${m},\n${joy}{ to: '/zakovat', label: 'Zakovat' }`)

if (!existsSync('src/components/ZakovatPage.tsx')) xatolar.push('ZakovatPage.tsx fayli yo‘q')

if (xatolar.length) {
  console.log('Hech narsa o‘zgartirilmadi. Muammo:', xatolar.join(', '))
} else {
  writeFileSync('App.tsx.zaxira', asl)
  writeFileSync(fayl, s)
  console.log('Tayyor: src/App.tsx yangilandi (eski nusxa: App.tsx.zaxira)')
}