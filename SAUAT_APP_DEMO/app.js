/* SAUAT local demo. Content is loaded from the adjacent draft JSON export. */
const CASES = window.SAUAT_CASES || [];
const $ = id => document.getElementById(id);
const app = $('app');
const copy = {
  ru: {
    heroTag:'Читаем с доказательством',heroTitle:'Читай историю. Докажи ответ текстом',
    heroText:'Прочитай короткую историю, выбери ответ и покажи фрагмент текста, который его подтверждает.',
    start:'Начать с истории',stories:'Истории',storiesHint:'Три темы, одна привычка: проверять вывод по тексту.',
    open:'Открыть историю',tasks:'4 задания · два языка',diagnostic:'Проверь навык на новом тексте',
    diagnosticText:'Входной и итоговый наборы: по три задания без подсказок. Это демодиагностика, не стандартизированный тест.',
    diagnosticButton:'Открыть диагностику',back:'Все истории',read:'Текст истории',readHint:'Выбери фрагмент или несколько фрагментов, которые доказывают ответ.',
    question:'Задание',evidence:'Доказательство из текста',check:'Проверить',next:'Следующее задание',
    finish:'Завершить историю',hint:'Подсказка',hintUsed:'Подсказка',good:'Верно: ответ подтверждён текстом.',
    bad:'Пока не совпало. Проверь и вариант, и выбранные фрагменты.',
    answerOnly:'Вариант верный. Теперь найди точный фрагмент, который его подтверждает.',
    evidenceOnly:'Фрагмент выбран верно. Перечитай вопрос и сравни варианты ответа.',
    choose:'Выбери вариант ответа и хотя бы один фрагмент.',
    explanation:'Почему:',source:'Источники черновика',progress:'Задание',done:'История пройдена',
    doneText:'Ты прошёл все четыре задания этой истории. Можно вернуться к другим темам.',
    restart:'Пройти заново',home:'К историям',pre:'Входной набор',post:'Итоговый набор',
    diagHead:'Диагностика на новых текстах',diagIntro:'Выбери один вариант и фрагменты-доказательства. Во время выполнения подсказки и ответы не показываются.',
    diagNext:'Следующее',diagFinish:'Показать результат',diagDone:'Набор завершён',score:'Баллы',
    diagScoreText:'За каждое задание: 1 балл за ответ и 1 за точный набор доказательств. Максимум 6.',
    diagCaution:'Это авторская демодиагностика. Разница баллов сама по себе не доказывает эффективность SAUAT.',
    draft:'Материалы DRAFT: нужны проверка языков, фактов и педагогики.',
    reveal:'Финальное открытие подготовлено в контентном пакете; здесь показан результат задания.',
    reset:'Сбросить прогресс',resetConfirm:'Удалить сохранённый прогресс этого браузера?',
    teacher:'Учителю',teacherTitle:'Что видно после занятия',teacherIntro:'Панель показывает только реальные действия в этом браузере. Это демо одного устройства, не данные класса.',
    practiceAttempts:'Попыток',completedTasks:'Завершено заданий',evidenceRate:'Точное доказательство',hintAverage:'Подсказок на попытку',
    noData:'Пока нет попыток. Пройди одно задание как ученик — здесь появится результат.',
    skillFact:'Поиск факта',skillInference:'Вывод из текста',skillCheck:'Проверка утверждения',
    skillHeading:'По учебным действиям',skillNote:'Доля попыток, где верны и ответ, и набор доказательств.',
    recent:'Последние попытки',outcome:'Результат',hintsShort:'Подсказки',correctBoth:'Ответ и доказательство',answerOnlyResult:'Только ответ',evidenceOnlyResult:'Только доказательство',incorrect:'Пока ошибка',
    prePost:'Входная и итоговая диагностика',notTaken:'Не пройдена',points:'баллов из 6',delta:'Разница',pilotCaution:'Сравнение двух наборов на одном устройстве не доказывает эффект обучения.',
    export:'Скачать обезличенный CSV',exportEmpty:'Нет попыток для экспорта',localNote:'Данные хранятся только в этом браузере. Имена учеников не собираются.',
    exportFile:'sauat-demo-attempts.csv',
    login:'Войти',register:'Зарегистрироваться',profile:'Профиль',accountTitle:'Мои результаты',accountIntro:'Результаты сохранены в твоём аккаунте и доступны после повторного входа.',
    email:'Электронная почта',password:'Пароль',passwordHint:'Пароль — не меньше 8 символов. Письмо подтверждения пока не отправляется.',
    authLoginIntro:'Войди, чтобы продолжить с сохранёнными результатами.',authRegisterIntro:'Создай аккаунт, чтобы сохранить текущий прогресс.',
    logout:'Выйти',savedStatus:'Сохранено',savingStatus:'Сохраняется',saveError:'Не удалось сохранить',
    authInvalidEmail:'Введи адрес электронной почты.',authWeakPassword:'Пароль должен содержать 8–128 символов.',
    authTaken:'Этот адрес уже зарегистрирован.',authInvalid:'Почта или пароль неверны.',authNetwork:'Нет связи с сервером. Повтори попытку.',
    accountAttempts:'Попыток в историях',accountProgress:'Завершено заданий',accountPre:'Входная диагностика',accountPost:'Итоговая диагностика',
    accountStories:'Оценки по историям',firstTry:'верно с первой попытки',completedShort:'завершено',
    teacherIntroAccount:'Панель показывает действия текущего аккаунта. Это демо, не данные класса.',
    accountNote:'Результаты этого аккаунта хранятся на сервере SAUAT. Почта пока не подтверждается.',
    themeLight:'Светлая',themeDark:'Тёмная',themeToggle:'Переключить тему',correctMark:'Верно',
    forgot:'Забыл пароль?',recoverTitle:'Восстановление пароля',recoverIntro:'Введи почту, на которую зарегистрирован аккаунт. Мы отправим код для смены пароля.',sendCode:'Отправить код',codeSent:'Если аккаунт с такой почтой существует, код отправлен. Проверь также папку «Спам».',
    emailCode:'Код из письма',newPassword:'Новый пароль',confirmPassword:'Подтверди новый пароль',recover:'Сменить пароль',backToLogin:'Ко входу',resendCode:'Отправить код ещё раз',recoverInvalid:'Код неверный или срок его действия истёк.',passwordMismatch:'Пароли не совпадают.',mailUnavailable:'Не удалось отправить письмо. Попробуй позже.',mailNotConfigured:'Отправка писем ещё не настроена.',tryLater:'Повторная отправка доступна через минуту.'
  },
  kk: {
    heroTag:'Мәтіннен дәлел іздейміз',heroTitle:'Оқиғаны оқы. Жауабыңды мәтінмен дәлелде',
    heroText:'Қысқа оқиғаны оқы, жауапты таңда және оны растайтын мәтін үзіндісін көрсет.',
    start:'Оқиғадан бастау',stories:'Оқиғалар',storiesHint:'Үш тақырып, бір дағды: қорытындыны мәтінмен тексеру.',
    open:'Оқиғаны ашу',tasks:'4 тапсырма · екі тіл',diagnostic:'Жаңа мәтіндегі дағдыңды тексер',
    diagnosticText:'Бастапқы және қорытынды жинақтар: әрқайсысында көмексіз үш тапсырма. Бұл стандартталған тест емес.',
    diagnosticButton:'Диагностиканы ашу',back:'Барлық оқиғалар',read:'Оқиға мәтіні',readHint:'Жауапты дәлелдейтін бір немесе бірнеше үзіндіні таңда.',
    question:'Тапсырма',evidence:'Мәтіндегі дәлел',check:'Тексеру',next:'Келесі тапсырма',
    finish:'Оқиғаны аяқтау',hint:'Көмек',hintUsed:'Көмек',good:'Дұрыс: жауап мәтінмен дәлелденді.',
    bad:'Әзірге сәйкес келмеді. Жауап пен үзінділерді қайта тексер.',
    answerOnly:'Жауап нұсқасы дұрыс. Енді оны растайтын нақты үзіндіні тап.',
    evidenceOnly:'Үзінді дұрыс таңдалды. Сұрақты қайта оқып, жауап нұсқаларын салыстыр.',
    choose:'Жауап нұсқасын және кемінде бір үзіндіні таңда.',
    explanation:'Неге:',source:'Черновик дереккөздері',progress:'Тапсырма',done:'Оқиға аяқталды',
    doneText:'Осы оқиғаның төрт тапсырмасын орындадың. Басқа тақырыпқа өте аласың.',
    restart:'Қайта орындау',home:'Оқиғаларға',pre:'Бастапқы жинақ',post:'Қорытынды жинақ',
    diagHead:'Жаңа мәтіндер бойынша диагностика',diagIntro:'Бір жауап нұсқасын және дәлел болатын үзінділерді таңда. Орындау кезінде көмек пен жауаптар көрсетілмейді.',
    diagNext:'Келесі',diagFinish:'Нәтижені көрсету',diagDone:'Жинақ аяқталды',score:'Ұпай',
    diagScoreText:'Әр тапсырмаға: жауап үшін 1 ұпай және дәлелдің толық жиынтығы үшін 1 ұпай. Ең көбі 6.',
    diagCaution:'Бұл авторлық демодиагностика. Ұпай айырмасы SAUAT тиімділігін өздігінен дәлелдемейді.',
    draft:'Материалдар DRAFT: тіл, дерек және педагогика бойынша адам тексеруі қажет.',
    reveal:'Соңғы ашылым контент жинағында дайындалған; мұнда тапсырма нәтижесі көрсетілген.',
    reset:'Ілгерілеуді өшіру',resetConfirm:'Осы браузерде сақталған ілгерілеуді өшіресіз бе?',
    teacher:'Мұғалімге',teacherTitle:'Сабақтан кейін не көрінеді',teacherIntro:'Бұл панель тек осы браузердегі нақты әрекеттерді көрсетеді. Бір құрылғының демосы, сынып деректері емес.',
    practiceAttempts:'Әрекет саны',completedTasks:'Аяқталған тапсырма',evidenceRate:'Дәл дәлел',hintAverage:'Әр әрекетке көмек',
    noData:'Әзірге әрекет жоқ. Оқушы ретінде бір тапсырманы орында — нәтиже осында көрінеді.',
    skillFact:'Айқын деректі табу',skillInference:'Мәтіннен қорытынды',skillCheck:'Пікірді тексеру',
    skillHeading:'Оқу әрекеттері бойынша',skillNote:'Жауап пен дәлелдің толық жиынтығы дұрыс болған әрекеттер үлесі.',
    recent:'Соңғы әрекеттер',outcome:'Нәтиже',hintsShort:'Көмек',correctBoth:'Жауап пен дәлел',answerOnlyResult:'Тек жауап',evidenceOnlyResult:'Тек дәлел',incorrect:'Әзірге қате',
    prePost:'Бастапқы және қорытынды диагностика',notTaken:'Өтпеген',points:'6 ұпайдан',delta:'Айырма',pilotCaution:'Бір құрылғыдағы екі жинақты салыстыру оқыту әсерін дәлелдемейді.',
    export:'Анонимді CSV жүктеу',exportEmpty:'Жүктейтін әрекет жоқ',localNote:'Деректер тек осы браузерде сақталады. Оқушының аты жиналмайды.',
    exportFile:'sauat-demo-attempts.csv',
    login:'Кіру',register:'Тіркелу',profile:'Профиль',accountTitle:'Менің нәтижелерім',accountIntro:'Нәтижелер аккаунтыңда сақталады және қайта кіргенде ашылады.',
    email:'Электрондық пошта',password:'Құпиясөз',passwordHint:'Құпиясөз кемінде 8 таңбадан тұрсын. Растау хаты әзірге жіберілмейді.',
    authLoginIntro:'Сақталған нәтижелеріңді көру үшін кір.',authRegisterIntro:'Қазіргі ілгерілеуіңді сақтау үшін аккаунт аш.',
    logout:'Шығу',savedStatus:'Сақталды',savingStatus:'Сақталып жатыр',saveError:'Сақтау мүмкін болмады',
    authInvalidEmail:'Электрондық пошта мекенжайын енгіз.',authWeakPassword:'Құпиясөз 8–128 таңбадан тұруы керек.',
    authTaken:'Бұл пошта мекенжайы тіркелген.',authInvalid:'Пошта немесе құпиясөз қате.',authNetwork:'Сервермен байланыс жоқ. Қайталап көр.',
    accountAttempts:'Оқиғалардағы әрекет',accountProgress:'Аяқталған тапсырма',accountPre:'Бастапқы диагностика',accountPost:'Қорытынды диагностика',
    accountStories:'Оқиғалар бойынша нәтиже',firstTry:'бірінші әрекеттен дұрыс',completedShort:'аяқталды',
    teacherIntroAccount:'Бұл панель ағымдағы аккаунттың әрекеттерін көрсетеді. Бұл сынып деректері емес.',
    accountNote:'Бұл аккаунттың нәтижелері SAUAT серверінде сақталады. Пошта әзірге расталмайды.',
    themeLight:'Ашық',themeDark:'Қараңғы',themeToggle:'Тақырыпты ауыстыру',correctMark:'Дұрыс',
    forgot:'Құпиясөзді ұмыттың ба?',recoverTitle:'Құпиясөзді қалпына келтіру',recoverIntro:'Аккаунт тіркелген пошта мекенжайын енгіз. Құпиясөзді өзгерту кодын жібереміз.',sendCode:'Кодты жіберу',codeSent:'Осы поштамен аккаунт тіркелсе, код жіберілді. «Спам» қалтасын да тексер.',
    emailCode:'Хаттағы код',newPassword:'Жаңа құпиясөз',confirmPassword:'Жаңа құпиясөзді раста',recover:'Құпиясөзді өзгерту',backToLogin:'Кіруге оралу',resendCode:'Кодты қайта жіберу',recoverInvalid:'Код қате немесе оның мерзімі өтті.',passwordMismatch:'Құпиясөздер сәйкес келмейді.',mailUnavailable:'Хатты жіберу мүмкін болмады. Кейінірек қайтала.',mailNotConfigured:'Хат жіберу әлі бапталмаған.',tryLater:'Кодты бір минуттан кейін қайта жіберуге болады.'
  }
};
const diagnostic = {
  pre: [
    {id:'PRE-1',segments:[{id:'p1',text:{kk:'Кітапханадағы шеберлік сабағы: сейсенбі 15:30; бейсенбі 16:00. Әр сабақ 40 минутқа созылады.',ru:'Мастерская в библиотеке: вторник 15:30; четверг 16:00. Каждое занятие длится 40 минут.'}}],question:{kk:'Бейсенбідегі сабақ қашан басталады?',ru:'Когда начинается занятие в четверг?'},options:[{id:'A',text:{kk:'15:30',ru:'15:30'}},{id:'B',text:{kk:'16:00',ru:'16:00'}},{id:'C',text:{kk:'16:40',ru:'16:40'}}],answer:'B',evidence:['p1']},
    {id:'PRE-2',segments:[{id:'p2a',text:{kk:'Қағаз жинау пункті сенбі күні 10:00–12:00 аралығында жұмыс істейді.',ru:'Пункт сбора бумаги работает в субботу с 10:00 до 12:00.'}},{id:'p2b',text:{kk:'Қораптар мен газеттерді қабылдайды. Пластик бөтелкелерді қабылдамайды.',ru:'Принимают коробки и газеты. Пластиковые бутылки не принимают.'}}],question:{kk:'Сенбі күні сағат 11:00-де не тапсыруға болады?',ru:'Что можно сдать в субботу в 11:00?'},options:[{id:'A',text:{kk:'Газеттерді',ru:'Газеты'}},{id:'B',text:{kk:'Пластик бөтелкелерді',ru:'Пластиковые бутылки'}},{id:'C',text:{kk:'Ештеңе: пункт жабық',ru:'Ничего: пункт закрыт'}}],answer:'A',evidence:['p2a','p2b']},
    {id:'PRE-3',segments:[{id:'p3a',text:{kk:'Мектеп асханасының түскі мәзірі: дүйсенбі — күріш; сейсенбі — сорпа; сәрсенбі — макарон.',ru:'Обеденное меню столовой: понедельник — рис; вторник — суп; среда — макароны.'}},{id:'p3b',text:{kk:'ЖИ: «Сәрсенбі күні сорпа беріледі» дейді.',ru:'ИИ утверждает: «В среду подают суп».'}}],question:{kk:'ЖИ пікірін қалай бағалайсың?',ru:'Как оценить утверждение ИИ?'},options:[{id:'A',text:{kk:'Дұрыс',ru:'Верно'}},{id:'B',text:{kk:'Кестеге қайшы',ru:'Противоречит таблице'}},{id:'C',text:{kk:'Кестеде сәрсенбі жоқ',ru:'В таблице нет среды'}}],answer:'B',evidence:['p3a']}
  ],
  post: [
    {id:'POST-1',segments:[{id:'q1',text:{kk:'Үйірме кестесі: сәрсенбі 14:30; жұма 15:00. Әр кездесу 40 минутқа созылады.',ru:'Расписание кружка: среда 14:30; пятница 15:00. Каждая встреча длится 40 минут.'}}],question:{kk:'Жұмадағы кездесу қашан басталады?',ru:'Когда начинается встреча в пятницу?'},options:[{id:'A',text:{kk:'14:30',ru:'14:30'}},{id:'B',text:{kk:'15:40',ru:'15:40'}},{id:'C',text:{kk:'15:00',ru:'15:00'}}],answer:'C',evidence:['q1']},
    {id:'POST-2',segments:[{id:'q2a',text:{kk:'Ойыншық алмасу орны жексенбі күні 13:00–15:00 аралығында ашық.',ru:'Пункт обмена игрушек открыт в воскресенье с 13:00 до 15:00.'}},{id:'q2b',text:{kk:'Үстел ойындары мен пазлдарды қабылдайды. Киім қабылдамайды.',ru:'Принимают настольные игры и пазлы. Одежду не принимают.'}}],question:{kk:'Жексенбі күні сағат 14:00-де не әкелуге болады?',ru:'Что можно принести в воскресенье в 14:00?'},options:[{id:'A',text:{kk:'Киімді',ru:'Одежду'}},{id:'B',text:{kk:'Пазлды',ru:'Пазл'}},{id:'C',text:{kk:'Ештеңе: пункт жабық',ru:'Ничего: пункт закрыт'}}],answer:'B',evidence:['q2a','q2b']},
    {id:'POST-3',segments:[{id:'q3a',text:{kk:'Спортзал кестесі: дүйсенбі — баскетбол; сейсенбі — волейбол; сәрсенбі — бадминтон.',ru:'Расписание спортзала: понедельник — баскетбол; вторник — волейбол; среда — бадминтон.'}},{id:'q3b',text:{kk:'ЖИ: «Дүйсенбі күні баскетбол болады» дейді.',ru:'ИИ утверждает: «В понедельник будет баскетбол».'}}],question:{kk:'ЖИ пікірін қалай бағалайсың?',ru:'Как оценить утверждение ИИ?'},options:[{id:'A',text:{kk:'Кестеге қайшы',ru:'Противоречит таблице'}},{id:'B',text:{kk:'Дұрыс',ru:'Верно'}},{id:'C',text:{kk:'Кестеде дүйсенбі жоқ',ru:'В таблице нет понедельника'}}],answer:'B',evidence:['q3a']}
  ]
};
const guestSaved = (() => { try { return JSON.parse(localStorage.getItem('sauat-demo-v2') || '{}'); } catch { return {}; } })();
let saved = guestSaved;
let lang = saved.lang === 'kk' ? 'kk' : 'ru';
let theme = saved.theme === 'dark' ? 'dark' : 'light';
let account = null;
let authAvailable = false;
let syncMessage = '';
let saveQueue = Promise.resolve();
let view = {name:'home'};
let response = {option:null,evidence:new Set(),hint:0,feedback:null,correct:false};
let diagAnswers = [];
const t = key => copy[lang][key];
const tr = value => value?.[lang] ?? '';
function updateAccountUI(){
  const button=$('accountButton'),status=$('syncStatus');
  button.hidden=!authAvailable;
  button.textContent=t(account?'profile':'login');
  status.hidden=!account||syncMessage!=='saveError';
  status.textContent=syncMessage==='saveError'?t('saveError'):'';
  status.classList.toggle('failed',syncMessage==='saveError');
}
function persist(){
  saved.lang=lang;saved.theme=theme;
  if(!account){localStorage.setItem('sauat-demo-v2',JSON.stringify(saved));return;}
  const snapshot=JSON.parse(JSON.stringify(saved));
  const userId=account.id;
  syncMessage='savingStatus';updateAccountUI();
  saveQueue=saveQueue.catch(()=>{}).then(async()=>{
    const result=await fetch('/api/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:snapshot}),credentials:'same-origin'});
    if(!result.ok)throw new Error('save_failed');
    if(account?.id===userId){syncMessage='savedStatus';updateAccountUI();}
  }).catch(()=>{if(account?.id===userId){syncMessage='saveError';updateAccountUI();}});
}
async function api(path,body){
  const result=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin'});
  const data=await result.json();
  if(!result.ok)throw new Error(data.error||'network');
  return data;
}
function useAccount(data){
  account=data.user;saved=data.state||{};
  lang=saved.lang==='kk'?'kk':'ru';theme=saved.theme==='dark'?'dark':'light';
  syncMessage='savedStatus';goHome();
}
function openAuth(mode='login'){view={name:'auth',mode};render();window.scrollTo(0,0);}
async function logout(){
  await saveQueue;
  try{await api('logout',{});}catch{return;}
  account=null;saved=guestSaved;lang=saved.lang==='kk'?'kk':'ru';theme=saved.theme==='dark'?'dark':'light';syncMessage='';goHome();
}
async function bootstrap(){
  try{
    const result=await fetch('/api/me',{credentials:'same-origin',cache:'no-store'});
    if(!result.ok)throw new Error('no_server');
    const data=await result.json();authAvailable=true;
    if(data.user){account=data.user;saved=data.state||{};lang=saved.lang==='kk'?'kk':'ru';theme=saved.theme==='dark'?'dark':'light';syncMessage='savedStatus';}
  }catch{authAvailable=false;}
  render();
}
function skillOf(task){return task.id==='t4'?'check':task.type==='evidence_select'?'fact':'inference';}
function skillName(skill){return t(skill==='fact'?'skillFact':skill==='check'?'skillCheck':'skillInference');}
function logAttempt(c,task,answerOk,evidenceOk){
  if(!Array.isArray(saved.events))saved.events=[];
  saved.events.push({caseId:c.id,taskId:task.id,skill:skillOf(task),answerOk,evidenceOk,hints:response.hint,at:new Date().toISOString()});
  saved.events=saved.events.slice(-500);
  persist();
}
function el(tag, className='', value){const n=document.createElement(tag);if(className)n.className=className;if(value!==undefined)n.textContent=value;return n;}
function btn(label, className, action){const n=el('button',className,label);n.type='button';n.addEventListener('click',action);return n;}
function applyTheme(){
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#17242b':'#f6f9fa';
  const button=$('themeButton');button.textContent=t(theme==='dark'?'themeDark':'themeLight');button.setAttribute('aria-label',t('themeToggle'));button.setAttribute('aria-pressed',String(theme==='dark'));
}
function clear(){app.replaceChildren();document.documentElement.lang=lang;applyTheme();updateAccountUI();$('footerNote').textContent=t('draft');$('teacherButton').textContent=t('teacher');document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});}
function goHome(){view={name:'home'};render();window.scrollTo(0,0);}
function startCase(id, restart=false){const c=CASES.find(x=>x.id===id);if(!c)return;if(restart){saved[id]=0;persist();}view={name:'case',id,index:Math.min(saved[id]||0,c.tasks.length)};response={option:null,evidence:new Set(),hint:0,feedback:null,correct:false};render();window.scrollTo(0,0);}
function startDiagnostic(mode){view={name:'diagnostic',mode,index:0};diagAnswers=[];response={option:null,evidence:new Set(),hint:0,feedback:null,correct:false};render();window.scrollTo(0,0);}
function sameSet(a,b){return a.length===b.length && a.every(x=>b.includes(x));}
function progress(current,total){const row=el('div','progress-wrap');const bar=el('div','progress-track');const fill=el('div','progress-fill');fill.style.width=`${Math.round(current/total*100)}%`;bar.append(fill);row.append(el('span','',`${t('progress')} ${Math.min(current+1,total)} / ${total}`),bar);return row;}
function pageHead(title,sub,backAction=goHome){const head=el('div','page-head');head.append(btn('‹ '+t('back'),'back',backAction),el('h1','',title),el('p','',sub));return head;}
function renderHome(){
  clear();
  const hero=el('section','hero'),hc=el('div','hero-copy');
  hc.append(el('span','eyebrow',t('heroTag')),el('h1','',t('heroTitle')),el('p','',t('heroText')),btn(t('start'),'button primary',()=>startCase('case_001')));
  hero.append(hc,el('div','hero-image'));app.append(hero);
  const sh=el('div','section-head'),heading=el('div');heading.append(el('span','eyebrow','SAUAT'),el('h2','',t('stories')));sh.append(heading,el('p','',t('storiesHint')));app.append(sh);
  const grid=el('div','grid');CASES.forEach((c,i)=>{const card=el('article','card story-card');card.append(el('span','story-no',String(i+1).padStart(2,'0')),el('h3','',tr(c.title)),el('p','',tr(c.hook)),el('span','meta',t('tasks')));const count=saved[c.id]||0;card.append(btn(count===4?t('restart'):t('open'),'button secondary',()=>startCase(c.id,count===4)));grid.append(card);});app.append(grid);
  const dc=el('section','diagnostic-card'),group=el('div');group.append(el('span','eyebrow','PRE / POST'),el('h3','',t('diagnostic')),el('p','',t('diagnosticText')));dc.append(group,btn(t('diagnosticButton'),'button teal',()=>{view={name:'diagnostic-home'};render();}));app.append(dc);
}
function renderSegments(parent,segments){segments.forEach(s=>{const selected=response.evidence.has(s.id);const grade=selected&&response.grade?(response.grade.validEvidenceIds.has(s.id)?'correct':'wrong'):null;const b=btn('',`segment${selected?' selected':''}${grade?' graded-'+grade:''}`,()=>{if(response.correct)return;selected?response.evidence.delete(s.id):response.evidence.add(s.id);response.feedback=null;response.grade=null;render();});b.setAttribute('aria-pressed',String(selected));b.append(el('span','segment-label',s.id),document.createTextNode(tr(s.text)));if(grade==='correct')b.append(el('span','choice-status',t('correctMark')));parent.append(b);});}
function renderOptions(parent,options){options.forEach(o=>{const selected=response.option===o.id;const grade=selected&&response.grade?(response.grade.answerOk?'correct':'wrong'):null;const b=btn('',`option${selected?' selected':''}${grade?' graded-'+grade:''}`,()=>{if(response.correct)return;response.option=o.id;response.feedback=null;response.grade=null;render();});b.setAttribute('aria-pressed',String(selected));b.append(el('span','option-key',o.id.toUpperCase()),el('span','',tr(o.text)));if(grade==='correct')b.append(el('span','choice-status',t('correctMark')));parent.append(b);});}
function renderPractice(){
  const c=CASES.find(x=>x.id===view.id);if(view.index>=c.tasks.length){renderCaseResult(c);return;}clear();
  app.append(pageHead(tr(c.title),tr(c.hook)),progress(view.index,c.tasks.length));
  const task=c.tasks[view.index],work=el('div','workspace'),reading=el('section','panel'),answer=el('section','panel');
  reading.append(el('h2','',t('read')),el('p','panel-intro',t('readHint')));
  renderSegments(reading,c.documents.flatMap(d=>d.segments));
  answer.append(el('span','eyebrow',`${t('question')} ${view.index+1}`),el('h2','question',tr(task.question)));
  renderOptions(answer,task.options);answer.append(el('p','subhead',t('evidence')));
  const selected=el('p','small-line',response.evidence.size?[...response.evidence].join(' + '):'—');answer.append(selected);
  const actions=el('div','actions');
  if(response.correct){actions.append(btn(view.index===c.tasks.length-1?t('finish'):t('next'),'button teal',()=>{view.index++;saved[c.id]=Math.max(saved[c.id]||0,view.index);persist();response={option:null,evidence:new Set(),hint:0,feedback:null,correct:false};render();window.scrollTo(0,0);}));}
  else {
    actions.append(btn(t('check'),'button teal',()=>{
      if(!response.option||!response.evidence.size){response.feedback='choose';render();return;}
      const answerOk=task.correctOptionIds.includes(response.option);
      const evidenceOk=task.acceptedEvidenceSets.some(set=>sameSet(set,[...response.evidence]));
      logAttempt(c,task,answerOk,evidenceOk);
      response.grade={answerOk,validEvidenceIds:new Set(task.acceptedEvidenceSets.flat())};
      response.correct=answerOk&&evidenceOk;
      response.feedback=response.correct?'good':answerOk?'answerOnly':evidenceOk?'evidenceOnly':'bad';
      render();
    }));
    const hintButton=btn(`${t('hint')} ${response.hint+1}/3`,'button secondary',()=>{response.hint=Math.min(3,response.hint+1);render();});hintButton.disabled=response.hint>=3;actions.append(hintButton);
  }
  answer.append(actions);
  if(response.hint){answer.append(el('div','hint-box',`${t('hintUsed')} ${response.hint}: ${tr(task.hints[response.hint-1].text)}`));}
  if(response.feedback){const box=el('div',`feedback ${response.feedback==='good'?'good':'bad'}`);box.append(el('strong','',t(response.feedback)));if(response.correct)box.append(el('span','',`${t('explanation')} ${tr(task.explanation)}`));answer.append(box);}
  const source=el('div','source-note',t('source')+': ');c.sources.forEach((s,i)=>{if(i)source.append(document.createTextNode(' · '));const a=el('a','',s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';source.append(a);});reading.append(source);
  work.append(reading,answer);app.append(work);
}
function renderCaseResult(c){clear();const wrap=el('section','result');wrap.append(el('span','eyebrow','SAUAT'),el('h1','',t('done')),el('p','',t('doneText')),el('p','notice',t('reveal')));const actions=el('div','actions');actions.append(btn(t('home'),'button primary',goHome),btn(t('restart'),'button secondary',()=>startCase(c.id,true)));wrap.append(actions);app.append(wrap);}
function renderDiagnosticHome(){clear();app.append(pageHead(t('diagHead'),t('diagIntro')));const tabs=el('div','mode-tabs');tabs.append(btn(t('pre'),'',()=>startDiagnostic('pre')),btn(t('post'),'',()=>startDiagnostic('post')));app.append(tabs,el('p','notice',t('diagCaution')));}
function renderDiagnostic(){
  const tasks=diagnostic[view.mode];if(view.index>=tasks.length){renderDiagnosticResult();return;}clear();
  app.append(pageHead(t('diagHead'),t('diagIntro'),()=>{view={name:'diagnostic-home'};render();}),progress(view.index,tasks.length));
  const task=tasks[view.index],work=el('div','workspace'),reading=el('section','panel'),answer=el('section','panel');
  reading.append(el('h2','',t('read')),el('p','panel-intro',t('readHint')));renderSegments(reading,task.segments);
  answer.append(el('span','eyebrow',task.id),el('h2','question',tr(task.question)));renderOptions(answer,task.options);
  answer.append(el('p','subhead',t('evidence')),el('p','small-line',response.evidence.size?[...response.evidence].join(' + '):'—'));
  const actions=el('div','actions');actions.append(btn(view.index===tasks.length-1?t('diagFinish'):t('diagNext'),'button teal',()=>{
    if(!response.option||!response.evidence.size){response.feedback='choose';render();return;}
    diagAnswers.push({option:response.option,evidence:[...response.evidence]});view.index++;response={option:null,evidence:new Set(),hint:0,feedback:null,correct:false};render();window.scrollTo(0,0);
  }));answer.append(actions);
  if(response.feedback)answer.append(el('div','feedback bad',t('choose')));
  work.append(reading,answer);app.append(work);
}
function renderDiagnosticResult(){clear();const tasks=diagnostic[view.mode];let score=0;tasks.forEach((q,i)=>{if(diagAnswers[i]?.option===q.answer)score++;if(sameSet(diagAnswers[i]?.evidence||[],q.evidence))score++;});saved['diag_'+view.mode]={score,date:new Date().toISOString()};persist();const wrap=el('section','result');wrap.append(el('span','eyebrow',view.mode.toUpperCase()),el('h1','',t('diagDone')),el('div','score',`${score} / 6`),el('p','',t('diagScoreText')),el('p','notice',t('diagCaution')));const actions=el('div','actions');actions.append(btn(t('home'),'button primary',goHome),btn(t('restart'),'button secondary',()=>startDiagnostic(view.mode)));wrap.append(actions);app.append(wrap);}
function renderAuth(){
  clear();
  const mode=view.mode,registering=mode==='register';
  const section=el('section','auth-panel');
  section.append(btn('‹ '+t('back'),'back',goHome),el('h1','',t(registering?'register':'login')),el('p','auth-intro',t(registering?'authRegisterIntro':'authLoginIntro')));
  const tabs=el('div','auth-tabs');
  for(const name of ['login','register']){const button=btn(t(name),name===mode?'active':'',()=>openAuth(name));button.setAttribute('aria-pressed',String(name===mode));tabs.append(button);}
  section.append(tabs);
  const form=el('form','auth-form');
  const emailLabel=el('label','auth-field',t('email')),emailInput=el('input');
  emailInput.name='email';emailInput.type='email';emailInput.autocomplete='email';emailInput.required=true;emailInput.maxLength=254;
  const passwordLabel=el('label','auth-field',t('password')),passwordInput=el('input');
  passwordInput.name='password';passwordInput.type='password';passwordInput.autocomplete=registering?'new-password':'current-password';passwordInput.required=true;passwordInput.minLength=8;passwordInput.maxLength=128;
  emailLabel.append(emailInput);passwordLabel.append(passwordInput);form.append(emailLabel,passwordLabel);
  if(!registering)form.append(btn(t('forgot'),'auth-forgot',()=>{view={name:'recover'};render();window.scrollTo(0,0);}));
  if(registering)form.append(el('p','small-line',t('passwordHint')));
  const error=el('p','auth-error');error.setAttribute('role','alert');
  const submit=el('button','button primary',t(registering?'register':'login'));submit.type='submit';
  form.append(error,submit);
  form.addEventListener('submit',async event=>{
    event.preventDefault();submit.disabled=true;error.textContent='';
    try{
      const payload={email:emailInput.value.trim(),password:passwordInput.value};
      if(registering)payload.state=saved;
      const data=await api(mode,payload);useAccount(data);
    }catch(reason){
      const messages={invalid_email:'authInvalidEmail',weak_password:'authWeakPassword',email_taken:'authTaken',invalid_credentials:'authInvalid'};
      error.textContent=t(messages[reason.message]||'authNetwork');submit.disabled=false;
    }
  });
  section.append(form);app.append(section);emailInput.focus();
}
function renderRecover(){
  clear();
  const section=el('section','auth-panel');
  section.append(btn('‹ '+t('backToLogin'),'back',()=>openAuth('login')),el('h1','',t('recoverTitle')),el('p','auth-intro',t('recoverIntro')));
  const form=el('form','auth-form');
  const field=(name,label,type,autocomplete,maxLength)=>{const wrapper=el('label','auth-field',t(label));const input=el('input');input.name=name;input.type=type;input.autocomplete=autocomplete;input.required=true;input.maxLength=maxLength;wrapper.append(input);return {wrapper,input};};
  const email=field('email','email','email','email',254);form.append(email.wrapper);
  const details=el('div','recover-details');details.hidden=true;
  const code=field('code','emailCode','text','one-time-code',8);code.input.inputMode='numeric';code.input.pattern='[0-9]{8}';
  const password=field('password','newPassword','password','new-password',128);password.input.minLength=8;
  const confirm=field('confirmPassword','confirmPassword','password','new-password',128);confirm.input.minLength=8;
  for(const item of [code,password,confirm])item.input.disabled=true;
  details.append(code.wrapper,password.wrapper,confirm.wrapper);form.append(details);
  const info=el('p','small-line');info.hidden=true;form.append(info);
  const error=el('p','auth-error');error.setAttribute('role','alert');
  const submit=el('button','button primary',t('sendCode'));submit.type='submit';form.append(error,submit);
  const resend=btn(t('resendCode'),'auth-forgot',async()=>{resend.disabled=true;error.textContent='';try{await api('send-reset-code',{email:email.input.value.trim()});info.textContent=t('codeSent');}catch(reason){error.textContent=t(reason.message==='try_later'?'tryLater':reason.message==='mail_not_configured'?'mailNotConfigured':'mailUnavailable');}finally{resend.disabled=false;}});resend.hidden=true;form.append(resend);
  form.addEventListener('submit',async event=>{
    event.preventDefault();submit.disabled=true;error.textContent='';
    if(details.hidden){
      try{await api('send-reset-code',{email:email.input.value.trim()});email.input.readOnly=true;for(const item of [code,password,confirm])item.input.disabled=false;details.hidden=false;info.hidden=false;info.textContent=t('codeSent');submit.textContent=t('recover');resend.hidden=false;code.input.focus();}
      catch(reason){error.textContent=t(reason.message==='invalid_email'?'authInvalidEmail':reason.message==='mail_not_configured'?'mailNotConfigured':reason.message==='try_later'?'tryLater':'mailUnavailable');}
      submit.disabled=false;return;
    }
    if(password.input.value!==confirm.input.value){error.textContent=t('passwordMismatch');submit.disabled=false;return;}
    try{useAccount(await api('recover',{email:email.input.value.trim(),code:code.input.value.trim(),password:password.input.value,confirmPassword:confirm.input.value}));}
    catch(reason){error.textContent=t(reason.message==='weak_password'?'authWeakPassword':reason.message==='password_mismatch'?'passwordMismatch':reason.message==='invalid_recovery'?'recoverInvalid':'authNetwork');submit.disabled=false;}
  });
  section.append(form);app.append(section);email.input.focus();
}
function renderAccount(){
  clear();
  app.append(pageHead(t('accountTitle'),t('accountIntro')));
  const stats=el('section','metrics');
  const completed=CASES.reduce((total,c)=>total+Math.min(saved[c.id]||0,4),0);
  stats.append(metric(t('accountProgress'),`${completed}/12`),metric(t('accountAttempts'),String(saved.events?.length||0)),metric(t('accountPre'),saved.diag_pre?`${saved.diag_pre.score}/6`:'—'),metric(t('accountPost'),saved.diag_post?`${saved.diag_post.score}/6`:'—'));
  app.append(stats);
  const storyPanel=el('section','teacher-panel');storyPanel.append(el('h2','',t('accountStories')));
  for(const c of CASES){
    const attempts=(saved.events||[]).filter(event=>event.caseId===c.id);
    const firstAttempts=new Map();
    for(const attempt of attempts)if(!firstAttempts.has(attempt.taskId))firstAttempts.set(attempt.taskId,attempt);
    const firstCorrect=[...firstAttempts.values()].filter(attempt=>attempt.answerOk&&attempt.evidenceOk).length;
    const row=el('div','account-story-row');
    row.append(el('strong','',tr(c.title)),el('span','',`${Math.min(saved[c.id]||0,4)}/4 ${t('completedShort')} · ${firstCorrect}/4 ${t('firstTry')}`));
    storyPanel.append(row);
  }
  app.append(storyPanel);
  const panel=el('section','teacher-panel');panel.append(el('h2','',t('profile')),el('p','notice',t('accountNote')));
  panel.append(btn(t('teacher'),'button secondary',()=>{view={name:'teacher'};render();}),btn(t('logout'),'button secondary',logout));
  app.append(panel);
}
function metric(label,value){const card=el('div','metric-card');card.append(el('span','metric-value',value),el('span','metric-label',label));return card;}
function exportAttempts(){
  const rows=Array.isArray(saved.events)?saved.events:[];
  if(!rows.length)return;
  const fields=['caseId','taskId','skill','answerOk','evidenceOk','hints','at'];
  const csv=[fields.join(','),...rows.map(row=>fields.map(k=>JSON.stringify(row[k]??'')).join(','))].join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=t('exportFile');document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderTeacher(){
  clear();
  const events=Array.isArray(saved.events)?saved.events:[];
  const completed=CASES.reduce((sum,c)=>sum+Math.min(saved[c.id]||0,4),0);
  app.append(pageHead(t('teacherTitle'),t(account?'teacherIntroAccount':'teacherIntro')));
  const stats=el('section','metrics');
  const evidenceRate=events.length?Math.round(events.filter(e=>e.evidenceOk).length/events.length*100)+'%':'—';
  const avgHints=events.length?(events.reduce((sum,e)=>sum+e.hints,0)/events.length).toFixed(1):'—';
  stats.append(metric(t('practiceAttempts'),String(events.length)),metric(t('completedTasks'),`${completed}/12`),metric(t('evidenceRate'),evidenceRate),metric(t('hintAverage'),avgHints));
  app.append(stats);
  const diag=el('section','teacher-panel');
  diag.append(el('span','eyebrow','PRE / POST'),el('h2','',t('prePost')));
  const diagGrid=el('div','diag-summary');
  for(const mode of ['pre','post']){const item=el('div','diag-tile');item.append(el('strong','',t(mode)),el('span','',saved['diag_'+mode]?`${saved['diag_'+mode].score} ${t('points')}`:t('notTaken')));diagGrid.append(item);}
  if(saved.diag_pre&&saved.diag_post){const delta=saved.diag_post.score-saved.diag_pre.score;const item=el('div','diag-tile delta');item.append(el('strong','',t('delta')),el('span','',`${delta>0?'+':''}${delta} / 6`));diagGrid.append(item);}
  diag.append(diagGrid,el('p','notice',t('pilotCaution')));app.append(diag);
  const skills=el('section','teacher-panel');skills.append(el('span','eyebrow','SAUAT'),el('h2','',t('skillHeading')),el('p','small-line',t('skillNote')));
  if(!events.length)skills.append(el('p','empty',t('noData')));
  for(const key of ['fact','inference','check']){
    const subset=events.filter(e=>e.skill===key);if(!subset.length)continue;
    const rate=Math.round(subset.filter(e=>e.answerOk&&e.evidenceOk).length/subset.length*100);
    const row=el('div','skill-row');const top=el('div','skill-top');top.append(el('strong','',skillName(key)),el('span','',`${rate}% · ${subset.length}`));
    const track=el('div','skill-track'),fill=el('div','skill-fill');fill.style.width=rate+'%';track.append(fill);row.append(top,track);skills.append(row);
  }
  app.append(skills);
  const history=el('section','teacher-panel');history.append(el('span','eyebrow','SAUAT'),el('h2','',t('recent')));
  if(events.length){const list=el('div','attempt-list');events.slice(-8).reverse().forEach(e=>{const row=el('div','attempt-row');const c=CASES.find(x=>x.id===e.caseId);const title=el('div');title.append(el('strong','',`${c?tr(c.title):e.caseId} · ${e.taskId}`),el('span','meta',skillName(e.skill)));const outcome=e.answerOk&&e.evidenceOk?'correctBoth':e.answerOk?'answerOnlyResult':e.evidenceOk?'evidenceOnlyResult':'incorrect';row.append(title,el('span',`outcome ${outcome==='correctBoth'?'ok':''}`,t(outcome)),el('span','meta',`${t('hintsShort')}: ${e.hints}`));list.append(row);});history.append(list);}
  else history.append(el('p','empty',t('noData')));
  const exportButton=btn(events.length?t('export'):t('exportEmpty'),'button secondary',exportAttempts);exportButton.disabled=!events.length;history.append(exportButton);
  history.append(btn(t('reset'),'button secondary',()=>{if(!window.confirm(t('resetConfirm')))return;for(const key of Object.keys(saved))delete saved[key];persist();goHome();}));
  history.append(el('p','notice',t(account?'accountNote':'localNote')));app.append(history);
}
function render(){if(view.name==='home')renderHome();else if(view.name==='case')renderPractice();else if(view.name==='diagnostic-home')renderDiagnosticHome();else if(view.name==='diagnostic')renderDiagnostic();else if(view.name==='teacher')renderTeacher();else if(view.name==='auth')renderAuth();else if(view.name==='recover')renderRecover();else if(view.name==='account')renderAccount();app.focus({preventScroll:true});}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;persist();render();}));
$('themeButton').addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';persist();applyTheme();});
$('homeButton').addEventListener('click',goHome);
$('teacherButton').addEventListener('click',()=>{view={name:'teacher'};render();window.scrollTo(0,0);});
$('accountButton').addEventListener('click',()=>{if(account){view={name:'account'};render();window.scrollTo(0,0);}else openAuth();});
bootstrap();
