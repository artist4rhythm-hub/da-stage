/* v1 — 기본으로 들어 있는 예시 쇼 두 개 + 빈 장면 틀
   왜: 처음 열어도 바로 써 볼 수 있게. 예시는 "복사해서 내 쇼 만들기"로 고쳐 쓴다.
   (공개 저장소라 아이 이름 같은 개인정보는 넣지 않음) */

export const EMPTY_SCENE = () => ({
  id: Math.random().toString(36).slice(2, 9),
  ko: '새 장면', tag: 'SCENE', layout: 'split', part: 'moon', rain: 'none',
  kicker: '', title: '제목을 적어 주세요', sub: '', body: '',
  cards: [], list: [], chips: [], badge: '', lower: '', words: [], cue: '', image: ''
});

export const blankShow = () => ({
  title: '새 쇼', short: 'SHOW', name: 'Our Little Stage', theme: 'dusk',
  opts: { live: false, ticker: false, lower: true },
  scenes: [
    { ...EMPTY_SCENE(), ko: '시작 전', tag: 'STAND BY', layout: 'title', part: 'stars', title: 'SHOW', sub: 'Our Little Stage', badge: 'COMING UP' },
    { ...EMPTY_SCENE(), ko: '첫 장면', tag: 'SCENE 1' }
  ]
});

const S = o => ({ ...EMPTY_SCENE(), ...o });

export const EXAMPLES = {
  'ex~dan': {
    title: 'DAN 뉴스', short: 'DAN', name: 'Daniel Amatz News', theme: 'newsroom',
    opts: { live: true, ticker: true, lower: true }, example: true,
    scenes: [
      S({ id: 'd0', ko: '시작 전', tag: 'STAND BY', layout: 'title', part: 'none', title: 'DAN', sub: 'Daniel Amatz News', badge: 'ON AIR SOON', lower: 'Stand by — the best and happiest news is coming up!', words: ['anchor', 'news', 'broadcast', 'live'], cue: '카메라 녹화 시작 → 3초 뒤 다음' }),
      S({ id: 'd1', ko: '오프닝', tag: 'INTRO', layout: 'split', part: 'logo', kicker: "TODAY'S STORIES", title: 'Welcome to DAN', sub: 'The best and happiest news from around the world!', list: [{ icon: '', text: 'Weather' }, { icon: '', text: 'A Local Hero' }, { icon: '', text: 'Global Missions' }, { icon: '', text: 'FTW Bike Trip' }], lower: 'Today: weather, a local hero, global missions and the FTW bike trip', words: ['anchor', 'bring', 'happiest', 'weather', 'local', 'hero', 'mission'], cue: 'Anchor 1·2 인사' }),
      S({ id: 'd2', ko: '날씨', tag: 'WEATHER', layout: 'split', part: 'sun', title: 'Weather Report', cards: [{ k: 'FORECAST', v: '100% Sunny' }, { k: "CHANCE OF GOD'S GRACE", v: 'Very High!' }, { k: 'RAIN', v: 'Only blessing showers — no raincoat needed' }, { k: 'WEAR TODAY', v: 'Belt of truth · Breastplate of righteousness · Shoes of peace' }], lower: 'Only blessing showers this week — no raincoat needed!', words: ['forecast', 'chance', 'grace', 'rainstorm', 'blessing', 'shower', 'raincoat', 'viewer', 'truth', 'righteousness', 'peace'], cue: '날씨 코너' }),
      S({ id: 'd3', ko: '선한 사마리아인', tag: 'LOCAL NEWS', layout: 'split', part: 'park', kicker: 'LOCAL NEWS', title: 'A True Hero at the Park', body: 'The paper bag ripped and fruit rolled everywhere. One student stopped, gave her extra tote bag, and helped carry the groceries home.', badge: 'So heartwarming!', lower: "Let's shine the love of Jesus wherever we go!", words: ['Samaritan', 'neighborhood', 'grocery', 'ripped', 'extra', 'tote bag', 'heartwarming'], cue: '지역 뉴스' }),
      S({ id: 'd4', ko: '선교와 부흥', tag: 'GLOBAL NEWS', layout: 'split', part: 'globe', kicker: 'GLOBAL NEWS', title: 'Mission & Revival', sub: 'Amazing reports from the Middle East!', list: [{ icon: 'music_note', text: 'Sing praise songs' }, { icon: 'volunteer_activism', text: 'Pray for one another' }, { icon: 'menu_book', text: 'Read the Bible every day' }], lower: "Let's keep praying for all missionaries around the world!", words: ['global', 'mission field', 'encounter', 'revival', 'praise', 'support'], cue: '세계 뉴스' }),
      S({ id: 'd5', ko: '제주 자전거 여행', tag: 'SCHOOL NEWS', layout: 'split', part: 'bike', kicker: 'SCHOOL NEWS', title: '5th Annual FTW Jeju Bike Trip', badge: 'F · T · W = Finding The Way', body: 'Steep hills and strong ocean winds — classmates cheered each other on and pedaled together!', chips: ['Endurance', 'Teamwork', "God's Grace"], lower: 'Congratulations to our 5th grade FTW riders!', words: ['recently', 'completed', 'annual', 'steep', 'exhausted', 'endurance', 'congratulations'], cue: '학교 뉴스' }),
      S({ id: 'd6', ko: '마무리', tag: 'WRAP-UP', layout: 'center', part: 'stars', kicker: "THAT'S ALL FOR TODAY'S BROADCAST", title: 'Thank you for watching!', chips: ['Kindness', 'Encouragement', 'Faith'], badge: 'God bless you!', lower: 'Carry kindness, encouragement and faith with you today', words: ['kindness', 'encouragement', 'faith', 'broadcast'], cue: '마무리 인사 → 5초 뒤 녹화 끝' })
    ]
  },
  'ex~fox': {
    title: '여우와 학', short: 'FOX & STORK', name: 'An Aesop Fable', theme: 'forest',
    opts: { live: false, ticker: false, lower: true }, example: true,
    scenes: [
      S({ id: 'f0', ko: '시작 전', tag: 'PROLOGUE', layout: 'title', part: 'leaves', title: 'The Fox and the Stork', sub: 'An Aesop Fable', badge: 'Once upon a time…', lower: 'Once upon a time, in a quiet forest…', words: ['fox', 'stork', 'forest', 'fable'], cue: '해설 시작' }),
      S({ id: 'f1', ko: '여우의 초대', tag: 'SCENE 1', layout: 'split', part: 'fox', rain: 'leaves', kicker: 'SCENE 1', title: "The Fox's Invitation", sub: '“Come to my house for dinner!”', lower: 'The fox wanted to play a trick on the stork.', words: ['invite', 'dinner', 'trick', 'friend'], cue: '여우 등장' }),
      S({ id: 'f2', ko: '납작한 접시', tag: 'SCENE 2', layout: 'split-r', part: 'soup', kicker: 'SCENE 2', title: 'Soup in a Flat Plate', body: 'The stork could only wet the tip of her long beak. The fox licked his plate clean.', lower: 'The stork went home hungry.', words: ['soup', 'flat', 'plate', 'beak', 'hungry'], cue: '여우 집 식탁' }),
      S({ id: 'f3', ko: '학의 초대', tag: 'SCENE 3', layout: 'split', part: 'stork', rain: 'petals', kicker: 'SCENE 3', title: "The Stork's Invitation", sub: '“Please come to my house tomorrow.”', lower: 'The next day, the stork invited the fox.', words: ['tomorrow', 'polite', 'return'], cue: '학 등장' }),
      S({ id: 'f4', ko: '목이 긴 항아리', tag: 'SCENE 4', layout: 'split-r', part: 'jar', kicker: 'SCENE 4', title: 'Dinner in a Tall Jar', body: 'The stork ate easily with her long beak. The fox could only sniff the smell.', lower: 'Now the fox went home hungry.', words: ['jar', 'narrow', 'neck', 'smell', 'sniff'], cue: '학 집 식탁' }),
      S({ id: 'f5', ko: '교훈', tag: 'THE END', layout: 'center', part: 'leaves', kicker: 'THE LESSON', title: 'Treat others the way you want to be treated.', chips: ['Kindness', 'Respect', 'Friendship'], badge: 'The End', lower: 'Thank you for watching!', words: ['lesson', 'treat', 'others', 'kindness'], cue: '다 같이 인사' })
    ]
  }
};
