// Story data and progression for ศพล่อเสือ.
// An original retelling of Ajarn Yod's tale. The video's later story,
// about a forest monk, is not part of this game.

export const SAVE_KEY = 'g03-sop-lor-suea'
export const HAPTICS_KEY = 'g03-haptics'
export const SAVE_VERSION = 1

export const SOURCE_CREDIT = {
  th: 'ดัดแปลงจากเรื่องเล่าของอาจารย์ยอด "ศพล่อเสือ"',
  en: 'Adapted from Ajarn Yod\'s tale "Sop Lor Suea"',
}

export const UI = {
  title: { th: 'ศพล่อเสือ', en: 'Sop Lor Suea' },
  subtitle: { th: 'ศพที่ล่อเสือ', en: 'The Corpse That Lured the Tiger' },
  tagline: { th: 'การ์ตูนผี  อ่าน  ดู  แล้วเดินไปคุย', en: 'A horror comic. Read, look, and walk over to talk.' },
  begin: { th: 'เริ่มเรื่อง', en: 'Begin the tale' },
  play: { th: 'เล่นเกม', en: 'Play' },
  cardsTitle: { th: 'เลือกเกม', en: 'Choose a game' },
  soonTitle: { th: 'ติดตามตอนต่อไป', en: 'Stay tuned' },
  soonStamp: { th: 'ตอนที่ 2 · เร็วๆ นี้', en: 'Episode 2 · Coming Soon' },
  soonHint: { th: 'เรื่องเล่าตอนต่อไปเร็วๆ นี้', en: 'Next story coming soon' },
  completed: { th: 'จบแล้ว', en: 'COMPLETED' },
  firstWalk: { th: 'แตะพื้นเพื่อเดินไปคุย', en: 'Tap to walk & talk' },
  resume: { th: 'อ่านต่อ', en: 'Continue' },
  review: { th: 'เปิดหน้าจบ', en: 'Open the ending' },
  again: { th: 'เล่าใหม่', en: 'Tell it again' },
  toTitle: { th: 'หน้าแรก', en: 'Title' },
  menu: { th: 'เมนู', en: 'Menu' },
  close: { th: 'ปิด', en: 'Close' },
  soundOn: { th: 'เสียง', en: 'Sound' },
  soundOff: { th: 'เงียบ', en: 'Quiet' },
  next: { th: 'หน้าถัดไป', en: 'Next page' },
  onward: { th: 'ไปต่อ', en: 'Go on' },
  back: { th: 'ย้อน', en: 'Back' },
  zoomIn: { th: 'ขยาย', en: 'Zoom' },
  zoomOut: { th: 'ย่อ', en: 'Fit' },
  tapContinue: { th: 'แตะเพื่อไปต่อ', en: 'Tap to go on' },
  restartAsk: { th: 'เริ่มเล่าใหม่ตั้งแต่ต้นหรือไม่', en: 'Tell the whole story again from the start?' },
  yes: { th: 'ใช่', en: 'Yes' },
  no: { th: 'ไม่', en: 'No' },
  theEnd: { th: 'จบเรื่อง', en: 'End of the tale' },
  walkHint: { th: 'แตะพื้นเพื่อเดิน  แตะคนหรือจุดที่มีวงแดง', en: 'Tap the ground to walk. Tap a person or the red ring.' },
  readHint: { th: 'แตะกรอบล่าง เพื่ออ่านต่อ', en: 'Tap the lower panel to read on.' },
  lookHint: { th: 'เดินไปดูจุดที่มีวงแดง', en: 'Walk to the place with the red ring and look.' },
  hideHint: { th: 'ขึ้นห้างแล้ว ลงไม่ได้จนกว่าจะสว่าง', en: 'You are in the hide. You cannot climb down before light.' },
  loading: { th: 'กำลังจุดตะเกียง…', en: 'Lighting the lantern…' },
  hapticsOn: { th: 'สั่น', en: 'Buzz' },
  hapticsOff: { th: 'นิ่ง', en: 'Still' },
  holdTitle: { th: 'กลั้นหายใจ', en: 'Hold your breath' },
  holdBreath: { th: 'แตะค้างไว้เพื่อกลั้นหายใจ', en: 'Hold to hold your breath' },
  breath: { th: 'ลมหายใจ', en: 'Breath' },
  suspicion: { th: 'สายตาเสือ', en: "The tiger's eye" },
  page: { th: 'หน้า', en: 'Page' },
  saved: { th: 'บันทึกแล้ว', en: 'Saved' },
  gallery: { th: 'อัลบั้มภาพ', en: 'Gallery' },
  chapters: { th: 'เลือกบท', en: 'Chapters' },
  panelsOpen: { th: 'ภาพที่เปิดแล้ว', en: 'Panels' },
  chaptersOpen: { th: 'บทที่เปิดแล้ว', en: 'Chapters open' },
  lockedChapter: { th: 'ยังไม่ถึงบทนี้', en: 'Not reached yet' },
  prev: { th: 'ก่อนหน้า', en: 'Previous' },
  share: { th: 'แชร์', en: 'Share' },
  shared: { th: 'แชร์แล้ว', en: 'Shared' },
  copied: { th: 'คัดลอกแล้ว', en: 'Copied' },
  huntTitle: { th: 'ส่องตะเกียงหาเบาะแส', en: 'Lantern clue hunt' },
  huntHint: { th: 'ลากตะเกียงไปตามพื้น แล้วค้างไว้บนรอย', en: 'Drag the lantern and hold it on a mark' },
  huntContinue: { th: 'ไปต่อ', en: 'Continue' },
  huntCount: { th: 'เบาะแส', en: 'Clues' },
  clueBook: { th: 'สมุดเบาะแส', en: 'Clue notebook' },
  tabChapters: { th: 'บท', en: 'Chapters' },
  tabPlates: { th: 'ภาพ', en: 'Plates' },
  tabClues: { th: 'เบาะแส', en: 'Clues' },
  clueFound: { th: 'พบแล้ว', en: 'FOUND' },
  clueHunt: { th: 'ไปล่าเบาะแส', en: 'Hunt clues' },
  cluesOpen: { th: 'เบาะแสที่พบ', en: 'Clues found' },
  allClues: { th: 'ตาไวครบทุกเบาะแส', en: 'All clues uncovered' },
}

export const ACTORS = {
  narrator: { th: 'เรื่องเล่า', en: 'The tale' },
  niwat: { th: 'คุณนิวัฒน์', en: 'Khun Niwat' },
  boss: { th: 'หัวหน้า', en: 'The chief' },
  headman: { th: 'ผู้ใหญ่บ้าน', en: 'The village head' },
  hunter: { th: 'พราน', en: 'The hunter' },
  doctor: { th: 'หมอม่าน', en: 'Mo Man' },
  villager: { th: 'ชาวบ้าน', en: 'A villager' },
}

export const CLUE_IDS = ['tiger-tracks', 'snapped-thread', 'corpse-mark']

export const CLUES = {
  'tiger-tracks': {
    th: 'รอยเสือจมดินที่โคนต้นไม้ ยังใหม่',
    en: 'Fresh tiger tracks pressed into the dirt at the tree.',
    hintTh: 'คืนนั้น ก่อนขึ้นห้าง ส่องตะเกียงที่โคนต้นไม้',
    hintEn: 'That night, before the climb, shine the lantern at the tree base.',
  },
  'snapped-thread': {
    th: 'สายสิญจน์ขาด กองอยู่ข้างรากไม้',
    en: 'The sacred thread is snapped, lying by the roots.',
    hintTh: 'คืนนั้น ก่อนขึ้นห้าง ส่องตะเกียงตามรากไม้ข้างทาง',
    hintEn: 'That night, before the climb, shine the lantern along the roots.',
  },
  'corpse-mark': {
    th: 'รอยแปลกบนพื้นใกล้ศพ ไม่ใช่รอยคน',
    en: 'A strange mark by the corpse. It is not a human print.',
    hintTh: 'คืนนั้น ก่อนขึ้นห้าง ส่องตะเกียงที่พื้นใกล้ศพ',
    hintEn: 'That night, before the climb, shine the lantern on the ground by the corpse.',
  },
}

export const CHAPTERS = {
  dusk: { th: '๑  ยามสนธยา', en: '1  At Dusk' },
  morning: { th: '๒  เช้าวันใหม่', en: '2  Next Morning' },
  stretcher: { th: '๓  แคร่ไม้ไผ่', en: '3  The Stretcher' },
  vigil: { th: '๔  นั่งซาก', en: '4  The Vigil' },
  path: { th: '๕  ทางป่า', en: '5  The Path' },
  painted: { th: '๖  ศพแต่งหน้า', en: '6  The Painted Corpse' },
  hide: { th: '๗  บนห้าง', en: '7  On the Hide' },
  tiger: { th: '๘  เสือลายพาดกลอน', en: '8  The Striped Tiger' },
  porch: { th: '๙  ชานบ้าน', en: '9  The Porch' },
  merit: { th: '๑๐  กรรมของเรา', en: '10  Our Own Deeds' },
}

export const LOCATIONS = {
  entrance: {
    name: { th: 'ทางเข้าหมู่บ้าน', en: 'Village Entrance' },
    when: { th: 'ยามสนธยา', en: 'Dusk' },
    width: 1900,
  },
  house: {
    name: { th: 'บ้านผู้ใหญ่บ้าน', en: "The Head's House" },
    when: { th: 'เช้า', en: 'Morning' },
    width: 2100,
  },
  yard: {
    name: { th: 'ลานหมู่บ้าน', en: 'Village Yard' },
    when: { th: 'สาย', en: 'Late morning' },
    width: 1900,
  },
  path: {
    name: { th: 'ทางป่า', en: 'Forest Path' },
    when: { th: 'บ่าย', en: 'Afternoon' },
    width: 1900,
  },
  bait: {
    name: { th: 'ที่นั่งซาก', en: 'The Bait Ground' },
    when: { th: 'เย็น', en: 'Evening' },
    width: 2100,
  },
  porch: {
    name: { th: 'ชานบ้าน', en: 'The Porch' },
    when: { th: 'ค่ำ', en: 'Night' },
    width: 1900,
  },
}

export const LINKS = {
  entrance: ['house'],
  house: ['entrance', 'yard', 'path', 'porch'],
  yard: ['house'],
  path: ['house', 'bait'],
  bait: ['path'],
  porch: ['house'],
}

export const PANEL_IDS = [
  'title',
  'stretcher',
  'painted',
  'hide',
  'corpse',
  'clap',
  'tiger',
  'play',
  'stare',
  'point',
  'crouch',
  'blackout',
  'tigerDead',
  'merit',
]

const T = (th, en) => ({ th, en })

export const BEATS = [
  {
    id: 'verse',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'คนเราสร้างความดีและความชั่วเอง ไม่ใช่ผีสาง และไม่ใช่เทวดา กรรมที่ทำไว้ อย่างไรก็ต้องพบมัน เรื่องนี้เป็นเรื่องของ คุณนิวัฒน์',
      'People make their own good and their own evil. Ghosts do not assign them. Gods do not assign them. The deed you do is the deed you will meet. This is Khun Niwat\'s story.',
    ),
  },
  {
    id: 'intro',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'คุณนิวัฒน์เป็นข้าราชการ ย้ายมาทางเหนือได้สองสามปี งานพาเขาเข้าป่าเป็นครั้งคราว เขาไม่ชอบล่าสัตว์ จะยิงก็ต่อเมื่อป้องกันตัว หรือเมื่อชาวบ้านขอให้จัดการสัตว์ร้าย',
      'Khun Niwat is a government officer, transferred to the North two or three years ago. His work takes him into the forest now and then. He dislikes hunting. He shoots only to defend himself, or when villagers ask him to put down a dangerous animal.',
    ),
  },
  {
    id: 'arrive',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'ฤดูร้อนปีหนึ่ง เขาต้องค้างที่หมู่บ้านเล็ก ทางเหนือของเชียงใหม่ ติดชายแดนพม่า พร้อมหัวหน้า และลูกน้องอีกสองคน ถึงยามสนธยา ชาวบ้านรวมกันอยู่ ทุกใบหน้าบอกว่ามีเรื่องไม่ดี',
      'One hot season he must overnight in a small village in northern Chiang Mai, on the Burmese border, with his chief and two assistants. They arrive at dusk. The villagers are gathered, and every face says something is wrong.',
    ),
  },
  {
    id: 'boss-ask',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'talk',
    hotspot: 'boss-e',
    speaker: 'boss',
    text: T(
      'นิวัฒน์ ท่าทางไม่ดีเลย มาด้วยกัน ผู้ใหญ่บ้านเป็นเพื่อนฉัน เราควรฟังจากเขาเอง',
      'Niwat, this looks bad. Come with me. The village head is a friend of mine. We should hear it from him.',
    ),
  },
  {
    id: 'head-missing',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'talk',
    hotspot: 'headman-e',
    speaker: 'headman',
    text: T(
      'ผู้หญิงบ้านนี้ไปเก็บเห็ด และหาผัก กับเพื่อนห้าหกคน ตอนบ่าย พวกเธอแยกกันหา พอใกล้ค่ำเรียกกันกลับ หายไปคนหนึ่ง ชาวบ้านกำลังจะออกตาม',
      'A woman of this village went for mushrooms and vegetables this afternoon, with five or six friends. They split up. Near dusk they called each other home, and one did not answer. The village is about to search.',
    ),
  },
  {
    id: 'boss-lights',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'talk',
    hotspot: 'boss-e',
    speaker: 'boss',
    text: T(
      'เอาไฟฉายไปทั้งสามกระบอก ฉันให้ยืมแล้ว บอกให้รีบกลับพอค่ำ อย่าตามในความมืด ที่นี่เป็นป่าใหญ่ อันตราย',
      'Take all three flashlights. I have lent them. Tell the searchers to turn back at dark. Do not search at night. This is big forest, and it is dangerous.',
    ),
  },
  {
    id: 'head-beasts',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'talk',
    hotspot: 'headman-e',
    speaker: 'headman',
    text: T(
      'สัตว์ร้ายไม่เข้าใกล้หมู่บ้านนานแล้ว ถ้ามีก็ลึกเข้าไปสองสามกิโล รอบนี้เป็นป่าโปร่ง มีไร่แซม ชาวบ้านออกล่าเป็นประจำ ถ้ามันเคยเข้ามา คงมีคนเห็นแล้ว',
      'Wild beasts have not come near the village in a long time. If any remain, they are two or three kilometers deep. Around us the forest is open, with fields between. Our people hunt often. Someone would have seen a beast by now.',
    ),
  },
  {
    id: 'nine-pm',
    chapter: 'dusk',
    location: 'entrance',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'พวกเขาอาบน้ำ กินข้าว แล้วฟังรายละเอียดต่อ ราวสามทุ่ม คนที่ออกตามทยอยกลับมา ไม่พบร่องรอยใด ๆ',
      'They bathe, eat, and hear the rest. Around nine at night the searchers drift back. They found no trace at all.',
    ),
  },
  {
    id: 'morning-docs',
    chapter: 'morning',
    location: 'house',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'รุ่งขึ้น ผู้ใหญ่บ้านขอให้อยู่ต่อ พวกเขาจึงไปต่อไม่ได้ ชาวบ้านออกตามอีกหลายสาย ก่อนเที่ยง คุณนิวัฒน์นั่งตรวจเอกสาร ในบ้านผู้ใหญ่บ้าน',
      'Next morning the village head asks them to stay, so they cannot travel on. Search parties go out again. Before noon Khun Niwat sits in the headman\'s house, checking his papers.',
    ),
  },
  {
    id: 'papers',
    chapter: 'morning',
    location: 'house',
    kind: 'talk',
    verb: 'look',
    hotspot: 'table',
    speaker: 'narrator',
    text: T(
      'เอกสารราชการยังไม่จบ แต่เขาอ่านต่อไม่ไหว ได้ยินเสียงคนวิ่งที่ลานบ้าน',
      'The official papers are unfinished, but he cannot read another line. He hears someone running in the yard.',
    ),
  },
  {
    id: 'runner',
    chapter: 'morning',
    location: 'house',
    kind: 'talk',
    hotspot: 'runner',
    speaker: 'villager',
    text: T(
      'คุณนิวัฒน์ ลานบ้านเอะอะไปหมด พวกเขากำลังหามแคร่จากป่า ไปดูเถิด',
      'Khun Niwat, the yard is in an uproar. They are carrying a stretcher in from the forest. Come and see.',
    ),
  },
  {
    id: 'stretcher',
    chapter: 'stretcher',
    location: 'yard',
    kind: 'comic',
    hotspot: 'stretcher',
    speaker: 'narrator',
    pages: [
      {
        art: 'stretcher',
        text: T(
          'ชาวบ้านหามแคร่ไม้ไผ่ ที่ผูกอย่างหยาบ เข้าลาน บนแคร่มีร่าง คลุมด้วยผ้าขาวม้า ตั้งแต่ศีรษะถึงหน้าแข้ง คือผู้หญิงที่หายไปเมื่อวาน เสือกัดตาย',
          'Villagers carry a roughly lashed bamboo stretcher into the yard. A body lies on it, covered with a checkered pha khao ma from head to shins. It is the woman who vanished yesterday. A tiger killed her.',
        ),
      },
    ],
  },
  {
    id: 'after-lunch',
    chapter: 'stretcher',
    location: 'yard',
    kind: 'talk',
    hotspot: 'boss-y',
    speaker: 'boss',
    text: T(
      'ไว้คุยที่บ้าน หลังข้าวเที่ยง ฉันอยู่กับชาวบ้านมาตั้งแต่เห็นศพ',
      'We will talk at the house, after the midday meal. I have been with the villagers since they brought her in.',
    ),
  },
  {
    id: 'agrees',
    chapter: 'vigil',
    location: 'house',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'หลังอาหาร หัวหน้าบอกว่าชาวบ้านจะนั่งซาก เพื่อล่าเสือกินคน และขอให้คุณนิวัฒน์นั่งกับพราน เขาจำใจรับ เพราะหัวหน้าขอ เพราะสงสารชาวบ้าน และเพราะอาวุธของพวกเขาไม่ดีพอ',
      'After the meal the chief says the villagers will hunt the man-eater by sitting the carcass, and they want Khun Niwat beside their hunter. He agrees, reluctantly. The chief asked. He pities the village. Their weapons are poor.',
    ),
  },
  {
    id: 'explain-vigil',
    chapter: 'vigil',
    location: 'house',
    kind: 'talk',
    hotspot: 'boss-h',
    speaker: 'boss',
    text: T(
      'นั่งซากคือการซุ่มยิง โดยใช้เหยื่อที่เสือฆ่าไว้เป็นตัวล่อ ของใหญ่เสือกินไม่หมด มันกลับมาเมื่อหิว ห้ามแตะซาก แม้เข้าใกล้ก็ไม่ควร เสือฉลาด และจมูกไว บางทีต้องรอหลายคืน',
      'Sitting the carcass means you ambush the tiger with the prey it already killed. It does not finish a large kill. It returns when hungry. Do not touch the bait, or even go near it. Tigers are clever, and their noses are sharp. Sometimes you wait many nights.',
    ),
  },
  {
    id: 'wonder',
    chapter: 'vigil',
    location: 'house',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'แล้วทำไมต้องหามศพกลับมา แทนที่จะทิ้งไว้ตรงที่พบ เขาคิดอย่างนั้น แต่ไม่ครุ่นนาน เขารับปากเพียงคืนนี้ พรุ่งนี้ต้องเดินทางต่อ',
      'Then why carry the body home, instead of leaving it where it was found? He thinks it, but not for long. He has promised only this night. Tomorrow they must travel on.',
    ),
  },
  {
    id: 'four-pm',
    chapter: 'vigil',
    location: 'house',
    kind: 'talk',
    hotspot: 'boss-h',
    speaker: 'boss',
    text: T(
      'สี่โมงเย็นแล้ว ที่นั่งซากพร้อม เอาไปเท่าที่จำเป็น ปืน กระติกน้ำ กระติกกาแฟ ไฟฉาย ชาวบ้านจัดห่อข้าว และกระบอกไม้ไผ่ให้แล้ว',
      'It is four in the afternoon. The place is ready. Take only what you need: rifle, water flask, coffee flask, flashlight. The villagers have packed rice, and a bamboo tube.',
    ),
  },
  {
    id: 'tube',
    chapter: 'vigil',
    location: 'house',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'กระบอกนั้นไว้ถ่ายเบา เพราะขึ้นห้างแล้วห้ามลง จนกว่าฟ้าจะสาง หรือมีคนมารับ การปล่อยจากห้างถือว่าผิดป่า เดินจากหมู่บ้านราวครึ่งชั่วโมง ประมาณสองกิโลเมตร',
      'The tube is for urine. Once you climb the hide you must not come down until dawn, or until someone comes for you. To relieve yourself off the platform is a forest taboo. The walk is about half an hour, some two kilometers.',
    ),
  },
  {
    id: 'path-walk',
    chapter: 'path',
    location: 'path',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'ทางป่าตอนบ่ายร้อน และเงียบเกินควร คุณนิวัฒน์เดินตามพราน ปืนอยู่ในมือ เขาเคยเข้าป่าแบบนี้หลายครั้ง แต่คราวนี้เท้าไม่อยากไป',
      'The afternoon path is hot, and quieter than it should be. Khun Niwat follows the hunter, rifle in hand. He has entered forests like this many times. This time his feet do not want to go.',
    ),
  },
  {
    id: 'hunter-quiet',
    chapter: 'path',
    location: 'path',
    kind: 'talk',
    hotspot: 'hunter-p',
    speaker: 'hunter',
    text: T(
      'อีกไม่ไกล อย่าส่งเสียง พอถึง จะได้เห็นสิ่งที่เขาจัดไว้',
      'Not far now. Do not make a sound. When we arrive, you will see what they have arranged.',
    ),
  },
  {
    id: 'painted',
    chapter: 'painted',
    location: 'bait',
    kind: 'comic',
    hotspot: 'corpse-ground',
    speaker: 'narrator',
    pages: [
      {
        art: 'painted',
        text: T(
          'คุณนิวัฒน์แทบจะหันหลังกลับ ศพถูกมัดยืนติดต้นไม้ สวมเสื้อผ้าใหม่ หน้าทาแป้ง แก้ม ปาก และคิ้วถูกเขียนสี เขาไม่เข้าใจว่าพวกเขาทำอะไร',
          'Khun Niwat almost turns back. The corpse is tied upright to a tree, in new clothes, face powdered, cheeks, lips, and eyebrows painted. He does not understand what they have done.',
        ),
      },
    ],
  },
  {
    id: 'moman',
    chapter: 'painted',
    location: 'bait',
    kind: 'talk',
    hotspot: 'boss-b',
    speaker: 'boss',
    text: T(
      'นี่เป็นวิธีของหมอม่าน คนพม่าที่อยู่หมู่บ้านนี้มาหลายปี เขาขายสมุนไพร และรักษาไข้ให้ชาวบ้าน คำว่าม่านแปลว่าพม่า ชาวบ้านนับถือเขา เขารับรองว่าเสือจะมาคืนนี้',
      'This is Mo Man\'s method. He is Burmese, and has lived here for years. He sells herbs and treats the village\'s illnesses. "Man" means Burmese. The people respect him. He guarantees the tiger will come tonight.',
    ),
  },
  {
    id: 'refuse',
    chapter: 'painted',
    location: 'bait',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'เขาอยากปฏิเสธเดี๋ยวนี้ เสือฉลาดและไวต่อกลิ่น แค่ขยับซากก็มากไป แล้วนี่เปลี่ยนผ้า และทาแป้งให้คนตาย ไม่มีเสือตัวไหนจะเข้ามา',
      'He wants to refuse, now. A tiger is clever and wary of a strange scent. Even moving the carcass is too much. New clothes and powder on the dead: no tiger would come near this.',
    ),
  },
  {
    id: 'bow',
    chapter: 'painted',
    location: 'bait',
    kind: 'talk',
    hotspot: 'headman-b',
    speaker: 'headman',
    text: T(
      'ขอร้องเถิดครับ ผมไหว้แล้วไหว้อีก หญิงคนนี้เป็นญาติของผม ถ้าคุณไม่ขึ้นห้าง พรานคนนั้นก็ไม่ยอมนั่ง',
      'I beg you. I have bowed, and I bow again. That woman is my own kin. If you will not climb the hide, the hunter will not sit it either.',
    ),
  },
  {
    id: 'signal',
    chapter: 'painted',
    location: 'bait',
    kind: 'talk',
    hotspot: 'boss-b',
    speaker: 'boss',
    text: T(
      'ตกลงตามวิธีนั่งห้าง ถ้าได้ยินเสียงปืน พวกเราจะออกไปรับ แสดงว่ายิงแล้ว ถ้าเงียบทั้งคืน พอรุ่งเช้าคุณเดินกลับมาเอง',
      'Then we agree, as one does for a night in a hide. If we hear a shot, we will come for you. It means you have fired. If the night stays quiet, walk back yourself at dawn.',
    ),
  },
  {
    id: 'sure',
    chapter: 'painted',
    location: 'bait',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'คุณนิวัฒน์รับคำ ทั้งที่มั่นใจว่าไม่มีเสือตัวไหน จะเข้าใกล้เหยื่อที่ถูกแต่งแบบนี้',
      'Khun Niwat accepts, though he is sure no tiger would come near bait dressed up like this.',
    ),
  },
  {
    id: 'ropes',
    chapter: 'painted',
    location: 'bait',
    kind: 'talk',
    hotspot: 'doctor-b',
    speaker: 'doctor',
    text: T(
      'เอาเชือกสองเส้นนี้ไป หนาเท่าหัวแม่มือ ยาวราวสองเมตร ผูกตัวกับห้างไว้ อย่าให้ตก และเมื่อเสือมา จงตั้งสติ',
      'Take these two ropes. Each is as thick as a thumb, about two meters long. Tie yourselves to the hide so you cannot fall. And when the tiger comes, keep your wits.',
    ),
  },
  {
    id: 'earth',
    chapter: 'painted',
    location: 'bait',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'เขาไม่เถียง เขาเคยนั่งห้าง เคยยิงเสือ เคยนั่งซาก แต่ไม่เคยเห็นวิธีนี้ ก่อนขึ้น เขาไหว้แม่พระธรณี ขอให้คุ้มครอง เพราะเขาจะยิงเพื่อชาวบ้านเท่านั้น เขาทำอย่างนี้ทุกครั้ง ในที่แปลก',
      'He does not argue. He has sat in hides, shot tigers, even sat over a carcass, but never like this. Before he climbs he pays respect to Mother Earth and asks protection. He will shoot only for the villagers. He does this every time, in a strange place.',
    ),
  },
  {
    id: 'lantern',
    chapter: 'hide',
    location: 'bait',
    kind: 'hunt',
    speaker: 'narrator',
    text: T(
      'ก่อนขึ้นห้าง ค่ำลงแล้ว เขายกตะเกียงส่องพื้นรอบต้นไม้ หารอยที่ยังไม่มีใครพูดถึง',
      'Before he climbs, night has come. He lifts the lantern and searches the ground around the tree for marks no one has named.',
    ),
  },
  {
    id: 'rifles',
    chapter: 'hide',
    location: 'bait',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'บนห้าง เขาตรวจปืน ส่งกระสุนเข้าลำ แล้วปิดนิรภัย พรานตรวจปืนคาบศิลาของตน เป็นสัญชาตญาณของคนเดินป่า ในป่าประมาทไม่ได้',
      'On the hide he checks his rifle, chambers a round, and sets the safety. The hunter checks his flintlock. It is instinct in people who walk the forest. Out here you do not let your guard down.',
    ),
  },
  {
    id: 'hide-view',
    chapter: 'hide',
    location: 'bait',
    kind: 'comic',
    auto: true,
    speaker: 'narrator',
    pages: [
      {
        art: 'hide',
        text: T(
          'ห้างผูกในง่ามไม้ใหญ่ สูงราวสี่เมตร พื้นไผ่มัดด้วยหวาย นั่งได้สองคน ศพอยู่ตรงหน้า ห่างเพียงสิบเมตร ทั้งที่ควรห่างสักสามสิบ ทางซ้ายคือพุ่มทึบ มองเห็นศพชัด ไม่มีอะไรบัง',
          'The hide is lashed in the fork of a great tree, about four meters up. A bamboo floor, tied with rattan, room for two. The corpse is in front, only ten meters off. It should be thirty. To the left, a dense bush. Nothing blocks the view.',
        ),
      },
    ],
  },
  {
    id: 'corpse-detail',
    chapter: 'hide',
    location: 'bait',
    kind: 'comic',
    auto: true,
    speaker: 'narrator',
    pages: [
      {
        art: 'corpse',
        text: T(
          'เชือกรัดใต้รักแร้และที่เอว เธอยืน แขนห้อย กำมือเหมือนยังสู้ เสือกินเนื้อสะโพกทั้งสองข้าง ตาเหลือก ปากอ้าเห็นฟัน ศพบวมเล็กน้อย เครื่องสำอางทำให้เธอ น่าสงสารและน่ากลัว',
          'Ropes cinch her under the arms and at the waist. She stands, arms hanging, fists clenched as if still fighting. The tiger ate both hips. Her eyes bulge. Her mouth is open on the teeth. She is slightly swollen. The makeup makes her pitiful and dreadful.',
        ),
      },
    ],
  },
  {
    id: 'silence',
    chapter: 'hide',
    location: 'bait',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'เขาเอนพิงต้นไม้ แล้วสะดุ้งกับความเงียบ ไม่มีนก ไม่มีชะนี ไม่มีแม้แต่แมลง ไม่รู้ว่าเงียบมาตั้งแต่เมื่อไร พรานก็เงี่ยหูฟัง เพิ่งเลยห้าโมง หน้าแล้ง แสงยังสว่าง',
      'He leans back against the trunk, and the quiet startles him. No birds. No gibbons. Not even insects. He cannot tell when the silence began. The hunter listens too. It is just past five. Dry season. The light is still bright.',
    ),
  },
  {
    id: 'rustle',
    chapter: 'tiger',
    location: 'bait',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'ใบไม้แห้งในพุ่มทางซ้ายกรอบแกรบ ตอนแรกเหมือนสัตว์เล็ก แล้วดังขึ้นจนรู้ว่าเป็นตัวใหญ่ เขาคว้าปืน ปลดนิรภัยอย่างแผ่ว แล้วได้ยินเสียงคำรามต่ำของเสือใหญ่',
      'Dry leaves rustle in the bush on the left. At first it sounds small. Then it is clearly something large. He takes the rifle and eases the safety off. Then a low growl. A big tiger.',
    ),
  },
  {
    id: 'how-close',
    chapter: 'tiger',
    location: 'bait',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'มันเข้าใกล้ได้อย่างไร ทั้งสองคนไม่ได้ยิน แม้แต่กิ่งไม้ หรือมันซุ่มอยู่ในพุ่มนั้น ตั้งแต่ก่อนพวกเขาเอาศพมาผูก',
      'How did it get so close, without either of them hearing a single twig? Or was it already in that bush before they came, watching while the corpse was tied?',
    ),
  },
  {
    id: 'clap',
    chapter: 'tiger',
    location: 'bait',
    kind: 'comic',
    hotspot: 'corpse-tree',
    speaker: 'narrator',
    pages: [
      {
        art: 'clap',
        text: T(
          'เสียงผู้หญิงกรีดร้อง ดังจากศพที่ถูกมัดไว้ โหยหวนทั้งกลัวและเจ็บ สิ้นเสียงนั้น เธอยกมือขึ้นปรบ สองครั้ง สามครั้ง',
          'A woman screams, from the corpse tied to the tree. Terror and pain, in one raw sound. When it ends, she lifts her hands and claps. Twice. Three times.',
        ),
      },
    ],
  },
  {
    id: 'play',
    chapter: 'tiger',
    location: 'bait',
    kind: 'comic',
    hotspot: 'bush',
    speaker: 'narrator',
    pages: [
      {
        art: 'tiger',
        text: T(
          'พุ่มสะเทือน เสือลายพาดกลอน ตัวใหญ่ที่สุดที่เขาเคยเห็น ก้าวออกมา ตาจ้องที่ศพ พอเห็นมัน ศพก็หัวเราะ ปรบมือถี่ ซอยเท้าเหมือนดีใจจนสุด',
          'The bush shakes. The biggest striped tiger he has ever seen steps out, eyes fixed on the corpse. The moment she sees it, she laughs, claps faster, and shuffles her feet in wild joy.',
        ),
      },
      {
        art: 'play',
        text: T(
          'เสือเดินเข้าไปไม่สนสิ่งอื่น อุ้งเท้าเขี่ยเธอเบา ๆ เธอหัวเราะดังขึ้น เอามือเล่นที่หัวมัน มันถอย เธอปรบมือ มันกระโจนเข้าอีก ทั้งคู่เล่นกันเหมือนแมวกับหนู',
          'The tiger walks in and ignores everything else. A paw nudges her, gently. She laughs harder and plays with its head. It draws back. She claps. It leaps in again. They play like a cat with a mouse.',
        ),
      },
    ],
  },
  {
    id: 'no-shot',
    chapter: 'tiger',
    location: 'bait',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'เขาเล็งไม่ได้ เสือหันหลัง และกระโจนไม่หยุด ถ้ายิงพลาด จนมันหนีไปทั้งที่บาดเจ็บ จะยิ่งร้าย พรานสั่นทั้งตัว ตาค้าง เชือกของหมอม่าน ที่กันเขาไม่ให้ตก',
      'He cannot take the shot. The tiger\'s back is turned, and it keeps leaping. A wounded animal escaping would be worse. The hunter shakes, eyes frozen. Only Mo Man\'s rope keeps him from falling.',
    ),
  },
  {
    id: 'stare',
    chapter: 'tiger',
    location: 'bait',
    kind: 'comic',
    hotspot: 'corpse-tree',
    speaker: 'narrator',
    pages: [
      {
        art: 'stare',
        text: T(
          'เสือหยุดเล่น นั่งลงหน้าศพ จ้องเข้าที่ตา ศพค่อย ๆ หยุดหัวเราะ มือที่ปรบอยู่ค่อย ๆ ห้อยลงเหมือนเดิม',
          'The tiger stops playing. It sits before the corpse and stares into her eyes. Slowly, she stops laughing. The clapping hands sink back to her sides.',
        ),
      },
    ],
  },
  {
    id: 'hope',
    chapter: 'tiger',
    location: 'bait',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'เขารวบสติได้บ้าง บางทีทั้งหมดนี้เป็นภาพหลอน ของคนที่นั่งในป่าซึ่งเงียบเกินไป',
      'He gets a little of his mind back. Perhaps this is a hallucination, the kind that visits someone sitting in a forest that has gone too quiet.',
    ),
  },
  {
    id: 'point',
    chapter: 'tiger',
    location: 'bait',
    kind: 'comic',
    hotspot: 'corpse-tree',
    speaker: 'narrator',
    pages: [
      {
        art: 'point',
        text: T(
          'แต่ไม่ใช่ภาพหลอน ศพเงยหน้าช้า ๆ มองตรงมาที่คุณนิวัฒน์ แล้วชี้มือมาที่ห้าง เสือหันตามนิ้ว และมองมาที่เขา',
          'But it is not a hallucination. The corpse slowly lifts her head, looks straight at Khun Niwat, and points at the hide. The tiger follows her finger, and looks at him.',
        ),
      },
    ],
  },
  {
    id: 'shot',
    chapter: 'tiger',
    location: 'bait',
    kind: 'comic',
    hotspot: 'tiger-below',
    speaker: 'narrator',
    wakeAt: 'porch',
    pages: [
      {
        art: 'crouch',
        text: T(
          'เสือเดินช้า ๆ เข้าหาห้าง ไม่ละสายตา หยุดห่างสองสามเมตร แล้วหมอบย่อตัวพร้อมจะกระโจน คุณนิวัฒน์ตัวแข็งด้วยความกลัว',
          'The tiger walks slowly toward the hide, never looking away. It stops two or three meters off and crouches to spring. Khun Niwat is rigid with fear.',
        ),
      },
      {
        art: 'blackout',
        text: T(
          'มีบางอย่างเขย่าตัวเขา ด้วยความกล้าครั้งสุดท้าย เขาเล็งที่ใบหน้าเสือแล้วเหนี่ยวไก เสียงปืนสะท้านทั้งป่า จากนั้นสติก็ดับไป',
          'Something shakes him. With the last of his courage he aims at the tiger\'s face and fires. The shot rings through the forest. Then his mind goes out.',
        ),
      },
    ],
  },
  {
    id: 'wake',
    chapter: 'porch',
    location: 'porch',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'เขารู้สึกตัวที่บ้านผู้ใหญ่บ้าน ใกล้สองทุ่ม หัวหน้า ผู้ใหญ่บ้าน และหมอม่าน อยู่ข้างเขา',
      'He comes to in the village head\'s house, close to eight in the evening. The chief, the village head, and Mo Man are beside him.',
    ),
  },
  {
    id: 'first-word',
    chapter: 'porch',
    location: 'porch',
    kind: 'auto',
    speaker: 'niwat',
    text: T('เสือ', 'Tiger.'),
  },
  {
    id: 'calmed',
    chapter: 'porch',
    location: 'porch',
    kind: 'talk',
    hotspot: 'boss-p',
    speaker: 'boss',
    text: T(
      'ใจเย็น ๆ เสือตายแล้ว กระสุนของคุณเข้าที่หัว ชาวบ้านหามมันมาไว้ที่บ้าน ถ้าไหว ออกไปดูบนชานได้',
      'Easy. The tiger is dead. Your bullet took it in the head. The villagers carried it here. If you can stand, look at it from the porch.',
    ),
  },
  {
    id: 'measure',
    chapter: 'porch',
    location: 'porch',
    kind: 'comic',
    hotspot: 'tiger-body',
    speaker: 'narrator',
    pages: [
      {
        art: 'tigerDead',
        text: T(
          'จากชาน เขาเห็นว่ามันใหญ่จริง วัดจากจมูกจรดปลายหาง ได้เจ็ดศอกหนึ่งคืบ',
          'From the porch he sees that it is truly huge. From nose to the tip of the tail it measures seven sok and one khuep, a little under four meters.',
        ),
      },
    ],
  },
  {
    id: 'aftermath',
    chapter: 'porch',
    location: 'porch',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'คืนนั้นเขานอนหวาดผวาเกือบทั้งคืน พรานที่นั่งด้วยเสียสติ และเพิ่งฟื้นเมื่อเกือบปีให้หลัง รุ่งเช้าคุณนิวัฒน์ป่วย ไปทำงานต่อไม่ได้ ต้องกลับ',
      'That night he lies in terror for nearly all of it. The hunter who sat with him loses his mind, and recovers only after almost a year. At dawn Khun Niwat is ill. He cannot go on. He must turn back.',
    ),
  },
  {
    id: 'rite-intent',
    chapter: 'merit',
    location: 'porch',
    kind: 'talk',
    hotspot: 'doctor-p',
    speaker: 'doctor',
    text: T(
      'พิธีนี้ผมเรียนจากชาวพม่า สมัยอยู่ที่นั่น นี่เป็นครั้งแรกที่ใช้ ถ้าเป็นตามที่เรียน เสือควรมาหมอบหน้าศพหญิงที่มันฆ่า เพราะผมเรียกวิญญาณเธอให้สะกดมัน',
      'I learned this rite from Burmese people, when I lived there. This was the first time I used it. As I was taught, the tiger should have crouched before the woman it killed. I had called her spirit to subdue it.',
    ),
  },
  {
    id: 'rite-turn',
    chapter: 'merit',
    location: 'porch',
    kind: 'talk',
    hotspot: 'doctor-p',
    speaker: 'doctor',
    text: T(
      'แต่เสือตัวนี้ฆ่าคนมาหลายคนแล้ว วิญญาณที่สิงมันแรงกว่า มันกลับสะกดศพ ให้ชี้ที่ที่คุณนั่งอยู่บนห้าง',
      'But this tiger had already killed many people. The spirits inside it were stronger. They took hold of the corpse instead, and made her point to where you sat in the hide.',
    ),
  },
  {
    id: 'protected',
    chapter: 'merit',
    location: 'porch',
    kind: 'talk',
    hotspot: 'doctor-p',
    speaker: 'doctor',
    text: T(
      'คุณโชคดี มีอะไรบางอย่างคุ้มครองไว้ สิ่งนั้นคืออะไร',
      'You were fortunate. Something protected you. What was it?',
    ),
  },
  {
    id: 'answer',
    chapter: 'merit',
    location: 'porch',
    kind: 'auto',
    speaker: 'niwat',
    text: T(
      'ก่อนขึ้นห้าง ผมไหว้แม่พระธรณี ขอให้คุ้มครอง เพราะจะยิงเพื่อชีวิตชาวบ้าน ไม่ใช่ฆ่าโดยไม่จำเป็น ผมไหว้ท่านทุกครั้ง ก่อนอยู่ที่แปลก',
      'Before I climbed, I paid respect to Mother Earth and asked her protection. I would shoot only to save the villagers, not to kill without need. I pay her respect every time, before I stay in a strange place.',
    ),
  },
  {
    id: 'merit-give',
    chapter: 'merit',
    location: 'porch',
    kind: 'auto',
    speaker: 'narrator',
    text: T(
      'คงเป็นแม่พระธรณีที่ช่วยเขาไว้ ตั้งแต่นั้น เวลาทำบุญ เขาอุทิศส่วนกุศลให้ท่านทุกครั้ง และให้หญิงผู้เคราะห์ร้ายคนนั้นด้วย',
      'It must have been Mother Earth who saved him. From then on, whenever he makes merit, he dedicates it to her, every time, and to that unfortunate woman as well.',
    ),
  },
  {
    id: 'moral',
    chapter: 'merit',
    location: 'porch',
    kind: 'comic',
    auto: true,
    speaker: 'narrator',
    pages: [
      {
        art: 'merit',
        text: T(
          'ความดีและความชั่ว เกิดจากการกระทำของเรา ไม่ใช่ผีมากำหนด ไม่ใช่เทวดามากำหนด กรรมที่ทำไว้ อย่างไรเสียก็ต้องพบมัน',
          'Good and evil come from what we ourselves do. Ghosts do not decide them. Gods do not decide them. Whatever karma we have made, we will meet it.',
        ),
      },
    ],
  },
]

const idle = (th, en) => ({ th, en })

export const HOTSPOTS = [
  { id: 'gate', location: 'entrance', x: 240, y: 1000, sprite: 'gate', verb: 'look', idle: idle('เสาไม้เก่า ทางเข้าหมู่บ้านในแสงสนธยา', 'An old post. The village gate, in the last of the light.') },
  { id: 'party', location: 'entrance', x: 700, y: 1000, actor: 'villager', sprite: 'assistant', untilId: 'morning-docs', idle: idle('ลูกน้องสองคนยืนฟัง ยังไม่กล้าพูด', 'The two assistants listen, and do not dare speak.') },
  { id: 'villagers-e', location: 'entrance', x: 960, y: 1000, actor: 'villager', untilId: 'morning-docs', idle: idle('ชาวบ้านกระซิบกัน เสียงเบาจนจับใจความไม่ได้', 'The villagers whisper. Too low to catch the words.') },
  { id: 'headman-e', location: 'entrance', x: 1180, y: 1000, actor: 'headman', untilId: 'morning-docs', idle: idle('ผู้ใหญ่บ้านขมวดคิ้ว มองไปทางป่า', 'The village head frowns toward the forest.') },
  { id: 'boss-e', location: 'entrance', x: 1440, y: 1000, actor: 'boss', untilId: 'morning-docs', idle: idle('หัวหน้ายืนไขว้มือ รอให้เรื่องชัดก่อน', 'The chief stands with folded arms, waiting until the matter is clear.') },
  { id: 'exit-house-e', location: 'entrance', x: 1740, y: 1000, to: 'house' },

  { id: 'exit-entrance-h', location: 'house', x: 180, y: 1000, to: 'entrance' },
  { id: 'table', location: 'house', x: 520, y: 1000, sprite: 'table', verb: 'look', untilId: 'path-walk', idle: idle('กองเอกสารยังเปิดค้างอยู่', 'The papers are still open.') },
  { id: 'headman-h', location: 'house', x: 900, y: 1000, actor: 'headman', fromId: 'morning-docs', untilId: 'path-walk', idle: idle('ผู้ใหญ่บ้านเดินไปเดินมา ไม่ยอมนั่ง', 'The village head paces, and will not sit.') },
  { id: 'exit-porch-h', location: 'house', x: 1120, y: 1000, to: 'porch' },
  { id: 'boss-h', location: 'house', x: 1400, y: 1000, actor: 'boss', fromId: 'agrees', untilId: 'path-walk', idle: idle('หัวหน้าพูดกับชาวบ้านมาทั้งเช้า', 'The chief has been talking with the villagers all morning.') },
  { id: 'runner', location: 'house', x: 1620, y: 1000, actor: 'villager', fromId: 'runner', untilId: 'stretcher', idle: idle('เขายังหายใจไม่ทัน', 'He is still out of breath.') },
  { id: 'exit-yard-h', location: 'house', x: 1860, y: 1000, to: 'yard' },
  { id: 'exit-path-h', location: 'house', x: 1980, y: 1000, to: 'path' },

  { id: 'exit-house-y', location: 'yard', x: 200, y: 1000, to: 'house' },
  { id: 'stretcher', location: 'yard', x: 980, y: 1000, sprite: 'stretcher', verb: 'look', fromId: 'stretcher', untilId: 'agrees', idle: idle('ผ้าขาวม้าไม่ขยับ', 'The checkered cloth does not stir.') },
  { id: 'villagers-y', location: 'yard', x: 1280, y: 1000, actor: 'villager', fromId: 'stretcher', untilId: 'agrees', idle: idle('ไม่มีใครอยากเปิดผ้า', 'No one wants to lift the cloth.') },
  { id: 'boss-y', location: 'yard', x: 1580, y: 1000, actor: 'boss', fromId: 'after-lunch', untilId: 'agrees', idle: idle('หัวหน้ายืนนิ่งข้างแคร่', 'The chief stands still beside the stretcher.') },

  { id: 'exit-house-p', location: 'path', x: 200, y: 1000, to: 'house' },
  { id: 'hunter-p', location: 'path', x: 1180, y: 1000, actor: 'hunter', fromId: 'path-walk', untilId: 'painted', idle: idle('พรานยกมือห้ามไม่ให้ส่งเสียง', 'The hunter lifts a hand: no noise.') },
  { id: 'exit-bait-p', location: 'path', x: 1720, y: 1000, to: 'bait' },

  { id: 'exit-path-b', location: 'bait', x: 200, y: 1000, to: 'path', layer: 'ground' },
  { id: 'hunter-b', location: 'bait', x: 780, y: 1000, actor: 'hunter', fromId: 'painted', untilId: 'rifles', layer: 'ground', idle: idle('พรานมองศพ แล้วยักไหล่', 'The hunter looks at the corpse, then shrugs.') },
  { id: 'doctor-b', location: 'bait', x: 1080, y: 1000, actor: 'doctor', fromId: 'painted', untilId: 'rifles', layer: 'ground', idle: idle('หมอม่านถือเชือกสองเส้น ยืนเงียบ', 'Mo Man holds two ropes, and says nothing yet.') },
  { id: 'headman-b', location: 'bait', x: 1340, y: 1000, actor: 'headman', fromId: 'painted', untilId: 'rifles', layer: 'ground', idle: idle('ผู้ใหญ่บ้านก้มหน้า ไม่สบตาใคร', 'The village head bows his face, and meets no one\'s eyes.') },
  { id: 'boss-b', location: 'bait', x: 1560, y: 1000, actor: 'boss', fromId: 'painted', untilId: 'rifles', layer: 'ground', idle: idle('หัวหน้ารอคำตอบ', 'The chief is waiting for an answer.') },
  { id: 'corpse-ground', location: 'bait', x: 1880, y: 1000, sprite: 'corpse', verb: 'look', fromId: 'painted', untilId: 'rifles', layer: 'ground', idle: idle('ศพถูกมัดยืน แต่งหน้าแล้ว', 'The corpse is tied upright. The face is painted.') },

  { id: 'hunter-up', location: 'bait', x: 700, y: 1000, actor: 'hunter', fromId: 'rifles', untilId: 'wake', layer: 'high', idle: idle('พรานนั่งชิดลำต้น มือกุมเชือก', 'The hunter sits against the trunk, gripping the rope.') },
  { id: 'bush', location: 'bait', x: 1180, y: 940, sprite: 'bush', verb: 'look', fromId: 'rustle', untilId: 'wake', layer: 'high', distant: true, idle: idle('พุ่มทางซ้ายขยับ แล้วก็เงียบ', 'The bush on the left shifts, then goes still.') },
  { id: 'tiger-below', location: 'bait', x: 1260, y: 1040, sprite: 'tigerCrouch', verb: 'look', fromId: 'shot', untilId: 'wake', layer: 'high', distant: true, scale: 1.35, idle: idle('เสือหมอบอยู่ใต้ห้าง', 'The tiger is crouched under the hide.') },
  { id: 'corpse-tree', location: 'bait', x: 1560, y: 960, sprite: 'corpse', verb: 'look', fromId: 'rifles', untilId: 'wake', layer: 'high', distant: true, scale: 0.82, idle: idle('ศพยังถูกมัดอยู่ที่เดิม ห่างเกินไปที่จะเรียกว่าปลอดภัย', 'The corpse is still tied there. Too close to call safe.') },

  { id: 'exit-house-porch', location: 'porch', x: 200, y: 1000, to: 'house' },
  { id: 'boss-p', location: 'porch', x: 760, y: 1000, actor: 'boss', fromId: 'wake', idle: idle('หัวหน้าไม่ผละไปไหน', 'The chief does not leave his side.') },
  { id: 'headman-p', location: 'porch', x: 1040, y: 1000, actor: 'headman', fromId: 'wake', idle: idle('ผู้ใหญ่บ้านยืนประสานมือ', 'The village head stands with his hands clasped.') },
  { id: 'doctor-p', location: 'porch', x: 1320, y: 1000, actor: 'doctor', fromId: 'wake', idle: idle('หมอม่านมองเขาเหมือนกำลังถามอะไรบางอย่าง', 'Mo Man watches him, as if about to ask something.') },
  { id: 'tiger-body', location: 'porch', x: 1680, y: 1020, sprite: 'tigerDead', verb: 'look', fromId: 'wake', scale: 1.15, idle: idle('เสือนอนนิ่งบนพื้นชาน ตาปิด', 'The tiger lies still on the porch boards. Its eyes are shut.') },
]

export const STARTS = {
  entrance: 480,
  house: 1080,
  yard: 560,
  path: 520,
  bait: 520,
  porch: 480,
}

const indexById = new Map(BEATS.map((beat, index) => [beat.id, index]))

export function beatIndex(id) {
  const index = indexById.get(id)
  if (index == null) throw new Error(`unknown beat ${id}`)
  return index
}

export function t(value, lang) {
  if (value == null) return ''
  if (typeof value === 'string') return value
  return value[lang] || value.th || ''
}

export const TYPE_CPS = 40
export const WALK_FRAME_COUNT = 4
export const WALK_FRAME_MS = 140

export function walkFrameIndex(elapsedMs, frameMs = WALK_FRAME_MS, count = WALK_FRAME_COUNT) {
  const step = frameMs > 0 ? frameMs : WALK_FRAME_MS
  const frames = count > 0 ? count : WALK_FRAME_COUNT
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0
  return Math.floor(elapsed / step) % frames
}

export function walkContact(frame) {
  return frame === 0 || frame === 2
}

export function atmosphereFor(mood) {
  if (mood === 'dusk' || mood === 'forest') return 'mist'
  if (mood === 'night' || mood === 'horror') return 'lantern'
  return 'dust'
}

export function faceLeft(fromX, toX) {
  return toX < fromX
}

const THAI_MARK = /[\u0E31\u0E33-\u0E3A\u0E47-\u0E4E]/

export function graphemes(text, Segmenter = typeof Intl !== 'undefined' ? Intl.Segmenter : null) {
  const value = String(text ?? '')
  if (!value) return []
  if (typeof Segmenter === 'function') {
    try {
      const segmenter = new Segmenter('th', { granularity: 'grapheme' })
      return Array.from(segmenter.segment(value), (part) => part.segment)
    } catch {
      /* fall through to the mark-joining split */
    }
  }
  const parts = []
  let cluster = ''
  for (const char of value) {
    if (cluster && THAI_MARK.test(char)) cluster += char
    else {
      if (cluster) parts.push(cluster)
      cluster = char
    }
  }
  if (cluster) parts.push(cluster)
  return parts
}

export function typeSlice(text, count, Segmenter) {
  return graphemes(text, Segmenter).slice(0, Math.max(0, count)).join('')
}

const CHAPTER_IDS = Object.keys(CHAPTERS)

function cleanIdList(list, allowed) {
  if (!Array.isArray(list)) return null
  const ok = new Set(allowed)
  const out = []
  for (const id of list) {
    if (ok.has(id) && !out.includes(id)) out.push(id)
  }
  return out
}

function addChapter(list, chapterId) {
  const chapters = cleanIdList(list, CHAPTER_IDS) || []
  if (!CHAPTERS[chapterId] || chapters.includes(chapterId)) return chapters
  return [...chapters, chapterId]
}

function inferredArchive(beat, done) {
  const seen = ['title']
  if (done) {
    for (const item of BEATS) {
      for (const page of item.pages || []) {
        if (!seen.includes(page.art)) seen.push(page.art)
      }
    }
    return { chapters: [...CHAPTER_IDS], seen }
  }
  const chapters = []
  const upto = Math.min(BEATS.length - 1, Math.max(0, beat))
  for (let i = 0; i <= upto; i++) {
    const id = BEATS[i].chapter
    if (!chapters.includes(id)) chapters.push(id)
  }
  for (let i = 0; i < beat && i < BEATS.length; i++) {
    for (const page of BEATS[i].pages || []) {
      if (!seen.includes(page.art)) seen.push(page.art)
    }
  }
  return { chapters, seen }
}

export function freshState(partial = {}) {
  return {
    beat: 0,
    location: 'entrance',
    done: false,
    lang: partial.lang === 'en' ? 'en' : 'th',
    mute: !!partial.mute,
    haptics: partial.haptics !== undefined ? !!partial.haptics : true,
    breathFails: Math.max(0, partial.breathFails | 0),
    seen: cleanIdList(partial.seen, PANEL_IDS) || [],
    chapters: cleanIdList(partial.chapters, CHAPTER_IDS) || [],
    cluesFound: cleanIdList(partial.cluesFound, CLUE_IDS) || [],
  }
}

export function restartState(state = {}) {
  return freshState({
    lang: state.lang,
    mute: state.mute,
    haptics: state.haptics,
    seen: state.seen,
    chapters: state.chapters,
  })
}

export function recordSeenPanel(state, panelId) {
  if (!state || !PANEL_IDS.includes(panelId)) return state
  const seen = cleanIdList(state.seen, PANEL_IDS) || []
  if (seen.includes(panelId)) return state
  return { ...state, seen: [...seen, panelId] }
}

export function recordClue(state, clueId) {
  if (!state || !CLUE_IDS.includes(clueId)) return state
  const cluesFound = cleanIdList(state.cluesFound, CLUE_IDS) || []
  if (cluesFound.includes(clueId)) return state
  return { ...state, cluesFound: [...cluesFound, clueId] }
}

export function recordReachedChapter(state, chapterId) {
  if (!state || !CHAPTERS[chapterId]) return state
  const chapters = cleanIdList(state.chapters, CHAPTER_IDS) || []
  if (chapters.includes(chapterId)) return state
  return { ...state, chapters: [...chapters, chapterId] }
}

export function isChapterUnlocked(state, chapterId) {
  if (!state || !CHAPTERS[chapterId]) return false
  if (state.done) return true
  return (cleanIdList(state.chapters, CHAPTER_IDS) || []).includes(chapterId)
}

export function archiveReady(state) {
  if (!state) return false
  if (state.done) return true
  if ((cleanIdList(state.seen, PANEL_IDS) || []).length > 0) return true
  return (cleanIdList(state.chapters, CHAPTER_IDS) || []).length > 0
}

export function jumpToChapterState(state, chapterId) {
  if (!isChapterUnlocked(state, chapterId)) return state
  const beat = BEATS.findIndex((item) => item.chapter === chapterId)
  if (beat < 0) return state
  const chapters = state.done ? [...CHAPTER_IDS] : cleanIdList(state.chapters, CHAPTER_IDS) || []
  return {
    beat,
    location: BEATS[beat].location,
    done: false,
    lang: state.lang === 'en' ? 'en' : 'th',
    mute: !!state.mute,
    haptics: state.haptics !== false,
    breathFails: Math.max(0, state.breathFails | 0),
    seen: cleanIdList(state.seen, PANEL_IDS) || [],
    chapters,
    cluesFound: cleanIdList(state.cluesFound, CLUE_IDS) || [],
  }
}

function panelStory(id) {
  if (id === 'title') {
    return {
      titleTh: UI.title.th,
      titleEn: UI.title.en,
      captionTh: UI.subtitle.th,
      captionEn: UI.subtitle.en,
    }
  }
  for (const beat of BEATS) {
    for (const page of beat.pages || []) {
      if (page.art !== id) continue
      const chapter = CHAPTERS[beat.chapter]
      return {
        titleTh: chapter.th,
        titleEn: chapter.en,
        captionTh: page.text.th,
        captionEn: page.text.en,
      }
    }
  }
  return { titleTh: '', titleEn: '', captionTh: '', captionEn: '' }
}

export function galleryEntries(state) {
  const seen = new Set(cleanIdList(state?.seen, PANEL_IDS) || [])
  return PANEL_IDS.map((id) => ({
    id,
    unlocked: seen.has(id),
    ...panelStory(id),
  }))
}

export function chapterEntries(state) {
  return CHAPTER_IDS.map((id) => ({
    id,
    titleTh: CHAPTERS[id].th,
    titleEn: CHAPTERS[id].en,
    unlocked: isChapterUnlocked(state, id),
  }))
}

export const BREATH = {
  winAt: 12,
  drainPerSec: 0.2,
  refillPerSec: 0.5,
  lookSuspicion: 0.4,
  gaspSuspicion: 0.45,
  gaspBreath: 0.3,
  warnLead: 0.6,
  looks: [2.9, 6.0, 9.0],
  assistAfter: 2,
  assistScale: 1.3,
}

export function breathLooks(fails = 0) {
  const scale = fails >= BREATH.assistAfter ? BREATH.assistScale : 1
  return BREATH.looks.map((time, index) => ({
    index,
    warnAt: time * scale - BREATH.warnLead,
    lookAt: time * scale,
  }))
}

export function createBreath(fails = 0) {
  return {
    t: 0,
    breath: 1,
    suspicion: 0,
    holding: false,
    fails: Math.max(0, fails | 0),
    gasped: false,
    phase: 'play',
  }
}

export function stepBreath(state, dt, holding) {
  if (!state || state.phase !== 'play') return { state, events: [] }
  const events = []
  const t0 = state.t
  const t1 = t0 + dt
  let breath = state.breath
  let suspicion = state.suspicion
  let gasped = state.gasped

  if (state.holding && !holding) events.push({ type: 'exhale' })
  if (!state.holding && holding) events.push({ type: 'hold' })

  if (holding) breath = Math.max(0, breath - BREATH.drainPerSec * dt)
  else breath = Math.min(1, breath + BREATH.refillPerSec * dt)

  if (breath > BREATH.gaspBreath + 0.12) gasped = false
  if (holding && breath <= 0 && !gasped) {
    gasped = true
    breath = BREATH.gaspBreath
    suspicion += BREATH.gaspSuspicion
    events.push({ type: 'gasp' })
  }

  for (const look of breathLooks(state.fails)) {
    if (t0 < look.warnAt && t1 >= look.warnAt) events.push({ type: 'warn', index: look.index })
    if (t0 < look.lookAt && t1 >= look.lookAt) {
      events.push({ type: 'look', index: look.index })
      if (!holding) {
        suspicion += BREATH.lookSuspicion
        events.push({ type: 'caught', index: look.index })
      }
    }
  }

  let phase = 'play'
  if (suspicion >= 1) {
    phase = 'fail'
    events.push({ type: 'fail' })
  } else if (t1 >= BREATH.winAt) {
    phase = 'win'
    events.push({ type: 'win' })
  }

  return {
    state: {
      ...state,
      t: t1,
      breath,
      suspicion: Math.min(1.5, suspicion),
      holding: !!holding,
      gasped,
      phase,
    },
    events,
  }
}

const SCARES = {
  clap: { kind: 'clap', level: 1, shake: 0.0032, flash: 0xffffff, flashAlpha: 0.5, duration: 480, vibrate: [28, 36, 28], sting: 'clap' },
  emerge: { kind: 'emerge', level: 2, shake: 0.0046, flash: 0xf0e2c4, flashAlpha: 0.34, duration: 340, vibrate: [18, 24, 70], sting: 'growl' },
  point: { kind: 'point', level: 3, shake: 0.006, flash: 0x8d2424, flashAlpha: 0.4, duration: 380, vibrate: [36, 28, 90], sting: 'point' },
  crouch: { kind: 'crouch', level: 4, shake: 0.0076, flash: 0x6a1818, flashAlpha: 0.55, duration: 560, vibrate: [48, 36, 80, 36, 70], sting: 'crouch' },
  shot: { kind: 'shot', level: 5, shake: 0.011, flash: 0xffffff, flashAlpha: 0.7, duration: 300, vibrate: [90, 40, 140], sting: 'shot' },
}

export function scareFor(beatId, pageArt) {
  if (beatId === 'clap') return SCARES.clap
  if (beatId === 'play') return pageArt === 'play' ? { ...SCARES.emerge, kind: 'play' } : SCARES.emerge
  if (beatId === 'point') return SCARES.point
  if (beatId === 'shot') return pageArt === 'blackout' ? SCARES.shot : SCARES.crouch
  return null
}

export function presentScare(spec, options = {}) {
  if (!spec) return null
  if (!options.reducedMotion) return spec
  return {
    ...spec,
    shake: spec.shake * 0.18,
    flashAlpha: spec.flashAlpha * 0.22,
    duration: Math.max(80, Math.round(spec.duration * 0.55)),
    vibrate: spec.vibrate.map((ms) => Math.round(ms * 0.4)),
  }
}

export function readHaptics(storage) {
  try {
    return storage.getItem(HAPTICS_KEY) !== '0'
  } catch {
    return true
  }
}

export function writeHaptics(storage, on) {
  storage.setItem(HAPTICS_KEY, on ? '1' : '0')
}

export function worldWidth(location) {
  return LOCATIONS[location]?.width || 1800
}

export function baitHigh(state) {
  return state.beat >= beatIndex('rifles') && state.beat < beatIndex('wake')
}

export function corpsePose(state) {
  if (state.beat >= beatIndex('point') && state.beat < beatIndex('wake')) return 'point'
  if (state.beat >= beatIndex('clap') && state.beat < beatIndex('stare')) return 'clap'
  return 'bound'
}

export function walkBounds(state) {
  if (state.location === 'bait' && baitHigh(state)) return { min: 280, max: 980 }
  const width = worldWidth(state.location)
  return { min: 140, max: width - 140 }
}

export function reachedLocations(state) {
  const set = new Set([state.location])
  for (let i = 0; i < state.beat && i < BEATS.length; i++) set.add(BEATS[i].location)
  if (!state.done && state.beat < BEATS.length) set.add(BEATS[state.beat].location)
  return set
}

export function canTravel(state, to) {
  if (!to || state.done) return false
  if (!LINKS[state.location]?.includes(to)) return false
  if (baitHigh(state)) return false
  if (state.beat >= beatIndex('wake') && (to === 'path' || to === 'bait')) return false
  if (state.beat >= beatIndex('wake') && (state.location === 'path' || state.location === 'bait')) return false
  return reachedLocations(state).has(to)
}

export function shortest(from, to) {
  if (from === to) return [from]
  const queue = [[from]]
  const seen = new Set([from])
  while (queue.length) {
    const path = queue.shift()
    const current = path[path.length - 1]
    for (const next of LINKS[current] || []) {
      if (seen.has(next)) continue
      const grown = [...path, next]
      if (next === to) return grown
      seen.add(next)
      queue.push(grown)
    }
  }
  return null
}

export function currentBeat(state) {
  if (state.done || state.beat < 0 || state.beat >= BEATS.length) return null
  return BEATS[state.beat]
}

export function nextStep(state) {
  if (state.done || state.beat >= BEATS.length) return { type: 'done' }
  const beat = BEATS[state.beat]
  if (state.location !== beat.location) {
    const path = shortest(state.location, beat.location)
    if (!path || path.length < 2) return { type: 'stuck', beat }
    return { type: 'go', to: path[1], dest: beat.location, beat }
  }
  if (beat.kind === 'hunt') return { type: 'hunt', beat }
  if (beat.kind === 'auto' || beat.auto) return { type: 'read', beat }
  return { type: 'act', hotspot: beat.hotspot, beat }
}

function finishBeat(state) {
  const prev = BEATS[state.beat]
  const beat = state.beat + 1
  const done = beat >= BEATS.length
  const next = BEATS[beat]
  return {
    ...state,
    beat,
    done,
    location: prev.wakeAt || state.location,
    spawnFrom: undefined,
    chapters: next ? addChapter(state.chapters, next.chapter) : cleanIdList(state.chapters, CHAPTER_IDS) || [],
  }
}

export function confirm(state, action) {
  if (!action || state.done) return state
  if (action.type === 'go') {
    if (!canTravel(state, action.to)) return state
    return { ...state, location: action.to, spawnFrom: state.location }
  }
  const step = nextStep(state)
  if (action.type === 'read') {
    if (step.type !== 'read') return state
    return finishBeat(state)
  }
  if (action.type === 'act') {
    if (step.type !== 'act' || action.hotspot !== step.hotspot) return state
    return finishBeat(state)
  }
  if (action.type === 'hunt') {
    if (step.type !== 'hunt') return state
    return finishBeat(state)
  }
  return state
}

export function isVisible(hotspot, state) {
  if (!hotspot || hotspot.location !== state.location) return false
  if (hotspot.location === 'bait' && hotspot.layer) {
    const high = baitHigh(state)
    if (hotspot.layer === 'high' && !high) return false
    if (hotspot.layer === 'ground' && high) return false
  }
  if (hotspot.to) return canTravel(state, hotspot.to)
  if (hotspot.fromId && state.beat < beatIndex(hotspot.fromId)) return false
  if (hotspot.untilId && state.beat >= beatIndex(hotspot.untilId)) return false
  return true
}

export function markerTarget(state) {
  const step = nextStep(state)
  if (step.type === 'go') {
    return HOTSPOTS.find((spot) => spot.location === state.location && spot.to === step.to) || null
  }
  if (step.type === 'act') {
    return HOTSPOTS.find((spot) => spot.id === step.hotspot) || null
  }
  return null
}

export function arrivalX(location, from) {
  if (from) {
    const exit = HOTSPOTS.find((spot) => spot.location === location && spot.to === from)
    if (exit) {
      const boundsMin = 160
      const boundsMax = worldWidth(location) - 160
      const side = exit.x < worldWidth(location) / 2 ? 140 : -140
      return Math.min(boundsMax, Math.max(boundsMin, exit.x + side))
    }
  }
  if (location === 'bait' && baitHigh({ beat: beatIndex('rifles'), location: 'bait' })) return 520
  return STARTS[location] || 480
}

export function chapterOf(state) {
  const beat = BEATS[Math.min(state.beat, BEATS.length - 1)]
  return CHAPTERS[beat.chapter]
}

export function placeLabel(state, lang) {
  if (state.location === 'bait' && baitHigh(state)) {
    return lang === 'th' ? 'บนห้าง · เย็นย่ำ' : 'On the hide · Late evening'
  }
  const loc = LOCATIONS[state.location]
  if (!loc) return ''
  let when = loc.when
  if (state.location === 'house' && state.beat >= beatIndex('agrees') && state.beat < beatIndex('wake')) {
    when = { th: 'บ่าย', en: 'Afternoon' }
  }
  if ((state.location === 'house' || state.location === 'entrance' || state.location === 'yard') && state.beat >= beatIndex('wake')) {
    when = { th: 'ค่ำ', en: 'Night' }
  }
  return `${loc.name[lang]} · ${when[lang]}`
}

export function hintText(state, lang) {
  const step = nextStep(state)
  if (step.type === 'done') return ''
  if (step.type === 'go') {
    const name = LOCATIONS[step.dest].name[lang]
    return lang === 'th' ? `เดินไปที่${name}` : `Walk to ${name}`
  }
  if (step.type === 'hunt') return UI.huntHint[lang]
  if (step.type === 'read') return UI.readHint[lang]
  const beat = step.beat
  if (beat.kind === 'comic' || beat.verb === 'look') return UI.lookHint[lang]
  const actor = ACTORS[beat.speaker] || ACTORS.narrator
  return lang === 'th' ? `เดินไปคุยกับ${actor.th}` : `Walk over and talk to ${actor.en}`
}

export function moodFor(state) {
  if (state.done) return 'end'
  if (state.beat >= beatIndex('rustle') && state.beat < beatIndex('wake')) return 'horror'
  if (state.location === 'path' || state.location === 'bait') return 'forest'
  if (state.location === 'porch') return 'night'
  if (state.location === 'entrance') return 'dusk'
  return 'day'
}

export function layoutKey(state) {
  return `${state.location}:${state.location === 'bait' && baitHigh(state) ? 'high' : 'low'}`
}

export function beatStrings(beat) {
  const lines = []
  if (beat.text) lines.push(beat.text)
  for (const page of beat.pages || []) lines.push(page.text)
  return lines
}

export function playThrough(state = freshState()) {
  const log = []
  let guard = 0
  while (!state.done && guard++ < 400) {
    const step = nextStep(state)
    log.push({
      beat: state.beat,
      id: BEATS[state.beat]?.id,
      location: state.location,
      type: step.type,
      to: step.to || null,
      hotspot: step.hotspot || null,
    })
    if (step.type === 'go') state = confirm(state, { type: 'go', to: step.to })
    else if (step.type === 'read') state = confirm(state, { type: 'read' })
    else if (step.type === 'act') state = confirm(state, { type: 'act', hotspot: step.hotspot })
    else if (step.type === 'hunt') state = confirm(state, { type: 'hunt' })
    else break
  }
  return { state, log }
}

export function validateStory() {
  const errors = []
  const ids = new Set()
  for (const beat of BEATS) {
    if (ids.has(beat.id)) errors.push(`duplicate beat ${beat.id}`)
    ids.add(beat.id)
    if (!CHAPTERS[beat.chapter]) errors.push(`${beat.id} bad chapter`)
    if (!LOCATIONS[beat.location]) errors.push(`${beat.id} bad location`)
    if (!ACTORS[beat.speaker || 'narrator']) errors.push(`${beat.id} bad speaker`)
    if (!['auto', 'talk', 'comic', 'hunt'].includes(beat.kind)) errors.push(`${beat.id} bad kind`)
    if (beat.kind === 'comic') {
      if (!beat.pages?.length) errors.push(`${beat.id} missing pages`)
      for (const page of beat.pages || []) {
        if (!PANEL_IDS.includes(page.art)) errors.push(`${beat.id} unknown art ${page.art}`)
        if (!page.text?.th || !page.text?.en) errors.push(`${beat.id} page text`)
      }
      if (!beat.auto && !beat.hotspot) errors.push(`${beat.id} comic needs hotspot`)
    } else if (!beat.text?.th || !beat.text?.en) {
      errors.push(`${beat.id} missing text`)
    }
    if (beat.kind === 'talk' && !beat.hotspot) errors.push(`${beat.id} talk needs hotspot`)
    if (beat.hotspot && !HOTSPOTS.some((spot) => spot.id === beat.hotspot)) {
      errors.push(`${beat.id} unknown hotspot ${beat.hotspot}`)
    }
    if (beat.wakeAt && !LOCATIONS[beat.wakeAt]) errors.push(`${beat.id} bad wake`)
  }
  const spotIds = new Set()
  for (const spot of HOTSPOTS) {
    if (spotIds.has(spot.id)) errors.push(`duplicate hotspot ${spot.id}`)
    spotIds.add(spot.id)
    if (!LOCATIONS[spot.location]) errors.push(`hotspot ${spot.id} bad location`)
    if (spot.to && !LOCATIONS[spot.to]) errors.push(`hotspot ${spot.id} bad exit`)
    if (spot.to && !LINKS[spot.location]?.includes(spot.to)) errors.push(`hotspot ${spot.id} unlink ${spot.to}`)
    if (spot.actor && !ACTORS[spot.actor]) errors.push(`hotspot ${spot.id} bad actor`)
  }
  for (const [from, tos] of Object.entries(LINKS)) {
    if (!LOCATIONS[from]) errors.push(`link from ${from}`)
    for (const to of tos) {
      if (!LINKS[to]?.includes(from)) errors.push(`link ${from}->${to} not returned`)
    }
  }
  if (!PANEL_IDS.includes('title')) errors.push('title panel missing')

  let state = freshState()
  let guard = 0
  while (!state.done && guard++ < 400) {
    const id = BEATS[state.beat]?.id
    const step = nextStep(state)
    if (step.type === 'stuck' || step.type === 'done') {
      errors.push(`stuck at ${id}`)
      break
    }
    if (step.type === 'act') {
      const spot = HOTSPOTS.find((item) => item.id === step.hotspot)
      if (!spot) errors.push(`missing spot ${step.hotspot}`)
      else if (!isVisible(spot, state)) errors.push(`hidden ${spot.id} at ${id}`)
    }
    if (step.type === 'go') {
      if (!canTravel(state, step.to)) errors.push(`blocked ${state.location}->${step.to} at ${id}`)
      const exit = HOTSPOTS.find((item) => item.location === state.location && item.to === step.to)
      if (!exit) errors.push(`no exit ${state.location}->${step.to}`)
      else if (!isVisible(exit, state)) errors.push(`exit hidden ${exit.id} at ${id}`)
    }
    const before = `${state.beat}:${state.location}`
    const action = step.type === 'go'
      ? { type: 'go', to: step.to }
      : step.type === 'read'
        ? { type: 'read' }
        : step.type === 'hunt'
          ? { type: 'hunt' }
          : { type: 'act', hotspot: step.hotspot }
    state = confirm(state, action)
    const after = `${state.beat}:${state.location}`
    if (after === before) {
      errors.push(`no progress at ${id}`)
      break
    }
  }
  if (!state.done) errors.push('playthrough did not finish')
  if (BEATS.at(-1)?.id !== 'moral') errors.push('last beat is not the moral')
  if (state.location !== 'porch') errors.push(`ended in ${state.location}`)
  return errors
}

export function saveGame(storage, state) {
  const haptics = state.haptics !== false
  writeHaptics(storage, haptics)
  storage.setItem(SAVE_KEY, JSON.stringify({
    v: SAVE_VERSION,
    beat: state.beat,
    location: state.location,
    done: !!state.done,
    lang: state.lang === 'en' ? 'en' : 'th',
    mute: !!state.mute,
    haptics,
    breathFails: Math.max(0, state.breathFails | 0),
    seen: cleanIdList(state.seen, PANEL_IDS) || [],
    chapters: cleanIdList(state.chapters, CHAPTER_IDS) || [],
    cluesFound: cleanIdList(state.cluesFound, CLUE_IDS) || [],
  }))
}

export function loadGame(storage) {
  try {
    const raw = storage.getItem(SAVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || data.v !== SAVE_VERSION) return null
    const lang = data.lang === 'en' ? 'en' : 'th'
    const mute = !!data.mute
    const haptics = typeof data.haptics === 'boolean' ? data.haptics : readHaptics(storage)
    const breathFails = Number.isFinite(data.breathFails) ? Math.max(0, data.breathFails) : 0
    const done = !!data.done
    let beat = Number.isFinite(data.beat) ? Math.floor(data.beat) : 0
    if (done) beat = BEATS.length
    else beat = Math.min(BEATS.length - 1, Math.max(0, beat))
    const location = LOCATIONS[data.location] ? data.location : (done ? 'porch' : 'entrance')
    const inferred = inferredArchive(beat, done)
    const seen = cleanIdList(data.seen, PANEL_IDS) ?? inferred.seen
    const chapters = cleanIdList(data.chapters, CHAPTER_IDS) ?? inferred.chapters
    const cluesFound = cleanIdList(data.cluesFound, CLUE_IDS) || []
    return { beat, location, done, lang, mute, haptics, breathFails, seen, chapters, cluesFound }
  } catch {
    return null
  }
}

export function hasProgress(state) {
  return !!state && (state.done || state.beat > 0 || state.location !== 'entrance')
}

export function cardAction(state) {
  if (!state || state.done) return 'end'
  if (hasProgress(state)) return 'continue'
  return 'start'
}

export function cardProgress(state) {
  const chapters = Object.keys(CHAPTERS)
  const seen = cleanIdList(state?.seen, PANEL_IDS) || []
  let chapter = 1
  if (state?.done) chapter = chapters.length
  else {
    const beat = BEATS[Math.min(Math.max(0, state?.beat | 0), BEATS.length - 1)]
    const index = chapters.indexOf(beat?.chapter)
    chapter = index >= 0 ? index + 1 : 1
  }
  return {
    chapter,
    chapters: chapters.length,
    plates: seen.length,
    plateTotal: PANEL_IDS.length,
    clues: (cleanIdList(state?.cluesFound, CLUE_IDS) || []).length,
    clueTotal: CLUE_IDS.length,
    completed: !!state?.done,
  }
}

export function cardProgressLabel(state, lang) {
  const progress = cardProgress(state)
  if (lang === 'en') {
    return `Chapters ${progress.chapter}/${progress.chapters} · Plates ${progress.plates}/${progress.plateTotal} · Clues ${progress.clues}/${progress.clueTotal}`
  }
  return `บท ${progress.chapter}/${progress.chapters} · ภาพ ${progress.plates}/${progress.plateTotal} · เบาะแส ${progress.clues}/${progress.clueTotal}`
}

export function clueEntries(state) {
  const found = new Set(cleanIdList(state?.cluesFound, CLUE_IDS) || [])
  const chapterIndex = CHAPTER_IDS.indexOf('hide')
  return CLUE_IDS.map((id) => ({
    id,
    found: found.has(id),
    textTh: CLUES[id].th,
    textEn: CLUES[id].en,
    hintTh: CLUES[id].hintTh,
    hintEn: CLUES[id].hintEn,
    chapter: 'hide',
    chapterIndex,
  }))
}

function unlockedProgress(state) {
  const chapters = cleanIdList(state?.chapters, CHAPTER_IDS) || []
  const plates = cleanIdList(state?.seen, PANEL_IDS) || []
  return {
    chapters: chapters.length,
    chapterTotal: CHAPTER_IDS.length,
    plates: plates.length,
    plateTotal: PANEL_IDS.length,
  }
}

export function endingSummary(state, lang) {
  const fails = Math.max(0, state?.breathFails | 0)
  const progress = unlockedProgress(state)
  let survival
  if (fails <= 0) {
    survival = lang === 'en' ? 'Survived on the first breath' : 'กลั้นหายใจผ่านในครั้งเดียว'
  } else if (fails <= 2) {
    survival = lang === 'en' ? `Barely escaped (${fails} misses)` : `รอดหวุดหวิด (พลาด ${fails} ครั้ง)`
  } else {
    survival = lang === 'en' ? `By the skin of your teeth (${fails} misses)` : `เฉียดคมเขี้ยว (พลาด ${fails} ครั้ง)`
  }
  const clues = (cleanIdList(state?.cluesFound, CLUE_IDS) || []).length
  const line = lang === 'en'
    ? `Chapters ${progress.chapters}/${progress.chapterTotal} · Plates ${progress.plates}/${progress.plateTotal} · Clues ${clues}/${CLUE_IDS.length}`
    : `บท ${progress.chapters}/${progress.chapterTotal} · ภาพ ${progress.plates}/${progress.plateTotal} · เบาะแส ${clues}/${CLUE_IDS.length}`
  if (clues < CLUE_IDS.length) return `${survival}\n${line}`
  const badge = lang === 'en' ? 'All clues uncovered' : 'ตาไวครบทุกเบาะแส'
  return `${survival}\n${line}\n${badge}`
}

export function buildShareMessage(state, moralPair, lang) {
  const moral = t(moralPair, lang)
  return `${UI.title[lang]}\n${UI.theEnd[lang]}\n${endingSummary(state, lang)}\n${moral}`
}
