// The chat is not AI. It looks for key words in the message and returns a topic.
// The website has a ready answer for every topic (client/src/chatAnswers.js).

// The order is important: safety comes first.
const TOPICS = [
  ['danger', /suicid|kill (myself|me)|end my life|want to die|wanna die|(don.?t|do not) want to (live|be here)|hurt(ing)? myself|self.?harm|cut(ting)? myself|суицид|самоуб|поконч[а-яё]* с собой|(не хочу|не хочется|незачем|надоело) (больше )?жить|хо(чу|чется) (умереть|исчезнуть)|уби(ть|ю) себя|навред[а-яё]* себе|реж[а-яё]* себя|порезать себя|өлгім келеді|өмір сүргім келмейді/i],
  ['violence', /(hits|beats|hit|beat|hurts|threatens) me|abus|violence|rape|насили|меня (бь[её]т|бьют|избива|ударил)|(бь[её]т|бьют|избивает|угрожает) (меня|мне)|(меня|мне) угрожа|зорлық|ұрады/i],
  ['tests', /ferritin|blood test|test result|lab|vitamin|hemoglobin|ферритин|анализ|витамин|гемоглобин|талдау/i],
  ['air', /smog|the air|air quality|dirty air|aqi|смог|воздух|түтін|ауа/i],
  ['study', /exam|study|studies|university|deadline|homework|экзамен|уч[её]б|универ|дедлайн|сесси|емтихан|оқу/i],
  ['sleep', /sleep|insomnia|awake|сон(?![а-яё])|сплю|спать|бессонниц|уснуть|ұйқы/i],
  ['lonely', /lonely|alone|no friends|одинок|один(?![а-яё])|одна(?![а-яё])|нет друзей|жалғыз/i],
  ['anxious', /anxi|worr|panic|afraid|scared|stress|тревог|тревож|паник|боюсь|страшно|стресс|пережива|қорқ|уайым/i],
  ['tired', /tired|exhaust|burn.?out|no energy|drained|устал|выгор|нет сил|шарша/i],
  ['sad', /sad|cry|unhappy|bad day|груст|плач|плохо|тоск|мұңды/i],
  ['thanks', /thank|спасибо|рахмет/i],
  ['hello', /^(hi|hello|hey|привет|здравствуй|салам|сәлем)/i],
];

export function findTopic(text) {
  return TOPICS.find(([, words]) => words.test(text))?.[0] ?? 'other';
}
