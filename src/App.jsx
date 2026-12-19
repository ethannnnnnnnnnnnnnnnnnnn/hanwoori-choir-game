import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Music, Users, Trophy, Settings, Play, Pause, RotateCcw,
  Volume2, VolumeX, Eye, Shield, Sparkles,
  XCircle, DoorOpen, Lock, Unlock, UserPlus, HelpCircle,
  ChevronRight, ChevronLeft, Award, Crown, Compass, Layers,
  Smartphone, Monitor, Sliders, Bell, Heart, HandMetal, Smile,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RefreshCw, LogOut,
  Plus, Trash2, Edit3, Check, AlertTriangle, Radio, Camera, Download, Share2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged
} from 'firebase/auth';
import {
  getDatabase, ref, get, set, update, remove, onValue, onDisconnect, onChildAdded, onChildChanged, onChildRemoved
} from 'firebase/database';

// ==========================================
// 0. FIREBASE & MULTIPLAYER INITIALIZATION
// ==========================================
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCA1K9nYC3UDIy-MU6XFJFK9PUh8OAFPPs",
  authDomain: "hanwoori-choir-game.firebaseapp.com",
  databaseURL: "https://hanwoori-choir-game-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hanwoori-choir-game",
  storageBucket: "hanwoori-choir-game.firebasestorage.app",
  messagingSenderId: "659716969127",
  appId: "1:659716969127:web:e31ade6b013306c41a4182"
};

let app = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'hanwoori-choir-20th';

try {
  let firebaseConfig = DEFAULT_FIREBASE_CONFIG;
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    firebaseConfig = typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
  } else if (import.meta.env && import.meta.env.VITE_FIREBASE_CONFIG) {
    try {
      firebaseConfig = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG);
    } catch (err) {
      console.warn('VITE_FIREBASE_CONFIG parse error, using default:', err);
    }
  }

  if (firebaseConfig && firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getDatabase(app);
  }
} catch (e) {
  console.warn('Firebase init fallback to local BroadcastChannel mode:', e);
}

// ==========================================
// 1. CONSTANTS, AVATAR PRESETS & SAMPLE QUIZZES
// ==========================================
const MAP_WIDTH = 1200;
const MAP_HEIGHT = 800;

// 한우리 합창단 20기 공식 단원 명단 (이름 및 휴대폰 뒷번호 4자리)
const OFFICIAL_MEMBERS = [
  { no: 1, name: '최예진', shortName: '예진', phone: '9908', avatarId: 'haeun', isAdmin: false },
  { no: 2, name: '송주아', shortName: '주아', phone: '3949', avatarId: 'yujin', isAdmin: false },
  { no: 3, name: '심병수', shortName: '병수', phone: '3051', avatarId: 'dowon', isAdmin: false },
  { no: 4, name: '이원배', shortName: '원배', phone: '8439', avatarId: 'minseok', isAdmin: false },
  { no: 5, name: '한승환', shortName: '승환', phone: '8070', avatarId: 'hyuno', isAdmin: false },
  { no: 6, name: '고태율', shortName: '태율', phone: '4004', avatarId: 'dion', isAdmin: false },
  { no: 7, name: '사제환', shortName: '제환', phone: '8836', avatarId: 'conductor', isAdmin: false },
  { no: 8, name: '이현주', shortName: '현주', phone: '0540', avatarId: 'chaewon', isAdmin: false },
  { no: 9, name: '이경환', shortName: '경환', phone: '1115', avatarId: 'dawon', isAdmin: false },
  { no: 10, name: '최지은', shortName: '지은', phone: '8697', avatarId: 'seohyun', isAdmin: false },
  { no: 11, name: '김인애', shortName: '인애', phone: '3992', avatarId: 'soohyun', isAdmin: false },
  { no: 12, name: '이유정', shortName: '유정', phone: '2839', avatarId: 'soyoung', isAdmin: false },
  { no: 13, name: '황유빈', shortName: '유빈', phone: '2901', avatarId: 'haeun', isAdmin: false },
  { no: 14, name: '황동원', shortName: '동원', phone: '7573', avatarId: 'dowon', isAdmin: false },
  { no: 15, name: '김다솔', shortName: '다솔', phone: '1208', avatarId: 'chaewon', isAdmin: false },
  { no: 16, name: '김석준', shortName: '석준', phone: '2918', avatarId: 'conductor', isAdmin: true }, // 관리자
  { no: 17, name: '이민우', shortName: '민우', phone: '4637', avatarId: 'minseok', isAdmin: false },
  { no: 18, name: '이대건', shortName: '대건', phone: '0222', avatarId: 'hyuno', isAdmin: false },
  { no: 19, name: '이상언', shortName: '상언', phone: '4015', avatarId: 'dowon', isAdmin: false },
  { no: 20, name: '여승진', shortName: '승진', phone: '0000', avatarId: 'dowon', isAdmin: false },
  { no: 21, name: '김찬호', shortName: '찬호', phone: '0000', avatarId: 'minseok', isAdmin: false },
  { no: 22, name: '이대희', shortName: '대희', phone: '0000', avatarId: 'hyuno', isAdmin: false },
  { no: 23, name: '고태석', shortName: '태석', phone: '0000', avatarId: 'dion', isAdmin: false },
  { no: 24, name: '이규민', shortName: '규민', phone: '0000', avatarId: 'conductor', isAdmin: false },
  { no: 25, name: '최영웅', shortName: '영웅', phone: '0000', avatarId: 'quokka', isAdmin: false },
  { no: 26, name: '최예찬', shortName: '예찬', phone: '0000', avatarId: 'puppy', isAdmin: false },
  { no: 27, name: '맹유나', shortName: '유나', phone: '0000', avatarId: 'haeun', isAdmin: false },
  { no: 28, name: '김수빈', shortName: '수빈', phone: '0000', avatarId: 'yujin', isAdmin: false },
  { no: 29, name: '신가림', shortName: '가림', phone: '0000', avatarId: 'soyoung', isAdmin: false },
];

// 한우리 합창단 20기 일러스트 실물 SD 캐릭터 프리셋 (총 13종)
const AVATAR_PRESETS = [
  { id: 'conductor', name: '마에스트로 연주복', sprite: 'conductor', defaultNick: '단원', hair: 'short_parted', hairColor: '#3a2618', outfit: '#f5efe6', bottom: '#2b2b2b', acc: 'baton', skin: '#ffe4d6' },
  { id: 'hyuno', name: '따뜻한 브라운 코트', sprite: 'hyuno', defaultNick: '단원', hair: 'medium_wave', hairColor: '#5c3c24', outfit: '#eee5d8', bottom: '#4a3b2c', acc: 'none', skin: '#ffe4d6' },
  { id: 'dowon', name: '클래식 네이비 수트', sprite: 'dowon', defaultNick: '단원', hair: 'neat_boy', hairColor: '#242024', outfit: '#2b3548', bottom: '#1e2430', acc: 'tie', skin: '#ffe2d1' },
  { id: 'minseok', name: '단정한 화이트 셔츠', sprite: 'minseok', defaultNick: '단원', hair: 'parted_boy', hairColor: '#232b38', outfit: '#eef2f7', bottom: '#2e3846', acc: 'glasses', skin: '#ffe2d1' },
  { id: 'dawon', name: '내추럴 보브 숏컷', sprite: 'dawon', defaultNick: '단원', hair: 'short_parted', hairColor: '#594233', outfit: '#f7f3ef', bottom: '#42352b', acc: 'note', skin: '#ffe4d6' },
  { id: 'dion', name: '시크 다크 블레이저', sprite: 'dion', defaultNick: '단원', hair: 'neat_boy', hairColor: '#1f242d', outfit: '#2c3038', bottom: '#1f2229', acc: 'badge', skin: '#ffe4d6' },
  { id: 'chaewon', name: '단정한 카라 원피스', sprite: 'chaewon', defaultNick: '단원', hair: 'bob_cute', hairColor: '#b5926b', outfit: '#697a8c', bottom: '#3a4450', acc: 'collar', skin: '#ffe6d8' },
  { id: 'seohyun', name: '우아한 골드 웨이브', sprite: 'seohyun', defaultNick: '단원', hair: 'wavy_long', hairColor: '#b88658', outfit: '#e8d8c8', bottom: '#5c4636', acc: 'ribbon', skin: '#ffe8dc' },
  { id: 'soohyun', name: '러블리 리본 헤어', sprite: 'soohyun', defaultNick: '단원', hair: 'half_tie', hairColor: '#6b442a', outfit: '#d96b6b', bottom: '#f5e6e8', acc: 'bow', skin: '#ffe6d8' },
  { id: 'yujin', name: '발랄한 핑키 트윈', sprite: 'yujin', defaultNick: '단원', hair: 'twintail', hairColor: '#e87a90', outfit: '#f4a7b9', bottom: '#3b4254', acc: 'hairpin', skin: '#ffeaf0' },
  { id: 'soyoung', name: '따뜻한 베레모 코트', sprite: 'soyoung', defaultNick: '단원', hair: 'braid_warm', hairColor: '#69462d', outfit: '#d9c2a6', bottom: '#5c4330', acc: 'beret', skin: '#ffe6d8' },
  { id: 'haeun', name: '로맨틱 롱헤어', sprite: 'haeun', defaultNick: '단원', hair: 'long_straight', hairColor: '#3b2e35', outfit: '#f0e6ec', bottom: '#483b42', acc: 'headband', skin: '#ffe8e8' },
  { id: 'puppy', name: '귀여운 마스코트 뽀삐', sprite: 'puppy', defaultNick: '단원', hair: 'round_boy', hairColor: '#ffffff', outfit: '#ffffff', bottom: '#ffffff', acc: 'none', skin: '#ffffff' },
  { id: 'quokka', name: '행복한 미소 쿼카', sprite: 'quokka', defaultNick: '단원', hair: 'round_boy', hairColor: '#9c6b43', outfit: '#b07d52', bottom: '#8c5e38', acc: 'none', skin: '#f2d9b8' },
  { id: 'redpanda', name: '귀여운 레서판다', sprite: 'redpanda', defaultNick: '단원', hair: 'round_boy', hairColor: '#d45a2a', outfit: '#d45a2a', bottom: '#4a2b1d', acc: 'none', skin: '#fff5e6' },
];

// 레거시 아바타 ID 매핑 테이블 (기존 사용자 호환)
const AVATAR_ID_MAP = {
  yejin: 'haeun',
  jua: 'yujin',
  byungsoo: 'dowon',
  wonbae: 'minseok',
  seunghwan: 'hyuno',
  taeyul: 'dion',
  jehwan: 'conductor',
  hyunjoo: 'chaewon',
  kyunghwan: 'dawon',
  jieun: 'seohyun',
  inae: 'soohyun',
  yujeong: 'soyoung',
  yubin: 'haeun',
  dongwon: 'dowon',
  dasol: 'chaewon',
  conductor: 'conductor',
  minwoo: 'minseok',
  daegeon: 'hyuno',
  sangeon: 'dowon',
  puppy: 'puppy'
};

// 음악실 로비 내 가구 충돌 박스 및 Y-Sorting(깊이 정렬) 기준선 정의
const LOBBY_OBSTACLES = [
  // 상단 벽 및 창문/책장 영역
  { id: 'top_wall', name: '상단 칠판 벽면', x: 0, y: 0, w: 1200, h: 255, sortY: 255 },
  { id: 'left_bookshelf', name: '좌측 악보 책장', x: 0, y: 255, w: 115, h: 310, sortY: 540 },
  { id: 'right_bookshelf', name: '우측 악기 수납장', x: 1085, y: 255, w: 115, h: 310, sortY: 540 },
  // 중앙 그랜드 피아노
  { id: 'grand_piano', name: '중앙 그랜드 피아노', x: 515, y: 270, w: 225, h: 125, sortY: 380 },
  { id: 'piano_bench', name: '피아노 의자', x: 490, y: 392, w: 72, h: 42, sortY: 425 },
  // 좌측 하단 라운지 테이블 구역
  { id: 'lounge_table', name: '좌하단 티테이블 라운지', x: 45, y: 585, w: 295, h: 185, sortY: 720 },
  // 우측 하단 공지사항 데스크 구역
  { id: 'notice_desk', name: '우하단 공지사항 데스크', x: 880, y: 635, w: 300, h: 165, sortY: 750 },
  // 우측 강아지 & 미니 테이블
  { id: 'right_mini_table', name: '우측 미니 모니터 테이블', x: 1055, y: 495, w: 120, h: 95, sortY: 575 },
];

// 퀴즈방 출입문 포털 영역
const PORTALS = {
  music: { id: 'music', name: '🎵 음악 퀴즈방', sub: '헷갈리는 명곡 10선!', x: 120, y: 215, w: 175, h: 145, entryX: 205, entryY: 335, color: '#ff8da1' },
  person: { id: 'person', name: '💡 상식·인물 퀴즈방', sub: '알쏭달쏭 상식·OX 도전!', x: 905, y: 215, w: 175, h: 145, entryX: 990, entryY: 335, color: '#6ec6ff' },
};

// 확정된 음악 퀴즈 10문항 & 합창단/트렌드 맞춤형 퀴즈 데이터
const INITIAL_QUIZZES = [
  // [파트 1] 헷갈리는 레전드 음악 퀴즈 20선 (room: 'music')
  {
    id: 'm1',
    room: 'music',
    title: '음악 Q1. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '최예나 - 캐치캐치',
    optionB: "아일릿 - it's me",
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm2',
    room: 'music',
    title: '음악 Q2. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '하츠투하츠(Hearts2Hearts) - The Chase',
    optionB: '하츠투하츠(Hearts2Hearts) - RUDE!',
    answer: 'A',
    melodyId: 'butterfly',
    duration: 5
  },
  {
    id: 'm3',
    room: 'music',
    title: '음악 Q3. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "아일릿(ILLIT) - 체포하겠어 (You're Under Arrest)",
    optionB: '키키(KiiiKiii) - 404 (New Era)',
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm4',
    room: 'music',
    title: '음악 Q4. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '드보르자크 – 〈신세계 교향곡〉 4악장',
    optionB: '바그너 – 〈발퀴레의 기행〉',
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm5',
    room: 'music',
    title: '음악 Q5. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '코요태 - 순정',
    optionB: '코요태 - 비몽',
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm6',
    room: 'music',
    title: '음악 Q6. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '쿨(COOL) - 해변의 여인',
    optionB: '쿨(COOL) - 애상',
    answer: 'A',
    melodyId: 'butterfly',
    duration: 5
  },
  {
    id: 'm7',
    room: 'music',
    title: '음악 Q7. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '터보 - Love Is... (3+3=0)',
    optionB: '터보 - 나 어릴 적 꿈',
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm8',
    room: 'music',
    title: '음악 Q8. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '아이브(IVE) - REBEL HEART',
    optionB: '아이브(IVE) - BANG BANG',
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm9',
    room: 'music',
    title: '음악 Q9. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '아이유 - 좋은 날 (Good Day)',
    optionB: '아이유 - 너랑 나 (You & I)',
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm10',
    room: 'music',
    title: '음악 Q10. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '버즈 - 가시',
    optionB: '버즈 - 겁쟁이',
    answer: 'A',
    melodyId: 'butterfly',
    duration: 5
  },
  {
    id: 'm11',
    room: 'music',
    title: '음악 Q11. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "쇼스타코비치 – 〈재즈 모음곡 2번〉 중 '왈츠 2번'",
    optionB: '브람스 – 〈헝가리 무곡〉 5번',
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm12',
    room: 'music',
    title: '음악 Q12. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '체리필터 - 낭만고양이',
    optionB: '체리필터 - 오리날다',
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm13',
    room: 'music',
    title: '음악 Q13. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: 'SG워너비 - 라라라',
    optionB: 'SG워너비 - 내 사람',
    answer: 'B',
    melodyId: 'butterfly',
    duration: 5
  },
  {
    id: 'm14',
    room: 'music',
    title: '음악 Q14. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "뮤지컬 〈시카고〉 – 'Roxie (록시)'",
    optionB: "뮤지컬 〈시카고〉 – 'All That Jazz (올 댓 재즈)'",
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm15',
    room: 'music',
    title: '음악 Q15. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '다비치 - 8282',
    optionB: '다비치 - 사랑과 전쟁',
    answer: 'A',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm16',
    room: 'music',
    title: '음악 Q16. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "비제 – 〈카르멘〉 중 '투우사의 노래'",
    optionB: "베르디 – 〈라 트라비아타〉 중 '축배의 노래'",
    answer: 'A',
    melodyId: 'butterfly',
    duration: 5
  },
  {
    id: 'm17',
    room: 'music',
    title: '음악 Q17. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: '데이식스(DAY6) - 한 페이지가 될 수 있게',
    optionB: '데이식스(DAY6) - 예뻤어',
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm18',
    room: 'music',
    title: '음악 Q18. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "뮤지컬 〈맘마미아!〉 – 'Mamma Mia'",
    optionB: "뮤지컬 〈맘마미아!〉 – 'Honey, Honey'",
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },
  {
    id: 'm19',
    room: 'music',
    title: '음악 Q19. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "비발디 – 〈사계〉 중 '봄' 3악장 (Allegro, 전원 무곡)",
    optionB: "비발디 – 〈사계〉 중 '가을' 3악장 (Allegro, 사냥)",
    answer: 'B',
    melodyId: 'good_day',
    duration: 5
  },
  {
    id: 'm20',
    room: 'music',
    title: '음악 Q20. 다음 노래를 듣고 제목을 맞춰주세요.',
    desc: '음악을 잘 듣고 정답이라고 생각하는 A 또는 B 구역으로 이동하세요!',
    optionA: "카를 오르프 – 〈카르미나 부라나〉 중 'O Fortuna'",
    optionB: "베르디 – 〈레퀴엠〉 중 '진노의 날 (Dies Irae)'",
    answer: 'A',
    melodyId: 'christmas',
    duration: 5
  },

  // [사전문제] 워밍업 합창단 퀴즈 (room: 'person', 점수 미반영 & 탈락 시 자동 부활)
  {
    id: 'p0',
    room: 'person',
    isWarmup: true,
    title: '사전문제. 악보에서 "점점 여리게(작게)" 부르라는 뜻의 이탈리아어 용어는?',
    desc: '본격적인 게임 시작 전 워밍업 사전문제입니다! 크레센도(점점 크게)의 반대말을 골라 A 또는 B 구역으로 이동해 보세요!',
    optionA: '디크레센도 (Decrescendo)',
    optionB: '안단테 (Andante)',
    answer: 'A',
    duration: 5
  },
  // [파트 2] 합창단 상식 & 단원 & OX 퀴즈 (room: 'person')
  {
    id: 'p1',
    room: 'person',
    title: '합창단 Q1. 여성 최고 음역대인 "소프라노(Soprano)"의 이탈리아어 어원 뜻은?',
    desc: '합창단원이라면 솔깃할 성악 상식! 과연 소프라노의 원래 어원은 무엇일까요?',
    optionA: '"가장 높은 / 위쪽의" 라는 뜻',
    optionB: '"맑게 울리는 종소리" 라는 뜻',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p2',
    room: 'person',
    title: '합창단 Q2. 우리 합창단 "김다솔" 단원의 이름에 담긴 진짜 뜻은 무엇일까요?',
    desc: '🔥 힌트: 지금 경기장 안에서 움직이는 [김다솔] 단원을 찾아 쫄쫄 따라가 보세요! (낚시 주의!)',
    optionA: '순우리말: 다보록하게 가지가 많이 퍼진 어린 소나무',
    optionB: '다윗과 솔로몬',
    answer: 'B',
    duration: 5
  },
  {
    id: 'p3',
    room: 'person',
    title: '합창단 Q3. 표준 피아노 건반의 총 개수는 몇 개일까요?',
    desc: '흰 건반과 검은 건반을 모두 합친 표준 그랜드 피아노의 총 건반 수! A 또는 B 구역으로 이동하세요!',
    optionA: '88개',
    optionB: '76개',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p4',
    room: 'person',
    title: '합창단 Q4. "최예진"은 고수(향신료)를 좋아한다.',
    desc: 'OX 퀴즈! 맞다고 생각하면 A(O), 아니라고 생각하면 B(X) 구역으로 이동하세요!',
    optionA: 'O',
    optionB: 'X',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p5',
    room: 'person',
    title: '합창단 Q5. 지금 들려주는 음의 계이름은 무엇일까요??',
    desc: '절대음감 & 상대음감 총동원! 들리는 음을 잘 듣고 A 또는 B 구역으로 이동하세요!',
    optionA: '파(Fa)',
    optionB: '시(Si)',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p6',
    room: 'person',
    title: '합창단 Q6. "이현주"의 발 사이즈는 235mm이다.',
    desc: 'OX 퀴즈! 맞다고 생각하면 A(O), 아니라고 생각하면 B(X) 구역으로 이동하세요!',
    optionA: 'O',
    optionB: 'X',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p7',
    room: 'person',
    title: "합창단 Q7. '애국가'의 작곡가로 알려진 인물은 누구일까요?",
    desc: '음악 상식 퀴즈! 정답이라고 생각하는 인물의 구역으로 이동하세요!',
    optionA: '안익태',
    optionB: '홍난파',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p8',
    room: 'person',
    title: '합창단 Q8. 입을 다문 채 코를 막고 콧노래(허밍)를 부르는 것은 신체 구조상 불가능하다.',
    desc: 'OX 퀴즈! 직접 해봐도 좋아요! 맞으면 A(O), 틀리면 B(X) 구역으로 이동하세요!',
    optionA: 'O',
    optionB: 'X',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p9',
    room: 'person',
    title: '합창단 Q9. "고태율"은 주식에 -1억이 물려있다.',
    desc: 'OX 퀴즈! 맞다고 생각하면 A(O), 아니라고 생각하면 B(X) 구역으로 이동하세요!',
    optionA: 'O',
    optionB: 'X',
    answer: 'A',
    duration: 5
  },
  {
    id: 'p10',
    room: 'person',
    title: "합창단 Q10. 낙타의 등에 볼록하게 솟아 있는 '혹' 속에는 사막을 견디기 위한 물이 가득 차 있다.",
    desc: 'OX 퀴즈! 맞으면 A(O), 틀리면 B(X) 구역으로 이동하세요!',
    optionA: 'O',
    optionB: 'X',
    answer: 'B',
    duration: 5
  }
];

// ==========================================
// 2. WEB AUDIO SYNTHESIZER (효과음 및 음악 퀴즈 샘플 멜로디)
// ==========================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 0.15, type = 'sine', delay = 0, vol = 0.12) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // ignore audio context errors
    }
  }

  playSelect() {
    this.playTone(523.25, 0.1, 'triangle', 0, 0.1);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.1);
  }

  playShutter() {
    this.playTone(1200, 0.04, 'triangle', 0, 0.14);
    this.playTone(880, 0.07, 'sine', 0.045, 0.12);
    this.playTone(1318.5, 0.12, 'triangle', 0.09, 0.1);
  }

  playTick(urgent = false) {
    this.playTone(urgent ? 880 : 440, 0.06, 'sine', 0, urgent ? 0.15 : 0.08);
  }

  playTrapdoorDrop() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // 쿵! 바닥 열리는 소리 + 아래로 추락하는 슬라이드 사운드
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 1.1);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    } catch (e) {}
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.25, 'triangle', idx * 0.12, 0.16);
    });
    this.playTone(1046.5, 0.6, 'sine', 0.48, 0.2);
  }

  playSampleMelody(melodyId) {
    if (melodyId === 'good_day') {
      const seq = [
        [523.25, 0], [587.33, 0.2], [659.25, 0.4], [783.99, 0.6],
        [880.0, 0.85], [783.99, 1.1], [659.25, 1.35], [1046.5, 1.6]
      ];
      seq.forEach(([f, d]) => this.playTone(f, 0.2, 'triangle', d, 0.15));
    } else if (melodyId === 'butterfly') {
      const seq = [
        [392.0, 0], [440.0, 0.25], [493.88, 0.5], [587.33, 0.75],
        [659.25, 1.05], [587.33, 1.35], [783.99, 1.65]
      ];
      seq.forEach(([f, d]) => this.playTone(f, 0.24, 'sine', d, 0.16));
    } else {
      const seq = [
        [659.25, 0], [659.25, 0.22], [659.25, 0.45],
        [659.25, 0.75], [659.25, 0.97], [659.25, 1.2],
        [659.25, 1.5], [783.99, 1.7], [523.25, 1.9], [587.33, 2.1], [659.25, 2.3]
      ];
      seq.forEach(([f, d]) => this.playTone(f, 0.18, 'triangle', d, 0.15));
    }
  }
}

const soundFX = new SoundEngine();

// ==========================================
// 3. CANVAS DRAWING HELPERS (원본 음악실 완벽 복원 & 독립 아바타 렌더러)
// ==========================================

// 둥근 사각형 헬퍼
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// 3.0 아바타 스프라이트 프리로더 (4방향 × 4프레임 워킹 애니메이션 + 단일 스프라이트 폴백)
const AVATAR_SPRITES = {};       // { name: Image }  — static thumbnail & fallback
const AVATAR_WALK_FRAMES = {};   // { name_dir_frame: Image } — lazy loaded per character
const WALK_LOADING_STARTED = new Set();

const AVATAR_SPRITE_NAMES = [
  'conductor', 'dowon', 'hyuno', 'yujin', 'chaewon', 'seohyun',
  'dion', 'minseok', 'soyoung', 'soohyun', 'dawon', 'haeun', 'puppy',
  'quokka', 'redpanda'
];

// Characters that have full 4-direction walk frames available (all 15!)
const WALK_ANIM_CHARS = new Set([
  'conductor', 'dowon', 'hyuno', 'yujin', 'chaewon', 'seohyun',
  'dion', 'minseok', 'soyoung', 'soohyun', 'dawon', 'haeun', 'puppy',
  'quokka', 'redpanda'
]);
const WALK_DIRS = ['down', 'left', 'right', 'up'];
const WALK_FRAME_COUNT = 4;

if (typeof window !== 'undefined') {
  AVATAR_SPRITE_NAMES.forEach((name) => {
    // Static thumbnail & fallback sprite (only 15 requests on page load, with auto-retry)
    const img = new Image();
    const baseSrc = `${import.meta.env.BASE_URL}avatars/${name}.png?v=20261215`;
    let retries = 0;
    img.onerror = () => {
      if (retries < 2) {
        retries += 1;
        setTimeout(() => { img.src = `${baseSrc}&r=${retries}`; }, 400 * retries);
      }
    };
    img.src = baseSrc;
    AVATAR_SPRITES[name] = img;
  });
}

// Helper: lazily load 4-direction walk frames only when a character is actually rendered on the map
function ensureWalkFramesLoaded(spriteKey) {
  if (typeof window === 'undefined' || !WALK_ANIM_CHARS.has(spriteKey) || WALK_LOADING_STARTED.has(spriteKey)) {
    return;
  }
  WALK_LOADING_STARTED.add(spriteKey);
  WALK_DIRS.forEach((dir) => {
    for (let f = 0; f < WALK_FRAME_COUNT; f++) {
      const fi = new Image();
      const baseSrc = `${import.meta.env.BASE_URL}avatars/${spriteKey}_${dir}_${f}.png?v=20261215_2`;
      let retries = 0;
      fi.onerror = () => {
        if (retries < 2) {
          retries += 1;
          setTimeout(() => { fi.src = `${baseSrc}&r=${retries}`; }, 350 * retries);
        }
      };
      fi.src = baseSrc;
      AVATAR_WALK_FRAMES[`${spriteKey}_${dir}_${f}`] = fi;
    }
  });
}

// Helper: get the right walk frame image for a player (fallback to loaded frame 0 in same dir to avoid flicker)
function getWalkFrame(spriteKey, dir, time, isMoving) {
  if (!WALK_ANIM_CHARS.has(spriteKey)) return null;
  ensureWalkFramesLoaded(spriteKey);
  const dirMap = { left: 'left', right: 'right', up: 'up', down: 'down' };
  const d = dirMap[dir] || 'down';
  // 4-frame cycle at ~8fps when moving, hold frame 0 when idle
  const frameIdx = isMoving ? Math.floor(time * 8) % WALK_FRAME_COUNT : 0;
  const img = AVATAR_WALK_FRAMES[`${spriteKey}_${d}_${frameIdx}`];
  if (img && img.complete && img.naturalWidth > 0) return img;
  for (let f = 0; f < WALK_FRAME_COUNT; f++) {
    const fallback = AVATAR_WALK_FRAMES[`${spriteKey}_${d}_${f}`];
    if (fallback && fallback.complete && fallback.naturalWidth > 0) return fallback;
  }
  return null;
}

// 3.0.1 대기실 배경 이미지 프리로더 (고화질 크리스마스 배경 일러스트 + 실패 시 자동 재시도)
let lobbyBgImage = null;
if (typeof window !== 'undefined') {
  lobbyBgImage = new Image();
  const lobbySrc = `${import.meta.env.BASE_URL}lobby_bg.jpg?v=20261215`;
  let lobbyRetries = 0;
  lobbyBgImage.onerror = () => {
    if (lobbyRetries < 3) {
      lobbyRetries += 1;
      setTimeout(() => { lobbyBgImage.src = `${lobbySrc}&r=${lobbyRetries}`; }, 400 * lobbyRetries);
    }
  };
  lobbyBgImage.src = lobbySrc;
}

// 3.1 배경 레이어 (고화질 음악실 배경 사용 + 로딩 중에는 과거 그림 대신 깔끔한 로딩 화면 표시)
function drawMusicRoomBackground(ctx, time, gameState) {
  if (lobbyBgImage && lobbyBgImage.complete && lobbyBgImage.naturalWidth > 0) {
    ctx.drawImage(lobbyBgImage, 0, 0, MAP_WIDTH, MAP_HEIGHT);

    // 일러스트 배경의 우측 아치 간판('인물 퀴즈방 / 누구일까요?')을 '상식·인물 퀴즈방'으로 자연스럽게 덮어쓰기
    ctx.save();
    const signX = 918;
    const signY = 182;
    const signW = 182;
    const signH = 68;
    const signGrad = ctx.createLinearGradient(0, signY, 0, signY + signH);
    signGrad.addColorStop(0, '#80afe1');
    signGrad.addColorStop(0.5, '#83b5e8');
    signGrad.addColorStop(1, '#86bdef');
    ctx.shadowColor = 'rgba(130, 181, 232, 0.85)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = signGrad;
    drawRoundedRect(ctx, signX, signY, signW, signH, 28);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0f2744';
    ctx.font = 'bold 16.5px "Noto Sans KR", sans-serif';
    ctx.fillText('💡 상식·인물 퀴즈방', signX + signW / 2, signY + 25, signW - 14);
    ctx.fillStyle = '#1e3a5f';
    ctx.font = '600 11.5px "Noto Sans KR", sans-serif';
    ctx.fillText('알쏭달쏭 상식·OX 도전!', signX + signW / 2, signY + 47, signW - 16);
    ctx.restore();

    // 포털 개방/대기 상태 배지만 깔끔하게 표시
    const portals = [
      { x: 118, y: 145, w: 180, isOpen: gameState.openRoom === 'music' },
      { x: 919, y: 145, w: 180, isOpen: gameState.openRoom === 'person' }
    ];
    portals.forEach(({ x, y, w, isOpen }) => {
      ctx.save();
      ctx.fillStyle = isOpen ? '#10b981' : 'rgba(30,41,59,0.75)';
      drawRoundedRect(ctx, x + w / 2 - 46, y - 16, 92, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isOpen ? '🔓 입장 가능!' : '🔒 대기중', x + w / 2, y);
      ctx.restore();
    });
    return;
  }

  // Ctrl+Shift+R 등으로 이미지가 새로 다운로드되는 동안 과거 폴백 그림 대신 깔끔한 로딩 배경 표시
  ctx.save();
  const loadGrad = ctx.createLinearGradient(0, 0, 0, MAP_HEIGHT);
  loadGrad.addColorStop(0, '#1c1917');
  loadGrad.addColorStop(1, '#0c0a09');
  ctx.fillStyle = loadGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 26px "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎹 한우리 20기 음악실을 불러오는 중...', MAP_WIDTH / 2, MAP_HEIGHT / 2 - 12);
  ctx.fillStyle = '#a8a29e';
  ctx.font = '15px "Noto Sans KR", sans-serif';
  ctx.fillText('잠시만 기다려 주세요 (고화질 배경 로딩 중)', MAP_WIDTH / 2, MAP_HEIGHT / 2 + 22);
  ctx.restore();
  return;

  // 1) 전체 바닥 (따뜻한 파스텔 원목 마루 - 폴백)
  const floorGrad = ctx.createLinearGradient(0, 220, 0, MAP_HEIGHT);
  floorGrad.addColorStop(0, '#c98e54');
  floorGrad.addColorStop(0.5, '#b87b43');
  floorGrad.addColorStop(1, '#98602e');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 220, MAP_WIDTH, MAP_HEIGHT - 220);

  // 원목 마루 판자 결 & 따뜻한 조명 반사광
  ctx.strokeStyle = 'rgba(92, 50, 20, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 240; y < MAP_HEIGHT; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(MAP_WIDTH, y);
    ctx.stroke();
    for (let x = (y % 68) * 2; x < MAP_WIDTH; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 12, y + 34);
      ctx.stroke();
    }
  }

  // 중앙 바닥 은은한 스포트라이트 앰비언트 조명
  const spotGrad = ctx.createRadialGradient(600, 460, 50, 600, 460, 480);
  spotGrad.addColorStop(0, 'rgba(255, 232, 185, 0.38)');
  spotGrad.addColorStop(1, 'rgba(255, 232, 185, 0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 220, MAP_WIDTH, MAP_HEIGHT - 220);

  // 2) 상단 정면 벽 & 좌우 측면 벽
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 250);
  wallGrad.addColorStop(0, '#d8c3a8');
  wallGrad.addColorStop(1, '#ebd9c0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, 250);

  // 벽면 웨인스코팅 몰딩 & 걸레받이
  ctx.fillStyle = '#c49a6c';
  ctx.fillRect(0, 236, MAP_WIDTH, 16);
  ctx.strokeStyle = '#9e7348';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 236, MAP_WIDTH, 16);

  // 3) 좌측 밤하늘 창문 & 커튼 (원본 좌상단 야경 창문 재현)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(130, 235);
  ctx.lineTo(0, 310);
  ctx.closePath();
  ctx.fillStyle = '#25335a';
  ctx.fill();

  // 밤하늘 별빛 & 빌딩 실루엣
  ctx.fillStyle = '#18223d';
  ctx.fillRect(8, 155, 28, 120);
  ctx.fillRect(42, 135, 35, 130);
  ctx.fillRect(82, 165, 30, 100);
  ctx.fillStyle = '#ffd97d';
  [[22, 45], [65, 35], [40, 88], [90, 70], [28, 118], [75, 110]].forEach(([sx, sy], i) => {
    const twinkle = 1.5 + Math.sin(time * 3 + i) * 1;
    ctx.beginPath();
    ctx.arc(sx, sy, twinkle, 0, Math.PI * 2);
    ctx.fill();
  });
  // 창틀 격자
  ctx.strokeStyle = '#6e4e32';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 118, 230);
  ctx.beginPath();
  ctx.moveTo(62, 4);
  ctx.lineTo(62, 234);
  ctx.moveTo(4, 115);
  ctx.lineTo(122, 115);
  ctx.stroke();
  // 따뜻한 베이지 커튼
  ctx.fillStyle = '#d4b59e';
  ctx.beginPath();
  ctx.moveTo(112, 0);
  ctx.quadraticCurveTo(95, 120, 125, 240);
  ctx.lineTo(142, 240);
  ctx.lineTo(142, 0);
  ctx.fill();
  ctx.restore();

  // 4) 상단 중앙 대형 칠판 (Hanwoori Choir 20기 합창단)
  const boardX = 335;
  const boardY = 18;
  const boardW = 530;
  const boardH = 195;

  // 칠판 나무 프레임
  ctx.fillStyle = '#8c5832';
  drawRoundedRect(ctx, boardX - 8, boardY - 8, boardW + 16, boardH + 16, 8);
  ctx.fill();

  // 칠판 초록색 보드면
  const chalkGrad = ctx.createLinearGradient(boardX, boardY, boardX, boardY + boardH);
  chalkGrad.addColorStop(0, '#1c3b2e');
  chalkGrad.addColorStop(1, '#264d3d');
  ctx.fillStyle = chalkGrad;
  drawRoundedRect(ctx, boardX, boardY, boardW, boardH, 4);
  ctx.fill();

  // 칠판 상단 크리스마스 솔가지 & 알록달록 LED 전구 가랜드
  ctx.fillStyle = '#265838';
  for (let i = 0; i < 22; i++) {
    const lx = boardX + 12 + i * 24;
    const ly = boardY - 2 + Math.sin(i * 1.3) * 5;
    ctx.beginPath();
    ctx.arc(lx, ly, 10, 0, Math.PI * 2);
    ctx.fill();
    // 솔잎 질감 점
    ctx.fillStyle = '#1c452b';
    ctx.fillRect(lx - 4, ly - 2, 8, 3);
    ctx.fillStyle = '#265838';
  }

  // 칠판 중앙 크리스마스 리스 (Wreath)
  const wx = boardX + boardW / 2;
  const wy = boardY - 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(wx, wy, 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#1d5432';
  ctx.lineWidth = 14;
  ctx.stroke();
  // 리스 장식 베리
  ctx.fillStyle = '#e63946';
  [[-16, 0], [16, 0], [0, 16], [-11, 11], [11, 11]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(wx + dx, wy + dy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  // 리스 상단 빨간 리본
  ctx.fillStyle = '#d90429';
  ctx.beginPath();
  ctx.ellipse(wx - 7, wy - 16, 8, 5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(wx + 7, wy - 16, 8, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(wx - 3, wy - 18, 6, 6);
  ctx.restore();

  // 크리스마스 알록달록 반짝이는 LED 전구 빛 (빨강, 초록, 골드, 화이트)
  const bulbColors = ['#ff4d4d', '#2ecc71', '#ffd700', '#ffffff', '#ff7675', '#00cec9'];
  for (let i = 0; i < 11; i++) {
    const bx = boardX + 25 + i * 48;
    const by = boardY + 6 + Math.sin(i) * 4;
    const color = bulbColors[(i + Math.floor(time * 2)) % bulbColors.length];
    const glow = ctx.createRadialGradient(bx, by, 1, bx, by, 16);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 칠판 상단 나무 프레임에 소복이 쌓인 눈꽃 캡 (Snow Cap)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(boardX - 8, boardY - 6);
  for (let sx = boardX - 8; sx <= boardX + boardW + 8; sx += 20) {
    ctx.lineTo(sx + 10, boardY - 6 + (Math.sin(sx * 0.2) > 0 ? 5 : 1));
  }
  ctx.lineTo(boardX + boardW + 8, boardY - 10);
  ctx.lineTo(boardX - 8, boardY - 10);
  ctx.closePath();
  ctx.fill();

  // 칠판 텍스트 ('삼성 한우리 합창단 20기' 단독 정중앙 메인 타이틀)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff9e6';
  ctx.shadowColor = 'rgba(255, 215, 0, 0.85)';
  ctx.shadowBlur = 14;
  ctx.font = 'bold 38px "Noto Serif KR", "Georgia", serif';
  ctx.fillText('삼성 한우리 합창단 20기', boardX + boardW / 2, boardY + 115);
  ctx.shadowBlur = 0;
  ctx.restore();

  // 칠판 좌측 위 선반 & 고양이 (귀여운 산타 모자)
  ctx.fillStyle = '#8c5832';
  ctx.fillRect(215, 78, 100, 10);
  // 포인세티아 화분
  ctx.fillStyle = '#c87d55';
  ctx.fillRect(225, 55, 22, 23);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(236, 48, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(236, 48, 4, 0, Math.PI * 2);
  ctx.fill();
  // 검은 고양이
  ctx.fillStyle = '#232026';
  ctx.beginPath();
  ctx.arc(285, 62, 13, 0, Math.PI * 2); // 몸통
  ctx.arc(285, 45, 9, 0, Math.PI * 2);  // 머리
  ctx.fill();
  // 고양이 산타 모자
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(279, 39);
  ctx.lineTo(291, 39);
  ctx.lineTo(285, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(285, 25, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(278, 38, 14, 3);
  // 고양이 노란 눈
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(281, 43, 3, 3);
  ctx.fillRect(287, 43, 3, 3);

  // 5) 우측 상단 합창단 단체 액자 & 크리스마스 산타 양말 장식
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(915, 16, 155, 98);
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(922, 23, 141, 84);
  // 액자 속 미니 단원들 도트 표현
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = '#ffdfcc';
      ctx.beginPath();
      ctx.arc(938 + c * 15, 45 + r * 18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = r === 1 ? '#f4a7b9' : '#4a5878';
      ctx.fillRect(934 + c * 15, 50 + r * 18, 8, 8);
    }
  }

  // 우측 벽 아기자기한 크리스마스 양말 장식 (튀어나가던 Music People 보드 대체)
  ctx.save();
  [1125, 1150].forEach((sx, i) => {
    ctx.fillStyle = i === 0 ? '#e63946' : '#2a9d8f';
    ctx.beginPath();
    ctx.moveTo(sx, 65);
    ctx.lineTo(sx + 14, 65);
    ctx.lineTo(sx + 14, 92);
    ctx.lineTo(sx + 22, 98);
    ctx.lineTo(sx + 18, 106);
    ctx.lineTo(sx, 98);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx - 2, 63, 18, 6);
  });
  ctx.restore();

  // 6) 중앙 원형 크리스마스 버건디 러그 (그랜드 피아노 아래)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(545, 415, 185, 85, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8b2635'; // 화사한 크리스마스 와인 레드
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffd166'; // 따뜻한 골드 테두리
  ctx.stroke();
  // 러그 내부 금빛 원
  ctx.beginPath();
  ctx.ellipse(545, 415, 155, 70, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 7) 좌측 하단 라운지 원형 러그 (높은음자리표 문양)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(180, 685, 165, 92, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2d5a3f'; // 크리스마스 포레스트 그린
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffd166';
  ctx.stroke();
  ctx.font = '42px serif';
  ctx.fillStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.fillText('𝄞', 75, 710);
  ctx.restore();

  // 8) 하단 중앙 Welcome 매트 (삼성 한우리 합창단 20기)
  const matX = 415;
  const matY = 640;
  const matW = 370;
  const matH = 115;
  ctx.save();
  ctx.fillStyle = '#7a1f2d';
  drawRoundedRect(ctx, matX - 8, matY - 8, matW + 16, matH + 16, 8);
  ctx.fill();
  ctx.fillStyle = '#1e4d34';
  drawRoundedRect(ctx, matX, matY, matW, matH, 4);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.strokeRect(matX + 8, matY + 8, matW - 16, matH - 16);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff9e6';
  ctx.font = 'bold 28px "Georgia", "Noto Serif KR", serif';
  ctx.fillText('🎄 Merry Christmas! 🎄', matX + matW / 2, matY + 52);
  ctx.font = 'bold 20px "Noto Sans KR", sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('삼성 한우리 합창단 20기', matX + matW / 2, matY + 88);
  ctx.font = '26px serif';
  ctx.fillText('❄️', matX + 42, matY + 68);
  ctx.fillText('❄️', matX + matW - 42, matY + 68);
  ctx.restore();

  // 9) 왼쪽 음악 퀴즈방 아치형 포털 (파스텔 핑크)
  drawPortalArch(ctx, {
    x: 118,
    y: 145,
    w: 180,
    h: 205,
    title: '🎵 음악 퀴즈방',
    subtitle: '노래를 듣고 맞혀보세요!',
    isPink: true,
    isOpen: gameState.openRoom === 'music',
    time
  });

  // 10) 오른쪽 상식·인물 퀴즈방 아치형 포털 (파스텔 블루)
  drawPortalArch(ctx, {
    x: 902,
    y: 145,
    w: 180,
    h: 205,
    title: '💡 상식·인물 퀴즈방',
    subtitle: '알쏭달쏭 상식·OX 도전!',
    isPink: false,
    isOpen: gameState.openRoom === 'person',
    time
  });

  // 11) 칠판 앞 첼로 & 보면대 장식
  ctx.save();
  ctx.fillStyle = '#8f4722';
  ctx.beginPath();
  ctx.ellipse(355, 235, 16, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(352, 185, 6, 40);
  // 보면대
  ctx.strokeStyle = '#2d2d2d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(405, 220);
  ctx.lineTo(405, 268);
  ctx.moveTo(392, 268);
  ctx.lineTo(418, 268);
  ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(388, 200, 34, 22);
  ctx.restore();

  // 12) 우측 귀여운 하얀 강아지 (원본 이미지 오른쪽 포메라니안/말티즈 마스코트)
  ctx.save();
  const dogX = 1005;
  const dogY = 515;
  const dogBounce = Math.sin(time * 4) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(dogX, dogY + 18, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(dogX, dogY + 6 + dogBounce, 14, 0, Math.PI * 2);
  ctx.arc(dogX - 4, dogY - 8 + dogBounce, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9cfc7';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // 강아지 눈/코
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(dogX - 8, dogY - 10 + dogBounce, 2, 0, Math.PI * 2);
  ctx.arc(dogX, dogY - 10 + dogBounce, 2, 0, Math.PI * 2);
  ctx.arc(dogX - 4, dogY - 6 + dogBounce, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 13) 대기실 아기자기한 화분 장식들 (공간을 따뜻하고 싱그럽게 연출)
  const drawPottedPlant = (px, py, scale = 1, flowerColor = null) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b85d3b';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(14, 12);
    ctx.lineTo(18, -12);
    ctx.lineTo(-18, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cf6f4c';
    ctx.fillRect(-20, -16, 40, 6);
    ctx.fillStyle = '#4a2e1b';
    ctx.beginPath();
    ctx.ellipse(0, -14, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    const leafColors = ['#2d6a4f', '#40916c', '#52b788', '#74c69d'];
    [
      [-12, -26, 12, 20, -0.4],
      [12, -26, 12, 20, 0.4],
      [0, -32, 14, 22, 0],
      [-18, -18, 10, 16, -0.7],
      [18, -18, 10, 16, 0.7]
    ].forEach(([lx, ly, lw, lh, rot], idx) => {
      ctx.fillStyle = leafColors[idx % leafColors.length];
      ctx.beginPath();
      ctx.ellipse(lx, ly, lw, lh, rot, 0, Math.PI * 2);
      ctx.fill();
    });
    if (flowerColor) {
      ctx.fillStyle = flowerColor;
      ctx.beginPath();
      ctx.arc(0, -32, 6, 0, Math.PI * 2);
      ctx.arc(-8, -26, 5, 0, Math.PI * 2);
      ctx.arc(8, -26, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, -32, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawPottedPlant(88, 355, 1.1);
  drawPottedPlant(280, 360, 0.95, '#ffffff'); // 백합 꽃 화분
  drawPottedPlant(775, 360, 0.95, '#ff85a1'); // 핑크 꽃 화분
  drawPottedPlant(1125, 365, 1.05);

  // 14) 상단 천장 전체 알록달록 반짝이는 LED 크리스마스 전구 스트링 (0 ~ 1200)
  ctx.save();
  const ceilingBulbs = ['#ff4d4d', '#2ecc71', '#ffd700', '#ffffff', '#ff7675', '#00cec9'];
  for (let x = 15; x < MAP_WIDTH - 15; x += 36) {
    const by = 8 + Math.sin(x * 0.05) * 6;
    const color = ceilingBulbs[Math.floor((x / 36 + time * 3) % ceilingBulbs.length)];
    const glow = ctx.createRadialGradient(x, by, 1, x, by, 15);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, by, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// 포털 아치 그리기 헬퍼
function drawPortalArch(ctx, { x, y, w, h, title, subtitle, isPink, isOpen, time }) {
  ctx.save();
  const mainColor = isPink ? '#f7d1d8' : '#cce8fa';
  const borderColor = isPink ? '#e598a8' : '#7ab8e6';
  const glowColor = isPink ? 'rgba(255, 115, 155, 0.65)' : 'rgba(80, 185, 255, 0.65)';
  const innerDark = isPink ? '#6b2d3e' : '#1e4263';

  // 외벽 아치 프레임
  ctx.fillStyle = mainColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 75);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 75);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 내부 통로 공간
  const inX = x + 26;
  const inY = y + 72;
  const inW = w - 52;
  const inH = h - 72;

  const innerGrad = ctx.createLinearGradient(inX, inY, inX, inY + inH);
  innerGrad.addColorStop(0, innerDark);
  innerGrad.addColorStop(1, isPink ? '#ff9ebb' : '#85d1ff');
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.moveTo(inX, inY + inH);
  ctx.lineTo(inX, inY + 35);
  ctx.quadraticCurveTo(inX, inY, inX + inW / 2, inY);
  ctx.quadraticCurveTo(inX + inW, inY, inX + inW, inY + 35);
  ctx.lineTo(inX + inW, inY + inH);
  ctx.closePath();
  ctx.fill();

  // 개방 상태일 때 반짝이는 바닥 화살표 & 광원 효과
  const pulse = 0.65 + Math.sin(time * 4) * 0.25;
  ctx.save();
  ctx.globalAlpha = isOpen ? pulse : 0.35;
  ctx.fillStyle = isPink ? '#ff8da6' : '#75c9ff';
  ctx.beginPath();
  const arrowCx = x + w / 2;
  const arrowCy = y + h + 18;
  ctx.moveTo(arrowCx, arrowCy - 34);
  ctx.lineTo(arrowCx + 34, arrowCy - 6);
  ctx.lineTo(arrowCx + 16, arrowCy - 6);
  ctx.lineTo(arrowCx + 22, arrowCy + 26);
  ctx.lineTo(arrowCx - 22, arrowCy + 26);
  ctx.lineTo(arrowCx - 16, arrowCy - 6);
  ctx.lineTo(arrowCx - 34, arrowCy - 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 상단 간판 텍스트
  ctx.textAlign = 'center';
  ctx.fillStyle = isPink ? '#6e2b3a' : '#1b3f60';
  ctx.font = 'bold 20px "Noto Sans KR", sans-serif';
  ctx.fillText(title, x + w / 2, y + 40, w - 18);
  ctx.font = '12px "Noto Sans KR", sans-serif';
  ctx.fillText(subtitle, x + w / 2, y + 60, w - 18);

  // 개방/잠금 배지 표시
  ctx.fillStyle = isOpen ? '#10b981' : 'rgba(30,41,59,0.75)';
  drawRoundedRect(ctx, x + w / 2 - 46, y - 16, 92, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
  ctx.fillText(isOpen ? '🔓 입장 가능!' : '🔒 대기중', x + w / 2, y);

  if (isOpen) {
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();
}

// 3.2 Y-Sorting 대상 가구 오브젝트 렌더러 (고화질 배경 사용 시 구버전 가구 폴백 미사용)
function getFurnitureDrawables(noticeText) {
  return [];
  return [
    // 1) 중앙 그랜드 피아노 (sortY: 380)
    {
      id: 'furniture_piano',
      sortY: 380,
      draw: (ctx) => {
        ctx.save();
        // 피아노 그림자
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(620, 395, 115, 38, 0, 0, Math.PI * 2);
        ctx.fill();

        // 피아노 다리 3개
        ctx.fillStyle = '#141414';
        ctx.fillRect(535, 355, 12, 48);
        ctx.fillRect(705, 345, 12, 48);
        ctx.fillRect(625, 365, 12, 48);

        // 그랜드 피아노 바디
        ctx.fillStyle = '#18181c';
        ctx.strokeStyle = '#40404a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(518, 320);
        ctx.lineTo(665, 255);
        ctx.quadraticCurveTo(735, 255, 735, 315);
        ctx.lineTo(630, 370);
        ctx.lineTo(518, 355);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 피아노 내부 황금색 프레임 & 현
        ctx.fillStyle = '#c89b52';
        ctx.beginPath();
        ctx.moveTo(548, 315);
        ctx.lineTo(665, 270);
        ctx.lineTo(718, 308);
        ctx.lineTo(620, 350);
        ctx.closePath();
        ctx.fill();

        // 열린 피아노 뚜껑 (Open Lid)
        ctx.fillStyle = 'rgba(20, 20, 26, 0.92)';
        ctx.beginPath();
        ctx.moveTo(535, 305);
        ctx.lineTo(675, 225);
        ctx.lineTo(728, 272);
        ctx.lineTo(605, 325);
        ctx.closePath();
        ctx.fill();
        // 지지대 막대
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(645, 325);
        ctx.lineTo(665, 265);
        ctx.stroke();

        // 피아노 건반
        ctx.fillStyle = '#faf8f5';
        ctx.beginPath();
        ctx.moveTo(512, 336);
        ctx.lineTo(605, 362);
        ctx.lineTo(615, 348);
        ctx.lineTo(524, 324);
        ctx.closePath();
        ctx.fill();

        // 피아노 위 악보
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(558, 286, 36, 26);
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.strokeRect(558, 286, 36, 26);
        ctx.restore();
      }
    },
    // 2) 피아노 의자 (sortY: 425)
    {
      id: 'furniture_bench',
      sortY: 425,
      draw: (ctx) => {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(488, 418, 76, 18);
        ctx.fillStyle = '#222228';
        drawRoundedRect(ctx, 490, 390, 72, 32, 5);
        ctx.fill();
        ctx.strokeStyle = '#454552';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    },
    // 3) 피아노 뒤 우측 크리스마스 트리 & 선물 상자들 (sortY: 270)
    {
      id: 'furniture_xmas_tree',
      sortY: 270,
      draw: (ctx) => {
        ctx.save();
        const tx = 745;
        const ty = 210;

        // 트리 바닥 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(tx + 30, ty + 95, 38, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // 트리 나무 밑동 (화분)
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(tx + 22, ty + 78, 16, 18);
        ctx.fillStyle = '#a0522d';
        ctx.fillRect(tx + 18, ty + 74, 24, 6);

        // 3단 상록수
        // 3단 (하단)
        ctx.fillStyle = '#1e5631';
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty + 76);
        ctx.lineTo(tx + 66, ty + 76);
        ctx.lineTo(tx + 30, ty + 42);
        ctx.closePath();
        ctx.fill();

        // 2단 (중단)
        ctx.fillStyle = '#2d6a4f';
        ctx.beginPath();
        ctx.moveTo(tx + 2, ty + 50);
        ctx.lineTo(tx + 58, ty + 50);
        ctx.lineTo(tx + 30, ty + 22);
        ctx.closePath();
        ctx.fill();

        // 1단 (상단)
        ctx.fillStyle = '#40916c';
        ctx.beginPath();
        ctx.moveTo(tx + 8, ty + 28);
        ctx.lineTo(tx + 52, ty + 28);
        ctx.lineTo(tx + 30, ty + 2);
        ctx.closePath();
        ctx.fill();

        // 트리 오너먼트 방울
        const ornaments = [
          { dx: 14, dy: 66, c: '#e63946' },
          { dx: 34, dy: 70, c: '#ffd700' },
          { dx: 48, dy: 64, c: '#48cae4' },
          { dx: 20, dy: 42, c: '#f72585' },
          { dx: 42, dy: 44, c: '#ffd700' },
          { dx: 30, dy: 24, c: '#e63946' },
        ];
        ornaments.forEach((o) => {
          ctx.fillStyle = o.c;
          ctx.beginPath();
          ctx.arc(tx + o.dx, ty + o.dy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // 꼭대기 황금 별
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = '18px serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', tx + 30, ty + 2);
        ctx.shadowBlur = 0;

        // 트리 밑 선물 상자들
        // 빨간 선물 상자
        ctx.fillStyle = '#d90429';
        ctx.fillRect(tx - 4, ty + 80, 16, 14);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(tx + 3, ty + 80, 3, 14);
        ctx.fillRect(tx - 4, ty + 85, 16, 3);

        // 노란 선물 상자
        ctx.fillStyle = '#ffb703';
        ctx.fillRect(tx + 48, ty + 82, 14, 12);
        ctx.fillStyle = '#e63946';
        ctx.fillRect(tx + 53, ty + 82, 3, 12);
        ctx.fillRect(tx + 48, ty + 86, 14, 3);

        ctx.restore();
      }
    },
    // 4) 좌측 악보 책장 & 입간판 (sortY: 540)
    {
      id: 'furniture_left_shelf',
      sortY: 540,
      draw: (ctx) => {
        ctx.save();
        // 책장 본체
        ctx.fillStyle = '#8b5732';
        ctx.fillRect(0, 325, 92, 185);
        ctx.fillStyle = '#5e381d';
        ctx.fillRect(8, 340, 76, 48);
        ctx.fillRect(8, 398, 76, 48);
        ctx.fillRect(8, 456, 76, 42);
        // 책 꽃이
        const bookColors = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#d68c72'];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = bookColors[i % bookColors.length];
          ctx.fillRect(12 + i * 11, 350, 9, 36);
          ctx.fillRect(14 + i * 11, 408, 9, 36);
        }
        // GOOD MUSIC GOOD PEOPLE 입간판
        ctx.fillStyle = '#f3e5d3';
        drawRoundedRect(ctx, 25, 495, 76, 108, 6);
        ctx.fill();
        ctx.strokeStyle = '#b58d67';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6e4f35';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('GOOD', 63, 522);
        ctx.fillText('MUSIC', 63, 540);
        ctx.fillText('GOOD', 63, 558);
        ctx.fillText('PEOPLE', 63, 576);
        ctx.fillText('♡', 63, 594);
        ctx.restore();
      }
    },
    // 5) 우측 수납장 & 미니 테이블 (sortY: 575)
    {
      id: 'furniture_right_shelf',
      sortY: 575,
      draw: (ctx) => {
        ctx.save();
        // 우측 수납장
        ctx.fillStyle = '#8b5732';
        ctx.fillRect(1105, 320, 95, 190);
        ctx.fillStyle = '#5e381d';
        ctx.fillRect(1114, 336, 76, 72);
        ctx.fillRect(1114, 418, 76, 76);

        // 우측 원형 미니 테이블 & 모니터
        ctx.fillStyle = '#a86e3e';
        ctx.beginPath();
        ctx.ellipse(1115, 535, 52, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2b2d38';
        ctx.fillRect(1095, 488, 42, 32);
        ctx.restore();
      }
    },
    // 6) 좌하단 원형 티테이블 라운지 (sortY: 720)
    {
      id: 'furniture_lounge',
      sortY: 720,
      draw: (ctx) => {
        ctx.save();
        // 원형 나무 난간
        ctx.strokeStyle = '#7d4d27';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(178, 680, 145, Math.PI * 0.65, Math.PI * 1.85);
        ctx.stroke();

        // 원형 티테이블
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(178, 668, 78, 44, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#b57844';
        ctx.strokeStyle = '#7d4d27';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(178, 650, 76, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 테이블 위 펼쳐진 악보 책 & 메트로놈 & 찻잔
        ctx.fillStyle = '#fcf8f0';
        ctx.fillRect(150, 636, 38, 24);
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        ctx.strokeRect(150, 636, 38, 24);
        // 메트로놈
        ctx.fillStyle = '#6e3b1e';
        ctx.beginPath();
        ctx.moveTo(140, 615);
        ctx.lineTo(152, 642);
        ctx.lineTo(128, 642);
        ctx.closePath();
        ctx.fill();
        // 핑크 & 화이트 스툴 쿠션 의자
        ctx.fillStyle = '#d98a8a';
        ctx.beginPath();
        ctx.ellipse(135, 725, 26, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f0e6d8';
        ctx.beginPath();
        ctx.ellipse(215, 725, 26, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    // 7) 우하단 공지사항 데스크 & 보드 (sortY: 750)
    {
      id: 'furniture_notice_desk',
      sortY: 750,
      draw: (ctx) => {
        ctx.save();
        // 하단 우측 나무 데스크
        ctx.fillStyle = '#8f5932';
        ctx.beginPath();
        ctx.moveTo(860, 710);
        ctx.lineTo(1180, 650);
        ctx.lineTo(1200, 795);
        ctx.lineTo(860, 795);
        ctx.closePath();
        ctx.fill();

        // 공지사항 보드 프레임
        const bx = 1045;
        const by = 560;
        ctx.fillStyle = '#754624';
        drawRoundedRect(ctx, bx, by, 140, 168, 8);
        ctx.fill();
        ctx.fillStyle = '#f5e8d7';
        drawRoundedRect(ctx, bx + 8, by + 22, 124, 136, 4);
        ctx.fill();

        // 상단 '공지사항' 타이틀
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f7e6d0';
        ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
        ctx.fillText('📌 오늘의 안건', bx + 70, by + 16);

        // 보드 속 손글씨 문구 ("배신자 이민우 20기 재가입 투표")
        ctx.fillStyle = '#2b1810';
        ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
        const defaultLines = ['오늘의 안건', '"배신자 이민우', '20기 재가입 투표"'];
        const lines = noticeText ? noticeText.split('\n') : defaultLines;
        lines.slice(0, 4).forEach((line, idx) => {
          ctx.fillText(line, bx + 70, by + 56 + idx * 24);
        });
        ctx.fillStyle = '#d90429';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('🎄 Hanwoori 20기 🎄', bx + 70, by + 144);
        ctx.restore();
      }
    }
  ];
}

// 3.2.1 크리스마스 눈 내리는 효과 (화이트 크리스마스 풍성한 눈송이 FX)
function drawChristmasSnow(ctx, time) {
  ctx.save();
  for (let i = 0; i < 68; i++) {
    const speed = 25 + (i % 7) * 12;
    const x = ((i * 29 + Math.sin(time * 0.9 + i * 1.6) * 32) % MAP_WIDTH + MAP_WIDTH) % MAP_WIDTH;
    const y = (i * 21 + time * speed) % MAP_HEIGHT;
    const isBig = i % 5 === 0;
    const r = isBig ? 2.8 : 1.4 + (i % 3) * 0.6;
    ctx.fillStyle = isBig ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // 큰 눈송이는 부드러운 반짝임 블러
    if (isBig) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(x, y, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// 3.3 퀴즈방 (음악 퀴즈방 / 인물 퀴즈방) 전용 배경 및 함정 바닥(Trapdoor) 렌더러
function drawQuizRoomBackground(ctx, time, gameState, currentQuiz, viewRoom) {
  const isMusic = viewRoom === 'music';
  // 배경 벽면
  const bgGrad = ctx.createLinearGradient(0, 0, 0, MAP_HEIGHT);
  bgGrad.addColorStop(0, isMusic ? '#3b1d2e' : '#1b2d48');
  bgGrad.addColorStop(1, '#12131a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

  // 상단 스테이지 전광판 영역
  ctx.fillStyle = '#1e2230';
  drawRoundedRect(ctx, 80, 18, 1040, 195, 16);
  ctx.fill();
  ctx.strokeStyle = isMusic ? '#ff7eb3' : '#6ec6ff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // 전광판 헤더
  ctx.textAlign = 'center';
  ctx.fillStyle = isMusic ? '#ff9ebb' : '#85d1ff';
  ctx.font = 'bold 20px "Noto Sans KR", sans-serif';
  ctx.fillText(
    isMusic ? '🎵 한우리 20기 음악 퀴즈방 (A / B 서바이벌)' : '💡 한우리 20기 상식·인물 퀴즈방 (A / B 서바이벌)',
    MAP_WIDTH / 2,
    52
  );

  // 상식·인물 퀴즈방에서는 문제 출제('question') 전('waiting')까지 문제/보기 내용을 미리 노출하지 않음
  const hideQuizContent = !isMusic && gameState.quizPhase === 'waiting';
  const badgeA = hideQuizContent ? '문제 공개 대기중...' : currentQuiz?.optionA;
  const badgeB = hideQuizContent ? '문제 공개 대기중...' : currentQuiz?.optionB;
  const floorA = hideQuizContent || !currentQuiz ? 'A 구역' : currentQuiz.optionA;
  const floorB = hideQuizContent || !currentQuiz ? 'B 구역' : currentQuiz.optionB;

  // 현재 문제 텍스트 표시
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px "Noto Sans KR", sans-serif';
  const qTitle = hideQuizContent
    ? '사회자가 문제를 출제할 준비 중입니다! 잠시만 기다려 주세요!'
    : (currentQuiz ? currentQuiz.title : '사회자가 곧 다음 퀴즈 문제를 출제합니다!');
  ctx.fillText(qTitle, MAP_WIDTH / 2, 95, 980);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px "Noto Sans KR", sans-serif';
  const qDesc = hideQuizContent
    ? '사회자가 [문제 시작]을 누르면 문제와 A / B 보기가 공개됩니다!'
    : (currentQuiz ? currentQuiz.desc : 'A 구역(왼쪽) 또는 B 구역(오른쪽)으로 캐릭터를 이동하여 정답을 선택하세요.');
  ctx.fillText(qDesc, MAP_WIDTH / 2, 130, 980);

  // 보기 A vs 보기 B 안내 카드
  if (currentQuiz) {
    // A 보기 배지
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    drawRoundedRect(ctx, 130, 148, 430, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe4e6';
    ctx.font = 'bold 18px "Noto Sans KR", sans-serif';
    ctx.fillText(`🅰️ ${badgeA}`, 345, 178, 400);

    // B 보기 배지
    ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
    drawRoundedRect(ctx, 640, 148, 430, 48, 10);
    ctx.fill();
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#dbeafe';
    ctx.font = 'bold 18px "Noto Sans KR", sans-serif';
    ctx.fillText(`🅱️ ${badgeB}`, 855, 178, 400);
  }

  // ==========================================
  // 좌측 A 구역 바닥 & 우측 B 구역 바닥 (오답 시 바닥이 열리는 Trapdoor 연출!)
  // ==========================================
  const isRevealed = gameState.quizPhase === 'revealed' || gameState.quizPhase === 'eliminating';
  const correctAns = gameState.revealedAnswer || currentQuiz?.answer || 'A';
  const trapProgress = gameState.trapdoorOpen ? Math.min(1, gameState.trapdoorProgress || 1) : 0;

  // 1) 심연(Abyss) 어두운 구덩이 먼저 그리기
  ctx.fillStyle = '#07070c';
  ctx.fillRect(60, 235, 1080, 520);
  // 구덩이 내부 격자 깊이감
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = 80; gx < 1140; gx += 45) {
    ctx.beginPath();
    ctx.moveTo(gx, 235);
    ctx.lineTo(gx, 755);
    ctx.stroke();
  }

  // 2) A 구역 바닥 플랫폼 (x: 60 ~ 580, y: 235 ~ 755)
  const aIsWrong = isRevealed && correctAns !== 'A';
  const aOpenRatio = aIsWrong ? trapProgress : 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(60, 235, 520, 520);
  ctx.clip();

  // 문이 양옆으로 갈라지며 열리는 효과
  const halfW = 260 * (1 - aOpenRatio * 0.92);
  ctx.fillStyle = isRevealed && correctAns === 'A' ? '#be123c' : '#881337';
  ctx.fillRect(60, 235, halfW, 520);
  ctx.fillRect(580 - halfW, 235, halfW, 520);

  // A 구역 네온 테두리 & 대형 A 마크
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 6;
  ctx.strokeRect(64, 239, 512, 512);
  if (aOpenRatio < 0.4) {
    ctx.fillStyle = 'rgba(255, 228, 230, 0.22)';
    ctx.font = 'bold 180px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A', 320, 540);
    ctx.font = 'bold 24px "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#fecdd3';
    ctx.fillText(floorA, 320, 610);
  }
  ctx.restore();

  // 3) B 구역 바닥 플랫폼 (x: 620 ~ 1140, y: 235 ~ 755)
  const bIsWrong = isRevealed && correctAns !== 'B';
  const bOpenRatio = bIsWrong ? trapProgress : 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(620, 235, 520, 520);
  ctx.clip();

  const bHalfW = 260 * (1 - bOpenRatio * 0.92);
  ctx.fillStyle = isRevealed && correctAns === 'B' ? '#1d4ed8' : '#1e3a8a';
  ctx.fillRect(620, 235, bHalfW, 520);
  ctx.fillRect(1140 - bHalfW, 235, bHalfW, 520);

  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 6;
  ctx.strokeRect(624, 239, 512, 512);
  if (bOpenRatio < 0.4) {
    ctx.fillStyle = 'rgba(219, 234, 254, 0.22)';
    ctx.font = 'bold 180px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('B', 880, 540);
    ctx.font = 'bold 24px "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#bfdbfe';
    ctx.fillText(floorB, 880, 610);
  }
  ctx.restore();

  // 4) 중앙 중립 경계선 (미선택 시 탈락 구역)
  if (!isRevealed) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(580, 235, 40, 520);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('중립', 600, 480);
    ctx.fillText('탈락', 600, 500);
  }
}

// 3.4-a 탈락자(관전자) 귀신 캐릭터 렌더러
function drawGhostAvatar(ctx, player, isMe, time) {
  const { x, y, dir = 'down', isMoving = false } = player;
  const floatY = Math.sin(time * 4.2 + (player.seed || 0)) * 6 - 14;
  const sway = isMoving ? Math.sin(time * 10) * 0.08 : Math.sin(time * 2.5 + (player.seed || 0)) * 0.03;

  ctx.save();
  ctx.translate(x, y);

  // 바닥 유령 그림자
  ctx.fillStyle = isMe ? 'rgba(250, 204, 21, 0.35)' : 'rgba(148, 163, 184, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 3, isMe ? 26 : 20, isMe ? 10 : 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (isMe) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 귀신 본체 (반투명 + 은은한 푸른빛 아우라)
  ctx.translate(0, floatY);
  ctx.rotate(sway);
  ctx.globalAlpha = 0.85;
  ctx.shadowColor = 'rgba(125, 211, 252, 0.75)';
  ctx.shadowBlur = 14;

  const bodyGrad = ctx.createLinearGradient(0, -68, 0, 6);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.65, '#e0f2fe');
  bodyGrad.addColorStop(1, 'rgba(186, 230, 253, 0.72)');

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.9)';
  ctx.lineWidth = 2.2;

  // 둥근 머리 + 물결 치맛자락
  ctx.beginPath();
  ctx.arc(0, -40, 24, Math.PI, 0, false);
  ctx.lineTo(25, -4);
  const waveShift = Math.sin(time * 7 + (player.seed || 0)) * 3;
  ctx.quadraticCurveTo(18, 4 + waveShift, 12, -3);
  ctx.quadraticCurveTo(6, -9 - waveShift, 0, -2);
  ctx.quadraticCurveTo(-6, 4 + waveShift, -12, -3);
  ctx.quadraticCurveTo(-18, -9 - waveShift, -25, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;

  // 작은 유령 양팔
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.ellipse(-25, -24 + Math.sin(time * 6) * 2, 6, 4.5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(25, -24 - Math.sin(time * 6) * 2, 6, 4.5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 시선 방향에 맞춘 귀여운 유령 표정
  if (dir !== 'up') {
    const eyeShiftX = dir === 'left' ? -6 : dir === 'right' ? 6 : 0;
    // 볼터치
    ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-11 + eyeShiftX, -32, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11 + eyeShiftX, -32, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 눈
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-7 + eyeShiftX, -38, 3.2, 4.2, 0, 0, Math.PI * 2);
    ctx.ellipse(7 + eyeShiftX, -38, 3.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8 + eyeShiftX, -39.5, 1.2, 0, Math.PI * 2);
    ctx.arc(6 + eyeShiftX, -39.5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // 오~ 입
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(eyeShiftX, -29, 3, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 귀신 머리 위 닉네임 배지 & 이모티콘
  if (player.nickname) {
    ctx.save();
    const tagY = y + floatY - 82;
    if (player.emote) {
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(player.emote, x, tagY - 22 + Math.sin(time * 8) * 3);
    }
    ctx.font = 'bold 15px "Noto Sans KR", sans-serif';
    const displayNick = `👻 ${player.nickname}`;
    const textWidth = ctx.measureText(displayNick).width;
    const pillW = Math.max(64, textWidth + 22);
    const pillH = 26;

    ctx.fillStyle = isMe ? 'rgba(30, 58, 138, 0.9)' : 'rgba(15, 23, 42, 0.8)';
    drawRoundedRect(ctx, x - pillW / 2, tagY - pillH / 2, pillW, pillH, 13);
    ctx.fill();
    ctx.strokeStyle = isMe ? '#fde047' : 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = isMe ? 2 : 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isMe ? '#fef08a' : '#e2e8f0';
    ctx.fillText(displayNick, x, tagY + 0.5);
    ctx.restore();
  }
}

// 3.4 귀여운 2D SD 아바타 독립 렌더러 (이동/대기/환호/추락 애니메이션 + 동적 닉네임)
function drawChibiAvatar(ctx, player, isMe, time) {
  const preset = AVATAR_PRESETS.find((p) => p.id === player.avatarId) || AVATAR_PRESETS[0];
  const { x, y, dir = 'down', isMoving = false, status = 'alive', fallProgress = 0, emote = null } = player;

  // 추락 후 관전자(탈락자)는 움직일 수 있는 귀여운 귀신 캐릭터로 렌더링
  if (status === 'spectator') {
    drawGhostAvatar(ctx, player, isMe, time);
    return;
  }

  ctx.save();

  // 탈락 추락 중일 때 회전 및 축소 연출
  if (status === 'falling') {
    const scale = Math.max(0.05, 1 - fallProgress * 0.95);
    ctx.translate(x, y + fallProgress * 170);
    ctx.rotate(fallProgress * Math.PI * 5);
    ctx.scale(scale, scale);
  } else {
    ctx.translate(x, y);
  }

  // 걷기/대기/환호 애니메이션 오프셋 계산
  const walkCycle = isMoving ? Math.sin(time * 14) : 0;
  const idleCycle = Math.sin(time * 3.2 + (player.seed || 0)) * 1.8;
  const cheerJump = status === 'cheering' || emote === '🙌' ? Math.abs(Math.sin(time * 10)) * -14 : 0;
  const bodyY = (isMoving ? Math.abs(walkCycle) * -5 : idleCycle) + cheerJump;

  // 1) 바닥 그림자 (1.5배 커진 캐릭터 비율에 맞춤)
  if (status !== 'falling') {
    ctx.fillStyle = isMe ? 'rgba(250, 204, 21, 0.45)' : 'rgba(30, 15, 5, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 3, isMe ? 31 : 24, isMe ? 12 : 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isMe) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  // 2) 아바타 렌더링: 4방향 워킹 프레임 우선 → 단일 스프라이트 → 캔버스 폴백 (모바일 가독성을 위해 1.5배 확대)
  const spriteKey = preset.sprite || AVATAR_ID_MAP[player.avatarId] || player.avatarId;
  const isAnimalMascot = ['puppy', 'quokka', 'redpanda'].includes(spriteKey);

  // 2a) 4방향 워킹 애니메이션 프레임 시도
  const walkFrame = getWalkFrame(spriteKey, dir, time, isMoving);
  if (walkFrame) {
    ctx.save();
    const targetH = isAnimalMascot ? 84 : 108;
    const targetW = walkFrame.naturalWidth * (targetH / walkFrame.naturalHeight);
    ctx.drawImage(walkFrame, -targetW / 2, -targetH + bodyY, targetW, targetH);
    ctx.restore();
  } else {
    // 2b) 단일 스프라이트 폴백 (방향별 좌우 반전 처리)
    const spriteImg = AVATAR_SPRITES[spriteKey];
    const isSpriteLoaded = spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0;

    if (isSpriteLoaded) {
      ctx.save();
      // 2.5D 생동감 있는 걷기 기울기 & 바운스 연출 (단일 스프라이트 폴백용)
      if (isMoving) {
        const tilt = Math.sin(time * 14) * 0.08;
        ctx.rotate(tilt);
        const scaleY = 1 + Math.abs(Math.sin(time * 14)) * 0.04;
        const scaleX = 1 / scaleY;
        ctx.scale(scaleX, scaleY);
      }
      const targetH = isAnimalMascot ? 72 : 96;
      const targetW = spriteImg.naturalWidth * (targetH / spriteImg.naturalHeight);
      ctx.drawImage(spriteImg, -targetW / 2, -targetH + bodyY, targetW, targetH);
      ctx.restore();
    } else {
      // 이미지가 아직 다운로드 중일 때 구버전 도형 캐릭터 대신 깔끔한 로딩 실루엣 표시
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, bodyY - 36, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();

  // 9) 머리 위 이모티콘 버블 & 동적 참가자 닉네임 배지 (1.5배 커진 캐릭터 높이 기준)
  if (status !== 'falling' && player.nickname) {
    ctx.save();
    const tagOffset = ['puppy', 'quokka', 'redpanda'].includes(spriteKey) ? 94 : 116;
    const tagY = y + bodyY - tagOffset;

    if (emote) {
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(emote, x, tagY - 22 + Math.sin(time * 8) * 3);
    }

    ctx.font = 'bold 15px "Noto Sans KR", sans-serif';
    const displayNick = status === 'spectator' ? `👻 ${player.nickname}` : player.nickname;
    const textWidth = ctx.measureText(displayNick).width;
    const pillW = Math.max(58, textWidth + 22);
    const pillH = 26;

    ctx.fillStyle = isMe ? 'rgba(20, 83, 45, 0.92)' : 'rgba(28, 25, 23, 0.8)';
    drawRoundedRect(ctx, x - pillW / 2, tagY - pillH / 2, pillW, pillH, 13);
    ctx.fill();

    ctx.strokeStyle = isMe ? '#4ade80' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = isMe ? 2 : 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isMe ? '#fef08a' : '#ffffff';
    ctx.fillText(displayNick, x, tagY + 0.5);
    ctx.restore();
  }
}

// 3.4-b 공통 월드 씬 렌더러 (실시간 60fps 캔버스 + 전체 화면 기념사진 캡처가 동일 로직 공유)
function renderWorldScene(ctx, { viewRoom, gameState, currentQuiz, visiblePlayers, myId, time, showDebug = false }) {
  if (viewRoom === 'lobby') {
    drawMusicRoomBackground(ctx, time, gameState);
    const furnitureList = getFurnitureDrawables(gameState.noticeText);
    const renderables = [
      ...furnitureList.map((f) => ({ type: 'furniture', sortY: f.sortY, draw: f.draw })),
      ...visiblePlayers.map((p) => ({
        type: 'avatar',
        sortY: p.y,
        draw: (c) => drawChibiAvatar(c, p, p.id === myId, time)
      }))
    ];
    renderables.sort((a, b) => a.sortY - b.sortY);
    renderables.forEach((item) => item.draw(ctx));

    if (showDebug) {
      ctx.save();
      LOBBY_OBSTACLES.forEach((obs) => {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`충돌:${obs.name} (sortY:${obs.sortY})`, obs.x + 6, obs.y + 16);
      });
      Object.values(PORTALS).forEach((pt) => {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(pt.x, pt.y, pt.w, pt.h);
        ctx.setLineDash([]);
      });
      ctx.restore();
    }
  } else {
    drawQuizRoomBackground(ctx, time, gameState, currentQuiz, viewRoom);
    const sortedPlayers = [...visiblePlayers].sort((a, b) => a.y - b.y);
    sortedPlayers.forEach((p) => drawChibiAvatar(ctx, p, p.id === myId, time));
  }

  drawChristmasSnow(ctx, time);
}

// 3.5 아바타 선택용 실물 미니 컴포넌트 (일러스트 크롭 실물 스프라이트 렌더링)
function AvatarThumbnail({ avatarId, size = 64 }) {
  const preset = AVATAR_PRESETS.find((p) => p.id === avatarId) || AVATAR_PRESETS[0];
  const spriteKey = preset?.sprite || AVATAR_ID_MAP[avatarId] || avatarId;

  return (
    <div
      className="flex items-center justify-center overflow-hidden"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <img
        src={`${import.meta.env.BASE_URL}avatars/${spriteKey}.png?v=20261126_v2`}
        alt={preset?.name || avatarId}
        className="max-w-full max-h-full object-contain drop-shadow pointer-events-none select-none transition-transform hover:scale-105"
      />
    </div>
  );
}

// 관리자 시뮬레이션용 AI 단원 봇 생성 헬퍼 (기본 꺼짐)
function createInitialBots(spawnRoom = 'lobby') {
  const initialSpots = [
    { presetIdx: 15, x: 545, y: 315 },
    { presetIdx: 0, x: 310, y: 505 },
    { presetIdx: 1, x: 535, y: 655 },
    { presetIdx: 2, x: 405, y: 565 },
    { presetIdx: 3, x: 795, y: 745 },
    { presetIdx: 4, x: 585, y: 560 },
    { presetIdx: 5, x: 880, y: 645 },
    { presetIdx: 6, x: 430, y: 685 },
    { presetIdx: 7, x: 960, y: 525 },
    { presetIdx: 8, x: 175, y: 495 },
    { presetIdx: 9, x: 350, y: 770 },
    { presetIdx: 10, x: 775, y: 575 },
    { presetIdx: 11, x: 995, y: 745 },
    { presetIdx: 12, x: 465, y: 430 },
    { presetIdx: 13, x: 640, y: 495 },
    { presetIdx: 14, x: 840, y: 445 },
    { presetIdx: 16, x: 600, y: 610 },
  ];
  return initialSpots.map((spot, idx) => {
    const p = AVATAR_PRESETS[spot.presetIdx] || AVATAR_PRESETS[0];
    return {
      id: `bot_${p.id}_${idx}`,
      nickname: `AI단원 ${idx + 1}`,
      avatarId: p.id,
      isBot: true,
      room: spawnRoom,
      x: spot.x,
      y: spot.y,
      targetX: null,
      targetY: null,
      dir: 'down',
      isMoving: false,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      score: 0,
      correctCount: 0,
      wins: 0,
      gamesPlayed: 1,
      emote: null,
      seed: idx * 1.7
    };
  });
}

// ==========================================
// 4. MAIN APPLICATION COMPONENT
// ==========================================
export default function App() {
  // 전용 행사장 스크린 URL(?mode=screen 또는 #screen) 접속 여부
  const isDedicatedScreen = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const hash = window.location.hash.replace('#', '');
    const path = window.location.pathname;
    return modeParam === 'screen' || hash === 'screen' || path.endsWith('/screen');
  }, []);

  // 화면 모드: 'player' (참가자 /), 'admin' (사회자 /admin), 'screen' (행사장 스크린 /screen)
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get('mode');
      const hash = window.location.hash.replace('#', '');
      const path = window.location.pathname;
      if (modeParam === 'screen' || hash === 'screen' || path.endsWith('/screen')) return 'screen';
      if (modeParam === 'admin' || hash === 'admin' || path.endsWith('/admin')) return 'admin';
    }
    return 'player';
  });
  const [user, setUser] = useState(null);

  // 참가자 본인 프로필 및 입장 상태
  const [hasJoined, setHasJoined] = useState(false);
  const [userNameInput, setUserNameInput] = useState('');
  const [phoneLast4Input, setPhoneLast4Input] = useState('');
  const [loginAvatarId, setLoginAvatarId] = useState(() => {
    return AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)].id;
  });
  const [myNickname, setMyNickname] = useState('');
  const [myPhoneLast4, setMyPhoneLast4] = useState('');
  const [myAvatarId, setMyAvatarId] = useState('yejin');
  const [myId, setMyId] = useState(() => 'p_' + Math.random().toString(36).slice(2, 9));

  // 디버그 오버레이 & 모달 상태
  const [showCollisionDebug, setShowCollisionDebug] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [photoModal, setPhotoModal] = useState(null);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [winnerOverlayDismissed, setWinnerOverlayDismissed] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);

  // 통합 서버 게임 상태 (Socket.IO / RTDB / BroadcastChannel 동기화)
  const [gameState, setGameState] = useState({
    activeRoom: 'lobby',      // 'lobby' | 'music' | 'person'
    openRoom: 'music',        // 로비에서 현재 열려있는 포털: 'none' | 'music' | 'person'
    quizPhase: 'waiting',     // 'waiting' | 'question' | 'locked' | 'revealed' | 'winner'
    currentQuizId: 'm1',
    revealedAnswer: '',       // 정답 공개 시 확정된 정답 ('A' | 'B' | '')
    quizAnswerOverrides: {},  // 사회자가 전환한 문제별 정답 맵 { [quizId]: 'A' | 'B' }
    customQuizzes: [],        // 사회자가 추가한 문제 목록 (전 기기 동기화)
    timer: 5,
    maxTimer: 5,
    timerPaused: false,       // 타이머 일시정지 여부
    autoMode: false,          // 사회자 자동 진행 여부
    trapdoorOpen: false,
    trapdoorProgress: 0,
    noticeText: '오늘의 안건\n"배신자 이민우\n20기 재가입 투표"',
    scorePerCorrect: 10,
    winnerBonus: 0,
    lastWinnerName: '',
    botsEnabled: false,
    botHostSessionId: '',
  });
  const [questionDuration, setQuestionDuration] = useState(5);

  // 퀴즈 문제 목록 (기본 목록 + 사회자 추가 문제 + 실시간 정답 전환 반영)
  const quizzes = useMemo(() => {
    const custom = Array.isArray(gameState.customQuizzes) ? gameState.customQuizzes : [];
    const overrides = gameState.quizAnswerOverrides || {};
    return [...INITIAL_QUIZZES, ...custom].map((q) =>
      overrides[q.id] ? { ...q, answer: overrides[q.id] } : q
    );
  }, [gameState.customQuizzes, gameState.quizAnswerOverrides]);

  // 참가자 전체 목록 (기본은 빈 배열 - 실제 로그인한 단원들만 실시간으로 등장하여 활동합니다)
  const [players, setPlayers] = useState([]);
  const botsEnabled = Boolean(gameState.botsEnabled);
  const [adminViewRoom, setAdminViewRoom] = useState('lobby'); // 어드민 전용 화면 보기 ('lobby' | 'music' | 'person')
  const [syncScreenWithAdmin, setSyncScreenWithAdmin] = useState(true);
  const [adminUnlocked, setAdminUnlocked] = useState(true);
  const [isAdminSession, setIsAdminSession] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get('mode');
      const hash = window.location.hash.replace('#', '');
      const path = window.location.pathname;
      return modeParam === 'admin' || hash === 'admin' || path.endsWith('/admin');
    }
    return false;
  });
  const [adminPinInput, setAdminPinInput] = useState('');
  const [newQuizForm, setNewQuizForm] = useState({
    room: 'music',
    title: '',
    desc: '',
    optionA: '',
    optionB: '',
    answer: 'A',
    duration: 5
  });

  // 키보드 및 모바일 조이스틱 입력 Ref
  const keysPressedRef = useRef({});
  const joystickVectorRef = useRef({ dx: 0, dy: 0, active: false });
  const canvasRef = useRef(null);
  const cameraRef = useRef({ x: 0, y: 0, zoom: 1 });
  const animTimeRef = useRef(0);
  const broadcastRef = useRef(null);
  const manualFallTokensRef = useRef({});
  const revealTokenRef = useRef(0);
  const revealTimeoutRef = useRef(null);
  const enteringPortalRef = useRef(false);
  const lastLocalRoomChangeRef = useRef({ prevId: null, newId: null, until: 0 });
  const sessionIdRef = useRef('s_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36));
  const ownSessionWrittenRef = useRef(false);
  const sessionKickingRef = useRef(false);
  const resetLocalSessionRef = useRef(null);
  const remotePlayersMapRef = useRef(new Map());
  const lastSentMoveRef = useRef({ key: '', time: 0 });
  const justLoggedInUntilRef = useRef(0);
  const lastUiSyncTimeRef = useRef(0);
  const lastBotSyncTimeRef = useRef(0);
  const [presenceMap, setPresenceMap] = useState({});

  // 현재 선택된 문제 객체
  const currentQuiz = useMemo(
    () => quizzes.find((q) => q.id === gameState.currentQuizId) || quizzes[0],
    [quizzes, gameState.currentQuizId]
  );

  // 내 캐릭터 객체
  const myPlayer = useMemo(
    () => players.find((p) => p.id === myId) || null,
    [players, myId]
  );

  // 현재 화면에 보여줄 방 (참가자는 본인 방, 어드민 프리뷰는 어드민 선택 방, 스크린은 송출 방)
  const currentViewRoom = useMemo(() => {
    if (viewMode === 'player') return isAdminSession ? adminViewRoom : (myPlayer?.room || 'lobby');
    if (viewMode === 'admin') return adminViewRoom;
    return gameState.activeRoom || 'lobby';
  }, [viewMode, isAdminSession, adminViewRoom, myPlayer?.room, gameState.activeRoom]);

  // 최신 players / gameState / 세션 참조 (60fps 루프가 불필요한 React 리렌더를 유발하지 않도록 분리)
  const playersRef = useRef(players);
  const commitPlayers = useCallback((updaterOrNext, syncReact = true) => {
    const prev = playersRef.current;
    const next = typeof updaterOrNext === 'function' ? updaterOrNext(prev) : updaterOrNext;
    playersRef.current = next;
    if (syncReact) {
      setPlayers(next);
    }
    return next;
  }, []);

  const gameStateRef = useRef(gameState);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const myIdRef = useRef(myId);
  myIdRef.current = myId;
  const myNicknameRef = useRef(myNickname);
  myNicknameRef.current = myNickname;
  const hasJoinedRef = useRef(hasJoined);
  hasJoinedRef.current = hasJoined;
  const botsEnabledRef = useRef(botsEnabled);
  botsEnabledRef.current = botsEnabled;
  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;

  // 현재 접속 중인 활성 플레이어 목록 (예진봇/과거 유령 세션 원천 차단 & 닉네임 유일성 보장)
  const activePlayers = useMemo(() => {
    const now = Date.now();
    const map = new Map();
    players.forEach((p) => {
      // 1. 봇 비활성 시 모든 봇 완전 차단
      if (p.isBot && !botsEnabled) return;
      // 2. 닉네임 없는 더미 차단
      if (!p.nickname) return;
      // 3. 내 자신은 로그인 완료 전까지 렌더링 제외 (참가자 모드일 때만)
      if (p.id === myId && !hasJoined && viewMode === 'player') return;
      // 4. 실제 로그인한 단원은 가만히 있어도 절대 사라지지 않도록 시간 기반 자동 제외 제거

      // 5. 동일 닉네임은 무조건 최신 활동 세션 1개만 허용
      const existing = map.get(p.nickname);
      if (!existing || (p.lastActive || 0) > (existing.lastActive || 0)) {
        map.set(p.nickname, p);
      }
    });
    return Array.from(map.values());
  }, [players, botsEnabled, myId, hasJoined, viewMode]);

  // ==========================================
  // 5. FIREBASE & MULTI-TAB REALTIME SYNC
  // ==========================================
  const lastPlayerSyncTimeRef = useRef(0);

  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.warn('Firebase Auth warning:', e);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // 브라우저 탭 간 실시간 동기화 (BroadcastChannel)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const bc = new BroadcastChannel('hanwoori_choir_party_channel');
      bc.onmessage = (ev) => {
        const { type, payload } = ev.data || {};
        if (type === 'SYNC_GAME_STATE') {
          setGameState((prev) => {
            const next = { ...prev, ...payload };
            gameStateRef.current = next;
            return next;
          });
        } else if (type === 'SYNC_PLAYER_MOVE') {
          commitPlayers((prev) => {
            const exists = prev.some((p) => p.id === payload.id);
            if (!exists) return [...prev, payload];
            return prev.map((p) => (p.id === payload.id ? { ...p, ...payload } : p));
          });
        } else if (type === 'SYNC_ALL_PLAYERS') {
          commitPlayers(payload);
        } else if (type === 'CLAIM_PLAYER_SESSION') {
          if (
            hasJoinedRef.current &&
            myIdRef.current &&
            payload?.playerId === myIdRef.current &&
            payload?.sessionId &&
            payload.sessionId !== sessionIdRef.current
          ) {
            resetLocalSessionRef.current?.(myIdRef.current, '다른 창에서 같은 이름으로 로그인하여 현재 접속이 자동 종료되었습니다.');
          }
        }
      };
      broadcastRef.current = bc;
      return () => bc.close();
    }
  }, []);

  // Firestore/RTDB 게임 상태 브로드캐스트 & 저장 (React 상태 업데이터 외부에서 안전하게 사이드이펙트 실행)
  const broadcastState = useCallback((newState) => {
    const prev = gameStateRef.current;
    const updated = typeof newState === 'function' ? newState(prev) : { ...prev, ...newState };
    gameStateRef.current = updated;
    setGameState(updated);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_GAME_STATE', payload: updated });
    }
    if (db && user) {
      const stripUndefined = (val) => {
        if (Array.isArray(val)) return val.map(stripUndefined);
        if (val && typeof val === 'object') {
          return Object.fromEntries(
            Object.entries(val)
              .filter(([, v]) => v !== undefined)
              .map(([k, v]) => [k, stripUndefined(v)])
          );
        }
        return val;
      };
      const cleanState = stripUndefined(updated);
      update(ref(db, 'hanwoori_party/gameState'), cleanState).catch((err) =>
        console.warn('GameState save error:', err)
      );
    }
  }, [user]);

  // RTDB 게임 상태 실시간 구독
  useEffect(() => {
    if (!db || !user) return;
    const stateRef = ref(db, 'hanwoori_party/gameState');
    const unsub = onValue(
      stateRef,
      (snap) => {
        const data = snap.val();
        if (data) {
          const prevBotsEnabled = Boolean(gameStateRef.current?.botsEnabled);
          setGameState((prev) => {
            const next = { ...prev, ...data };
            gameStateRef.current = next;
            return next;
          });
          if (Boolean(data.botsEnabled) !== prevBotsEnabled) {
            rebuildPlayersFromRemoteMap(true);
          }
        }
      },
      (err) => console.warn('RTDB snapshot warning:', err)
    );
    return () => unsub();
  }, [user]);

  // RTDB 플레이어 실시간 동기화 헬퍼 (115ms 쓰로틀링 + 중복 전송 스킵 + 경량 델타 전송으로 트래픽 ~90% 절감)
  // 주의: 이동/정지/하트비트 동기화 시에는 서버 판정 필드(room, status, score 등)를 덮어쓰지 않아 탈락/유령/방 상태가 보존됨
  const syncPlayerToFirestore = useCallback((playerData, force = false, includeServerFields = false) => {
    if (!db || !user || !playerData) return;
    if (!playerData.isBot && (sessionKickingRef.current || !hasJoinedRef.current || playerData.id !== myIdRef.current)) {
      return;
    }
    const now = performance.now();
    if (!force && now - lastPlayerSyncTimeRef.current < 115) {
      return;
    }
    const rx = Number.isFinite(playerData.x) ? Math.round(playerData.x) : 580;
    const ry = Number.isFinite(playerData.y) ? Math.round(playerData.y) : 650;

    if (!includeServerFields) {
      const moveKey = `${rx},${ry},${playerData.dir || 'down'},${Boolean(playerData.isMoving)},${playerData.selectedChoice ?? ''},${playerData.emote ?? ''}`;
      if (!force && lastSentMoveRef.current.key === moveKey) {
        return; // 좌표·상태가 동일하면 불필요한 DB 쓰기 생략
      }
      lastSentMoveRef.current = { key: moveKey, time: now };
      lastPlayerSyncTimeRef.current = now;
      const deltaPayload = Object.fromEntries(
        Object.entries({
          x: rx,
          y: ry,
          dir: playerData.dir || 'down',
          isMoving: Boolean(playerData.isMoving),
          selectedChoice: playerData.selectedChoice ?? null,
          emote: playerData.emote ?? null,
          nickname: playerData.nickname,
          lastActive: Date.now()
        }).filter(([, v]) => v !== undefined)
      );
      update(ref(db, `hanwoori_party_players/${playerData.id}`), deltaPayload).catch((err) =>
        console.warn('Player sync error:', err)
      );
      return;
    }

    lastPlayerSyncTimeRef.current = now;
    const {
      netX,
      netY,
      rtdbKey,
      ...fullData
    } = playerData;
    const payload = Object.fromEntries(
      Object.entries({
        ...fullData,
        x: rx,
        y: ry,
        lastActive: Date.now()
      }).filter(([, v]) => v !== undefined)
    );
    update(ref(db, `hanwoori_party_players/${playerData.id}`), payload).catch((err) =>
      console.warn('Player sync error:', err)
    );
  }, [user]);

  // remotePlayersMapRef -> live playersRef / React 상태 병합 헬퍼
  const rebuildPlayersFromRemoteMap = useCallback((syncReact = true) => {
    const cMyId = myIdRef.current;
    const cMyNick = myNicknameRef.current;
    const cHasJoined = hasJoinedRef.current;
    const cBotsEnabled = botsEnabledRef.current;

    const remotePlayers = Array.from(remotePlayersMapRef.current.values());
    remotePlayers.sort((a, b) => (b.lastActive || 0) - (a.lastActive || 0));

    commitPlayers((prev) => {
      const map = new Map();
      if (cBotsEnabled) {
        prev.filter((p) => p.isBot).forEach((bot) => map.set(bot.id, bot));
      }

      const pendingRoom = lastLocalRoomChangeRef.current;
      const isPendingLocalRoom = pendingRoom && Date.now() < pendingRoom.until;
      remotePlayers.forEach((rp) => {
        const isMe = rp.id === cMyId || (cMyNick && rp.nickname === cMyNick);
        if (isMe) {
          if (map.has(cMyId)) return;
          const current = prev.find((p) => p.id === cMyId || p.nickname === cMyNick) || rp;
          const isStaleLocalEcho =
            isPendingLocalRoom &&
            rp.roomUpdateId !== pendingRoom.newId &&
            rp.roomUpdateId === pendingRoom.prevId;
          if (rp.roomUpdateId && rp.roomUpdateId === pendingRoom.newId) {
            lastLocalRoomChangeRef.current.until = 0;
          }
          const safeNum = (v, fallback) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
          const curX = safeNum(current.x, 580);
          const curY = safeNum(current.y, 650);
          const rpX = safeNum(rp.x, curX);
          const rpY = safeNum(rp.y, curY);
          const inLoginGrace = Date.now() < justLoggedInUntilRef.current;
          const isStalePreLogin =
            inLoginGrace &&
            rp.roomUpdateId !== current.roomUpdateId &&
            !String(rp.roomUpdateId || '').startsWith('adm_');
          const shouldAdoptRemoteRoom =
            !isStaleLocalEcho &&
            !isStalePreLogin &&
            Boolean(rp.room) &&
            (rp.room !== current.room || (rp.roomUpdateId && rp.roomUpdateId !== current.roomUpdateId));
          const resolvedRoom = shouldAdoptRemoteRoom ? rp.room : (current.room || 'lobby');
          const rawStatus = isStalePreLogin ? current.status : (rp.status || current.status || 'alive');
          const resolvedStatus =
            resolvedRoom === 'lobby' && (rawStatus === 'falling' || rawStatus === 'spectator')
              ? 'alive'
              : rawStatus;
          const resolvedFallProgress =
            resolvedStatus === 'alive'
              ? 0
              : (isStalePreLogin ? (current.fallProgress ?? 0) : (rp.fallProgress !== undefined ? rp.fallProgress : (current.fallProgress ?? 0)));
          map.set(cMyId, {
            ...current,
            id: cMyId,
            rtdbKey: rp.rtdbKey || current.rtdbKey,
            nickname: cMyNick || rp.nickname,
            avatarId: isStalePreLogin ? current.avatarId : (rp.avatarId || current.avatarId),
            room: resolvedRoom,
            roomUpdateId: shouldAdoptRemoteRoom ? (rp.roomUpdateId || current.roomUpdateId) : current.roomUpdateId,
            x: shouldAdoptRemoteRoom ? rpX : curX,
            y: shouldAdoptRemoteRoom ? rpY : curY,
            targetX: shouldAdoptRemoteRoom ? null : (Number.isFinite(current.targetX) ? current.targetX : null),
            targetY: shouldAdoptRemoteRoom ? null : (Number.isFinite(current.targetY) ? current.targetY : null),
            selectedChoice: resolvedRoom === 'lobby' ? null : (shouldAdoptRemoteRoom ? (rp.selectedChoice ?? null) : current.selectedChoice),
            score: rp.score !== undefined ? rp.score : (current.score ?? 0),
            wins: rp.wins !== undefined ? rp.wins : (current.wins ?? 0),
            correctCount: rp.correctCount !== undefined ? rp.correctCount : (current.correctCount ?? 0),
            status: resolvedStatus,
            fallProgress: resolvedFallProgress,
            lastActive: Date.now()
          });
        } else {
          const existingWithSameNick = Array.from(map.values()).find((p) => p.nickname === rp.nickname);
          if (!existingWithSameNick) {
            const prevRemote = prev.find((p) => p.id === rp.id);
            const sameRoomAsPrev =
              prevRemote &&
              (prevRemote.room || 'lobby') === (rp.room || 'lobby') &&
              prevRemote.roomUpdateId === rp.roomUpdateId;
            const safeRpX = typeof rp.x === 'number' && Number.isFinite(rp.x) ? rp.x : 580;
            const safeRpY = typeof rp.y === 'number' && Number.isFinite(rp.y) ? rp.y : 650;
            const rRoom = rp.room || 'lobby';
            const rStatus = rRoom === 'lobby' && (rp.status === 'falling' || rp.status === 'spectator') ? 'alive' : (rp.status || 'alive');
            map.set(rp.id, {
              ...rp,
              room: rRoom,
              status: rStatus,
              fallProgress: rStatus === 'alive' ? 0 : (rp.fallProgress ?? 0),
              targetX: Number.isFinite(rp.targetX) ? rp.targetX : null,
              targetY: Number.isFinite(rp.targetY) ? rp.targetY : null,
              x: sameRoomAsPrev && Number.isFinite(prevRemote.x) ? prevRemote.x : safeRpX,
              y: sameRoomAsPrev && Number.isFinite(prevRemote.y) ? prevRemote.y : safeRpY,
              netX: safeRpX,
              netY: safeRpY
            });
          }
        }
      });

      if (cHasJoined && cMyId && !map.has(cMyId)) {
        const localMe = prev.find((p) => p.id === cMyId);
        if (localMe) {
          map.set(cMyId, localMe);
        }
      }
      return Array.from(map.values());
    }, syncReact);
  }, [commitPlayers]);

  // RTDB 변경분 단위 실시간 구독 (onChildAdded/Changed/Removed — 전체 재다운로드 방지 & React 리렌더 최소화)
  useEffect(() => {
    if (!db || !user) return;
    const playersRtdbRef = ref(db, 'hanwoori_party_players');
    remotePlayersMapRef.current.clear();

    const handleChildUpsert = (snap, isChange = false) => {
      const docId = snap.key;
      const data = snap.val();
      if (!data || !data.nickname) {
        remotePlayersMapRef.current.delete(docId);
        rebuildPlayersFromRemoteMap(true);
        return;
      }
      if (data.isBot && !botsEnabledRef.current) {
        // 다른 창에서 아직 gameState 동기화 전일 수 있으므로 RTDB 문서는 삭제하지 않고 메모리맵에만 보관
        remotePlayersMapRef.current.set(docId, { ...data, id: data.id || docId, rtdbKey: docId });
        return;
      }
      const rp = { ...data, id: data.id || docId, rtdbKey: docId };
      remotePlayersMapRef.current.set(docId, rp);

      // 본인/타인 모두 단순 이동(좌표·방향) 변경만 있는 경우: React 전체 리렌더 없이 60fps 루프만 갱신
      if (isChange) {
        const cMyId = myIdRef.current;
        const cMyNick = myNicknameRef.current;
        const isMe = rp.id === cMyId || (cMyNick && rp.nickname === cMyNick);
        const prevEntry = playersRef.current.find((p) => (isMe ? p.id === cMyId : p.id === rp.id));
        const serverFieldsUnchanged =
          prevEntry &&
          (prevEntry.room || 'lobby') === (rp.room || 'lobby') &&
          prevEntry.roomUpdateId === rp.roomUpdateId &&
          prevEntry.status === rp.status &&
          (prevEntry.fallProgress ?? 0) === (rp.fallProgress ?? 0) &&
          (prevEntry.score ?? 0) === (rp.score ?? 0) &&
          (prevEntry.wins ?? 0) === (rp.wins ?? 0) &&
          (prevEntry.correctCount ?? 0) === (rp.correctCount ?? 0) &&
          (prevEntry.selectedChoice ?? null) === (rp.selectedChoice ?? null) &&
          (prevEntry.emote ?? null) === (rp.emote ?? null) &&
          prevEntry.nickname === rp.nickname &&
          prevEntry.avatarId === rp.avatarId;
        if (serverFieldsUnchanged) {
          if (!isMe) {
            prevEntry.netX = rp.x;
            prevEntry.netY = rp.y;
            prevEntry.dir = rp.dir || prevEntry.dir;
            prevEntry.isMoving = Boolean(rp.isMoving);
          }
          prevEntry.lastActive = rp.lastActive || Date.now();
          return;
        }
      }
      rebuildPlayersFromRemoteMap(true);
    };

    const unsubAdd = onChildAdded(playersRtdbRef, (s) => handleChildUpsert(s, false));
    const unsubChange = onChildChanged(playersRtdbRef, (s) => handleChildUpsert(s, true));
    const unsubRemove = onChildRemoved(playersRtdbRef, (s) => {
      remotePlayersMapRef.current.delete(s.key);
      rebuildPlayersFromRemoteMap(true);
    });

    return () => {
      unsubAdd();
      unsubChange();
      unsubRemove();
    };
  }, [user, rebuildPlayersFromRemoteMap]);

  // 단일 세션 정리 공통 헬퍼 (중복 로그인 튕김 시에는 새 로그인의 RTDB 캐릭터/세션을 지우지 않도록 분리)
  const resetLocalSessionToLogin = useCallback(({ alertMessage = '', clearRemotePlayer = false, targetId } = {}) => {
    const curId = targetId ?? myIdRef.current;
    const curSessionId = sessionIdRef.current;

    if (db && user && curId) {
      if (curSessionId) {
        remove(ref(db, `hanwoori_party_presence/${curId}/${curSessionId}`)).catch(() => {});
      }
      if (clearRemotePlayer) {
        remove(ref(db, `hanwoori_party_players/${curId}`)).catch(() => {});
        const activeSessionRef = ref(db, `hanwoori_party/activeSessions/${curId}`);
        get(activeSessionRef)
          .then((snap) => {
            if (snap.val()?.sessionId === curSessionId) {
              remove(activeSessionRef).catch(() => {});
            }
          })
          .catch(() => {});
      }
    }

    try {
      localStorage.removeItem('hanwoori_user_profile');
    } catch (e) {}

    hasJoinedRef.current = false;
    myIdRef.current = '';
    myNicknameRef.current = '';
    viewModeRef.current = 'player';
    ownSessionWrittenRef.current = false;
    lastSentMoveRef.current = { key: '', time: 0 };

    setHasJoined(false);
    setIsAdminSession(false);
    setMyId('');
    setMyNickname('');
    setMyPhoneLast4('');
    setUserNameInput('');
    setPhoneLast4Input('');
    setViewMode('player');

    if (clearRemotePlayer && curId) {
      remotePlayersMapRef.current.delete(curId);
      commitPlayers((prev) => prev.filter((p) => p.id !== curId));
    }

    if (alertMessage) {
      alert(alertMessage);
    }
  }, [user, commitPlayers]);

  const kickAsDuplicateSession = useCallback((targetId, msg = '다른 기기(또는 새 창)에서 같은 이름으로 로그인하여 현재 접속이 자동 종료되었습니다.') => {
    if (sessionKickingRef.current) return;
    sessionKickingRef.current = true;
    resetLocalSessionToLogin({
      alertMessage: msg,
      clearRemotePlayer: false,
      targetId
    });
  }, [resetLocalSessionToLogin]);

  useEffect(() => {
    resetLocalSessionRef.current = kickAsDuplicateSession;
  }, [kickAsDuplicateSession]);

  // WebSocket 연결/재연결 감지(.info/connected) + 다중 탭 안전한 sessionId 기반 접속 상태 등록 (캐릭터 노드 삭제 안 함!)
  useEffect(() => {
    if (!db || !user || !hasJoined || !myId) return;
    const activeSessionId = sessionIdRef.current;
    const connectedRef = ref(db, '.info/connected');
    const myPresenceSessionRef = ref(db, `hanwoori_party_presence/${myId}/${activeSessionId}`);

    const unsub = onValue(connectedRef, (snap) => {
      if (snap.val() === true && hasJoinedRef.current && !sessionKickingRef.current && sessionIdRef.current === activeSessionId) {
        onDisconnect(myPresenceSessionRef).remove().catch(() => {});
        set(myPresenceSessionRef, true).catch(() => {});
        const me = playersRef.current.find((p) => p.id === myId);
        if (me) {
          syncPlayerToFirestore(me, true, false);
        }
      }
    });

    const meNow = playersRef.current.find((p) => p.id === myId);
    if (meNow) {
      if (String(meNow.roomUpdateId || '').startsWith('login_')) {
        justLoggedInUntilRef.current = Date.now() + 3000;
      }
      syncPlayerToFirestore(meNow, true, true);
    }

    return () => {
      unsub();
      remove(myPresenceSessionRef).catch(() => {});
    };
  }, [user, hasJoined, myId, syncPlayerToFirestore]);

  // 동일 단원 중복 로그인 감지 -> 새 기기/창에서 로그인하면 기존 로그인 세션은 즉시 로그아웃 처리
  useEffect(() => {
    if (!db || !user || !hasJoined || !myId) return;
    const activeSessionRef = ref(db, `hanwoori_party/activeSessions/${myId}`);
    const unsub = onValue(activeSessionRef, (snap) => {
      const data = snap.val();
      if (!data || !data.sessionId) return;
      if (data.sessionId === sessionIdRef.current) {
        ownSessionWrittenRef.current = true;
        return;
      }
      // 로그인 직후 RTDB 로컬 캐시가 직전 세션을 먼저 내보내는 경우 오작동 방지를 위해 내 세션 쓰기 확인 후에만 튕김 처리
      if (!ownSessionWrittenRef.current) return;
      kickAsDuplicateSession(myId);
    });
    return () => unsub();
  }, [user, hasJoined, myId, kickAsDuplicateSession]);

  // 관리자 강제 로그아웃(퇴장) 실시간 수신 -> 강제 퇴장당하면 즉시 로그인 화면으로 전환
  useEffect(() => {
    if (!db || !user || !hasJoined || !myId) return;
    const kickRef = ref(db, `hanwoori_party/kicks/${myId}`);
    const unsub = onValue(kickRef, (snap) => {
      const kickedAt = snap.val();
      if (!kickedAt) return;
      if (Date.now() < justLoggedInUntilRef.current) return;
      if (sessionKickingRef.current) return;
      sessionKickingRef.current = true;

      remove(kickRef).catch(() => {});
      resetLocalSessionToLogin({
        alertMessage: '사회자에 의해 로그아웃되었습니다. 필요 시 다시 로그인해주세요.',
        clearRemotePlayer: true,
        targetId: myId
      });
    });
    return () => unsub();
  }, [user, hasJoined, myId, resetLocalSessionToLogin]);

  // 관리자 화면에서만 실시간 접속 여부(🟢 접속중 / ⚪ 미접속) 표시를 위해 경량 presence 구독
  useEffect(() => {
    if (!db || !user || viewMode !== 'admin') return;
    const presenceRootRef = ref(db, 'hanwoori_party_presence');
    const unsub = onValue(presenceRootRef, (snap) => {
      const val = snap.val() || {};
      const next = {};
      Object.entries(val).forEach(([pid, sessions]) => {
        if (sessions && typeof sessions === 'object' && Object.keys(sessions).length > 0) {
          next[pid] = true;
        }
      });
      setPresenceMap(next);
    });
    return () => unsub();
  }, [user, viewMode]);

  // 내 활성 상태 주기적 하트비트 전송 (30초마다 + 화면 복귀 시 즉시 lastActive 갱신)
  useEffect(() => {
    if (!hasJoined || !myId || !myNickname) return;
    const sendHeartbeat = () => {
      const me = playersRef.current.find((p) => p.id === myId);
      if (me) {
        syncPlayerToFirestore({ ...me, lastActive: Date.now() }, true);
      }
    };
    const interval = setInterval(sendHeartbeat, 30000);
    const onVisChange = () => {
      if (document.visibilityState === 'visible' && hasJoinedRef.current && !sessionKickingRef.current) {
        const me = playersRef.current.find((p) => p.id === myId);
        if (me && db && user) {
          const activeSessionId = sessionIdRef.current;
          get(ref(db, `hanwoori_party/activeSessions/${myId}`))
            .then((snap) => {
              const curOwner = snap.val()?.sessionId;
              if (curOwner && curOwner !== activeSessionId) {
                kickAsDuplicateSession(myId);
                return;
              }
              if (hasJoinedRef.current && !sessionKickingRef.current && sessionIdRef.current === activeSessionId) {
                const myPresenceSessionRef = ref(db, `hanwoori_party_presence/${myId}/${activeSessionId}`);
                onDisconnect(myPresenceSessionRef).remove().catch(() => {});
                set(myPresenceSessionRef, true).catch(() => {});
                sendHeartbeat();
              }
            })
            .catch(() => {});
          return;
        }
        sendHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [hasJoined, myId, myNickname, user, syncPlayerToFirestore, kickAsDuplicateSession]);

  // ==========================================
  // 6. COLLISION DETECTION & MOVEMENT ENGINE
  // ==========================================
  const isPositionBlocked = useCallback((nx, ny, room) => {
    // 화면 경계 체크
    if (nx < 55 || nx > MAP_WIDTH - 55 || ny < 245 || ny > MAP_HEIGHT - 30) {
      return true;
    }
    if (room === 'lobby') {
      for (const obs of LOBBY_OBSTACLES) {
        if (nx >= obs.x && nx <= obs.x + obs.w && ny >= obs.y && ny <= obs.y + obs.h) {
          return true;
        }
      }
    }
    return false;
  }, []);

  // 로컬 스토리지에서 이전 입력 정보 복원 (전용 스크린 URL 접속 시에는 관리자 세션 복원 차단)
  useEffect(() => {
    if (isDedicatedScreen) return;
    try {
      const saved = localStorage.getItem('hanwoori_user_profile');
      if (saved) {
        const { name, phone, avatarId, isAdmin } = JSON.parse(saved);
        if (isAdmin) {
          setAdminUnlocked(true);
          setIsAdminSession(true);
          setViewMode((prev) => (prev === 'player' ? 'admin' : prev));
          return;
        }
        if (name) {
          setUserNameInput(name);
          setPhoneLast4Input(phone || '');
          if (avatarId) {
            setLoginAvatarId(avatarId);
            setMyAvatarId(avatarId);
          }
        }
      }
    } catch (e) {
      console.warn('Profile restore error:', e);
    }
  }, []);

  // 로그인 화면에서 [이름 - 휴대폰 뒷번호] 입력 후 단원 명단 검증 및 입장
  const handleLoginSubmit = (e) => {
    if (e) e.preventDefault();
    const cleanName = userNameInput.trim().replace(/\s+/g, '');
    const cleanPhone = phoneLast4Input.trim().slice(-4);

    if (!cleanName) {
      alert('본인 이름을 입력해주세요! (예: 최예진 또는 예진)');
      return;
    }

    // 1. 단원 명단 대조 (동명이인/같은 이름 '현주' 등 성 제외 이름 중복 시 휴대폰 뒷번호까지 함께 매칭)
    const nameMatches = OFFICIAL_MEMBERS.filter(
      (m) => m.name === cleanName || m.shortName === cleanName
    );
    const member =
      nameMatches.length <= 1
        ? nameMatches[0]
        : nameMatches.find((m) => m.phone === cleanPhone) || nameMatches[0];

    if (!member) {
      alert(`[${userNameInput}] 님은 한우리 20기 단원 명단에서 찾을 수 없습니다.\n본인 성함을 다시 한번 확인해주세요! (예: 최예진, 송주아 등)`);
      return;
    }

    // 2. 휴대폰 뒷번호 대조 (황동원 단원은 뒷번호 미등록이므로 번호 없이도 통과 허용)
    if (member.phone) {
      if (!cleanPhone || cleanPhone.length < 4) {
        alert('휴대폰 뒷번호 4자리를 입력해주세요!');
        return;
      }
      if (cleanPhone !== member.phone) {
        alert(`[${member.name}] 단원님의 등록된 휴대폰 뒷번호와 일치하지 않습니다.\n뒷번호 4자리를 다시 확인해주세요!`);
        return;
      }
    }

    // 관리자(김석준 - 2918)는 캐릭터로 입장하지 않고 바로 화면 제어(/admin) 모드로 전환
    if (member.isAdmin) {
      const adminPlayerId = `u_${cleanPhone || member.phone}_${member.name}`;
      setAdminUnlocked(true);
      setIsAdminSession(true);
      setHasJoined(false);
      setViewMode('admin');
      commitPlayers((prev) => prev.filter((p) => p.id !== adminPlayerId && p.nickname !== member.name));
      if (db && user) {
        remove(ref(db, `hanwoori_party_players/${adminPlayerId}`)).catch(() => {});
        remove(ref(db, `hanwoori_party_presence/${adminPlayerId}`)).catch(() => {});
      }
      try {
        localStorage.setItem('hanwoori_user_profile', JSON.stringify({
          name: member.name,
          isAdmin: true
        }));
      } catch (err) {}
      soundFX.playSelect();
      alert(`환영합니다, 관리자 ${member.name}님!\n캐릭터 입장 없이 바로 사회자 화면 제어(/admin) 모드로 전환되었습니다.`);
      return;
    }

    const assignedAvatarId = loginAvatarId || member.avatarId || AVATAR_PRESETS[0].id;
    const finalNick = member.name;
    const finalPhone = cleanPhone || member.phone || '0000';
    const playerId = `u_${finalPhone}_${member.name}`;

    const nextSessionId = 's_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
    sessionIdRef.current = nextSessionId;
    sessionKickingRef.current = false;
    ownSessionWrittenRef.current = false;

    justLoggedInUntilRef.current = Date.now() + 3000;
    if (db && user) {
      remove(ref(db, `hanwoori_party/kicks/${playerId}`)).catch(() => {});
      set(ref(db, `hanwoori_party/activeSessions/${playerId}`), {
        sessionId: nextSessionId,
        loggedInAt: Date.now()
      })
        .then(() => {
          if (sessionIdRef.current === nextSessionId) {
            ownSessionWrittenRef.current = true;
          }
        })
        .catch(() => {});
      // 기존에 남아 있던 다른 탭/기기의 presence 키를 새 세션 하나로 정리
      set(ref(db, `hanwoori_party_presence/${playerId}`), {
        [nextSessionId]: true
      }).catch(() => {});
    }
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({
        type: 'CLAIM_PLAYER_SESSION',
        payload: { playerId, sessionId: nextSessionId }
      });
    }
    // Ref를 동기적으로 먼저 갱신해 RTDB 즉시 콜백(onChildAdded/Changed)이 내 캐릭터를 타인으로 오인하지 않도록 보장
    myIdRef.current = playerId;
    myNicknameRef.current = finalNick;
    hasJoinedRef.current = true;
    viewModeRef.current = 'player';
    lastSentMoveRef.current = { key: '', time: 0 };

    setIsAdminSession(false);
    setMyId(playerId);
    setMyNickname(finalNick);
    setMyPhoneLast4(finalPhone);
    setMyAvatarId(assignedAvatarId);
    setHasJoined(true);
    setViewMode('player');
    soundFX.playFanfare();

    try {
      localStorage.setItem('hanwoori_user_profile', JSON.stringify({
        id: playerId,
        name: finalNick,
        phone: finalPhone,
        avatarId: assignedAvatarId,
        isAdmin: member.isAdmin || false
      }));
    } catch (err) {}

    const prev = playersRef.current;
    const filtered = prev.filter((p) => p.id !== playerId && p.nickname !== finalNick);
    const existing = prev.find((p) => p.id === playerId || p.nickname === finalNick);
    for (const [docId, rp] of remotePlayersMapRef.current.entries()) {
      if (docId !== playerId && (rp.id === playerId || rp.nickname === finalNick)) {
        remotePlayersMapRef.current.delete(docId);
        if (db && user && !rp.isBot) {
          remove(ref(db, `hanwoori_party_players/${docId}`)).catch(() => {});
        }
      }
    }
    if (existing && existing.id && existing.id !== playerId && !existing.isBot && db && user) {
      remove(ref(db, `hanwoori_party_players/${existing.rtdbKey || existing.id}`)).catch(() => {});
    }

    const nowTs = Date.now();
    const gs = gameStateRef.current || {};
    const canResumeQuizRoom =
      existing &&
      (existing.room === 'music' || existing.room === 'person') &&
      (gs.activeRoom === existing.room || gs.openRoom === existing.room);
    const targetRoom = canResumeQuizRoom ? existing.room : 'lobby';
    const hasValidCoords =
      existing &&
      typeof existing.x === 'number' &&
      Number.isFinite(existing.x) &&
      typeof existing.y === 'number' &&
      Number.isFinite(existing.y) &&
      existing.x >= 55 &&
      existing.x <= MAP_WIDTH - 55 &&
      existing.y >= 245 &&
      existing.y <= MAP_HEIGHT - 30;
    const spawnX = targetRoom === 'lobby' || !hasValidCoords ? 580 + (Math.random() * 60 - 30) : existing.x;
    const spawnY = targetRoom === 'lobby' || !hasValidCoords ? 650 + (Math.random() * 40 - 20) : existing.y;
    const loginRoomUpdateId = `login_${nowTs}`;
    lastLocalRoomChangeRef.current = {
      prevId: existing?.roomUpdateId || null,
      newId: loginRoomUpdateId,
      until: nowTs + 3000
    };
    const safeStatus =
      targetRoom === 'lobby'
        ? 'alive'
        : existing?.status === 'spectator'
        ? 'spectator'
        : 'alive';

    const { netX: _dropNetX, netY: _dropNetY, rtdbKey: _dropKey, ...cleanExisting } = existing || {};
    const myData = {
      ...cleanExisting,
      id: playerId,
      nickname: finalNick,
      avatarId: assignedAvatarId,
      isBot: false,
      room: targetRoom,
      roomUpdateId: loginRoomUpdateId,
      x: spawnX,
      y: spawnY,
      targetX: null,
      targetY: null,
      dir: 'down',
      isMoving: false,
      status: safeStatus,
      fallProgress: safeStatus === 'spectator' ? 1 : 0,
      selectedChoice: null,
      score: existing?.score ?? 0,
      correctCount: existing?.correctCount ?? 0,
      wins: existing?.wins ?? 0,
      gamesPlayed: existing?.gamesPlayed ?? 1,
      emote: '🎵',
      seed: existing?.seed ?? Math.random() * 10,
      lastActive: nowTs
    };

    remotePlayersMapRef.current.set(playerId, myData);
    commitPlayers([...filtered, myData]);
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_PLAYER_MOVE', payload: myData });
    }
    syncPlayerToFirestore(myData, true, true);

    if (member.isAdmin) {
      alert(`환영합니다, 관리자 ${member.name}님!\n사회자 콘솔(/admin)과 스크린 모드를 이용하실 수 있습니다.`);
    }
  };

  // 로비에서 내 이름만 즉시 수정
  const handleUpdateMyName = (e) => {
    if (e) e.preventDefault();
    const cleanName = myNickname.trim();
    if (!cleanName) return;
    soundFX.playSelect();

    try {
      const saved = localStorage.getItem('hanwoori_user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        localStorage.setItem('hanwoori_user_profile', JSON.stringify({
          ...parsed,
          name: cleanName
        }));
      }
    } catch (err) {}

    const existing = playersRef.current.find((p) => p.id === myId);
    if (existing) {
      const updated = { ...existing, nickname: cleanName };
      commitPlayers((prev) => prev.map((p) => (p.id === myId ? updated : p)));
      syncPlayerToFirestore(updated, true);
    }
    alert('이름이 성공적으로 변경되었습니다!');
  };

  // 다른 사람으로 로그인 / 관리자 로그아웃 (로그아웃 시 RTDB 세션 및 로컬 프로필 정리)
  const handleLogout = () => {
    const confirmMsg =
      viewMode === 'admin'
        ? '관리자 모드에서 로그아웃하고 로그인 화면으로 돌아가시겠습니까?'
        : '다른 사람으로 다시 로그인하시겠습니까?';
    if (window.confirm(confirmMsg)) {
      sessionKickingRef.current = false;
      resetLocalSessionToLogin({ clearRemotePlayer: true });
    }
  };

  // 키보드 WASD / 방향키 이벤트 리스너
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'w', 'arrowdown', 's', 'arrowleft', 'a', 'arrowright', 'd'].includes(k)) {
        keysPressedRef.current[k] = true;
      }
    };
    const handleKeyUp = (e) => {
      const k = e.key.toLowerCase();
      keysPressedRef.current[k] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const isCanvasDraggingRef = useRef(false);
  const lastNativeTouchAtRef = useRef(0);
  const lastPointerHandledAtRef = useRef(0);
  const [landscapeBoxStyle, setLandscapeBoxStyle] = useState({});

  // iOS Safari / 모바일 가로 회전 시 dvh·aspect-ratio 플렉스 계산 버그를 피해 실제 뷰포트 크기에 맞춰 3:2 캔버스 픽셀 크기 고정
  useEffect(() => {
    const updateLandscapeBox = () => {
      if (typeof window === 'undefined') return;
      const vv = window.visualViewport;
      const vw = vv ? vv.width : window.innerWidth;
      const vh = vv ? vv.height : window.innerHeight;
      if (vw > vh && vh > 0 && vh < 560) {
        const availH = Math.max(190, Math.floor(vh - 96));
        const maxW = Math.min(vw - 20, Math.floor(availH * 1.5), 1100);
        const finalW = Math.max(280, maxW);
        const finalH = Math.round(finalW / 1.5);
        setLandscapeBoxStyle({ width: `${finalW}px`, height: `${finalH}px`, minHeight: 0, maxWidth: 'none' });
      } else {
        setLandscapeBoxStyle({});
      }
    };
    let delayedTimer = null;
    const handleOrientationOrResize = () => {
      updateLandscapeBox();
      if (delayedTimer) clearTimeout(delayedTimer);
      delayedTimer = setTimeout(updateLandscapeBox, 260);
    };
    updateLandscapeBox();
    window.addEventListener('resize', handleOrientationOrResize);
    window.addEventListener('orientationchange', handleOrientationOrResize);
    window.visualViewport?.addEventListener('resize', handleOrientationOrResize);
    return () => {
      if (delayedTimer) clearTimeout(delayedTimer);
      window.removeEventListener('resize', handleOrientationOrResize);
      window.removeEventListener('orientationchange', handleOrientationOrResize);
      window.visualViewport?.removeEventListener('resize', handleOrientationOrResize);
    };
  }, []);

  // 화면(캔버스) 직접 터치/클릭/드래그 시 해당 위치로 자동 이동 (귀신 관전자도 자유 이동 가능)
  const movePlayerToClientXY = useCallback((clientX, clientY) => {
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    if (!hasJoinedRef.current || viewModeRef.current !== 'player') return;
    const lMyId = myIdRef.current;
    const me = playersRef.current.find((p) => p.id === lMyId);
    if (!me || (me.status !== 'alive' && me.status !== 'cheering' && me.status !== 'spectator')) return;
    const lRoom = me.room || 'lobby';
    const lGame = gameStateRef.current;
    if (
      me.status !== 'spectator' &&
      lRoom !== 'lobby' &&
      (lGame.quizPhase === 'locked' || lGame.quizPhase === 'revealed')
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const { x: camX, y: camY, zoom } = cameraRef.current;
    const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
    const safeCamX = Number.isFinite(camX) ? camX : 0;
    const safeCamY = Number.isFinite(camY) ? camY : 0;
    const canvasX = ((clientX - rect.left) / rect.width) * canvas.width;
    const canvasY = ((clientY - rect.top) / rect.height) * canvas.height;
    const rawX = safeCamX + canvasX / safeZoom;
    const rawY = safeCamY + canvasY / safeZoom;
    if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return;
    const targetX = Math.max(60, Math.min(MAP_WIDTH - 60, rawX));
    const targetY = Math.max(250, Math.min(MAP_HEIGHT - 35, rawY));

    commitPlayers(
      (prev) => prev.map((p) => (p.id === lMyId ? { ...p, targetX, targetY } : p)),
      false
    );
  }, [commitPlayers]);

  // iPhone Safari / 카카오톡 WebView 가로모드에서 PointerEvent 누락 및 스크롤 가로채기 방지를 위해 non-passive 터치 리스너 직접 바인딩
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isTouchActive = false;

    const extractTouchXY = (ev) => {
      const t = ev.touches?.[0] || ev.changedTouches?.[0];
      return t ? { x: t.clientX, y: t.clientY } : null;
    };

    const onNativeTouchStart = (ev) => {
      if (!hasJoinedRef.current || viewModeRef.current !== 'player') return;
      if (ev.cancelable) ev.preventDefault();
      isTouchActive = true;
      lastNativeTouchAtRef.current = performance.now();
      const pos = extractTouchXY(ev);
      if (pos) movePlayerToClientXY(pos.x, pos.y);
    };

    const onNativeTouchMove = (ev) => {
      if (!isTouchActive || !hasJoinedRef.current || viewModeRef.current !== 'player') return;
      if (ev.cancelable) ev.preventDefault();
      lastNativeTouchAtRef.current = performance.now();
      const pos = extractTouchXY(ev);
      if (pos) movePlayerToClientXY(pos.x, pos.y);
    };

    const onNativeTouchEnd = (ev) => {
      if (!isTouchActive) return;
      isTouchActive = false;
      if (ev.cancelable) ev.preventDefault();
      lastNativeTouchAtRef.current = performance.now();
      const pos = extractTouchXY(ev);
      if (pos) movePlayerToClientXY(pos.x, pos.y);
    };

    canvas.addEventListener('touchstart', onNativeTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onNativeTouchMove, { passive: false });
    canvas.addEventListener('touchend', onNativeTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onNativeTouchEnd, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', onNativeTouchStart);
      canvas.removeEventListener('touchmove', onNativeTouchMove);
      canvas.removeEventListener('touchend', onNativeTouchEnd);
      canvas.removeEventListener('touchcancel', onNativeTouchEnd);
    };
  }, [hasJoined, viewMode, movePlayerToClientXY]);

  const handleCanvasPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && performance.now() - lastNativeTouchAtRef.current < 400) return;
    isCanvasDraggingRef.current = true;
    lastPointerHandledAtRef.current = performance.now();
    // iOS Safari에서는 터치 시 setPointerCapture가 제스처를 잠글 수 있어 마우스에서만 사용
    if (e.pointerType === 'mouse') {
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
    }
    movePlayerToClientXY(e.clientX, e.clientY);
  };

  const handleCanvasPointerMove = (e) => {
    if (!isCanvasDraggingRef.current) return;
    if (e.pointerType === 'touch' && performance.now() - lastNativeTouchAtRef.current < 400) return;
    lastPointerHandledAtRef.current = performance.now();
    movePlayerToClientXY(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = (e) => {
    isCanvasDraggingRef.current = false;
    if (e.pointerType === 'mouse') {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture?.(e.pointerId);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleCanvasClickFallback = (e) => {
    const now = performance.now();
    if (now - lastNativeTouchAtRef.current < 450 || now - lastPointerHandledAtRef.current < 450) {
      return;
    }
    movePlayerToClientXY(e.clientX, e.clientY);
  };

  // 퀴즈방 A / B 버튼 터치 시 해당 구역으로 자동 이동 (방식 B)
  // 수동 조작(조이스틱/키보드) 입력 시 즉시 자동 이동 취소되고 수동 조작으로 전환됨!
  const handleSelectZoneAutoWalk = (zone) => {
    if (!myPlayer || (myPlayer.status !== 'alive' && myPlayer.status !== 'cheering')) return;
    if (gameState.quizPhase === 'locked' || gameState.quizPhase === 'revealed') return;

    soundFX.playSelect();
    const targetX = zone === 'A' ? 280 + (Math.random() * 120 - 60) : 900 + (Math.random() * 120 - 60);
    const targetY = 470 + (Math.random() * 140 - 70);

    const me = playersRef.current.find((p) => p.id === myId);
    if (me) {
      const updated = { ...me, targetX, targetY, selectedChoice: zone };
      commitPlayers((prev) => prev.map((p) => (p.id === myId ? updated : p)));
      syncPlayerToFirestore(updated, true, false);
    }
  };

  // 로비에서 개방된 퀴즈방 출입문으로 자동 이동 및 입장
  const handleWalkToPortal = (portalKey) => {
    const portal = PORTALS[portalKey];
    if (!portal) return;
    soundFX.playSelect();
    commitPlayers((prev) =>
      prev.map((p) =>
        p.id === myId
          ? { ...p, targetX: portal.entryX, targetY: portal.entryY }
          : p
      )
    );
  };

  // 감정표현 이모티콘 발송 (5초 후 자동 사라짐)
  const emoteTimerRef = useRef(null);
  const triggerEmote = (emoji) => {
    soundFX.playSelect();
    if (emoteTimerRef.current) {
      clearTimeout(emoteTimerRef.current);
    }
    const me = playersRef.current.find((p) => p.id === myId);
    if (me) {
      const updated = { ...me, emote: emoji };
      commitPlayers((prev) => prev.map((p) => (p.id === myId ? updated : p)));
      syncPlayerToFirestore(updated, true);
    }
    emoteTimerRef.current = setTimeout(() => {
      const curMe = playersRef.current.find((p) => p.id === myId);
      if (curMe) {
        const cleared = { ...curMe, emote: null };
        commitPlayers((prev) => prev.map((p) => (p.id === myId ? cleared : p)));
        syncPlayerToFirestore(cleared, true);
      }
      emoteTimerRef.current = null;
    }, 5000);
  };

  // ==========================================
  // 7. QUIZ TIMER & SERVER AUTHORITATIVE JUDGE
  // ==========================================
  const syncPlayerFieldsToRtdb = useCallback((playerId, fields) => {
    if (!db || !user || !playerId) return;
    if (viewMode !== 'admin' && playerId !== myId) return;
    const clean = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined)
    );
    update(ref(db, `hanwoori_party_players/${playerId}`), clean).catch((err) =>
      console.warn('Player RTDB field sync error:', err)
    );
  }, [user, viewMode, myId]);

  // 정답 공개 및 오답 구역 바닥 개방 (사전문제는 점수 미반영 & 탈락자 자동 부활)
  const executeRevealAndEliminate = useCallback(() => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    const token = ++revealTokenRef.current;

    const ans = currentQuiz?.answer || 'A';
    const isWarmup = Boolean(currentQuiz?.isWarmup);
    soundFX.playTrapdoorDrop();

    broadcastState((prev) => ({
      ...prev,
      quizPhase: 'revealed',
      revealedAnswer: ans,
      timerPaused: false,
      trapdoorOpen: true,
      trapdoorProgress: 1
    }));

    const targetRoom = currentQuiz?.room || 'music';
    const pointsPerCorrect = (gameState.scorePerCorrect || 10) * (currentQuiz?.scoreMultiplier || 1);
    const snapshotPlayers = playersRef.current;
    const revealedList = snapshotPlayers.map((p) => {
      if ((p.status !== 'alive' && p.status !== 'cheering') || (p.room || 'lobby') !== targetRoom) return p;
      const finalZone = p.x < 580 ? 'A' : p.x > 620 ? 'B' : 'NONE';
      const isCorrect = finalZone === ans;

      if (isCorrect) {
        return {
          ...p,
          status: 'cheering',
          selectedChoice: finalZone,
          score: isWarmup ? (p.score || 0) : (p.score || 0) + pointsPerCorrect,
          correctCount: isWarmup ? (p.correctCount || 0) : (p.correctCount || 0) + 1,
          emote: '🎉'
        };
      }
      return {
        ...p,
        status: 'falling',
        selectedChoice: finalZone,
        fallProgress: 0.02,
        emote: '😱'
      };
    });

    const fallingIds = new Set(revealedList.filter((p) => p.status === 'falling').map((p) => p.id));
    const cheeringIds = new Set(revealedList.filter((p) => p.status === 'cheering').map((p) => p.id));

    commitPlayers(revealedList);
    if (viewMode === 'admin' && broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: revealedList });
    }
    if (db && user && viewMode === 'admin') {
      const revealBatch = {};
      revealedList.forEach((p) => {
        if ((!p.isBot || gameStateRef.current.botsEnabled) && p.id && p.nickname) {
          revealBatch[`${p.id}/status`] = p.status;
          revealBatch[`${p.id}/score`] = p.score ?? 0;
          revealBatch[`${p.id}/correctCount`] = p.correctCount ?? 0;
          revealBatch[`${p.id}/fallProgress`] = p.fallProgress ?? 0;
          revealBatch[`${p.id}/selectedChoice`] = p.selectedChoice ?? null;
        }
      });
      if (Object.keys(revealBatch).length > 0) {
        update(ref(db, 'hanwoori_party_players'), revealBatch).catch((err) =>
          console.warn('Reveal batch RTDB error:', err)
        );
      }
    }

    // 2.6초 후 추락한 오답자들을 귀신(관전자)으로 전환 (사전문제는 전원 부활!)
    revealTimeoutRef.current = setTimeout(() => {
      revealTimeoutRef.current = null;
      if (revealTokenRef.current !== token) return;

      const latest = playersRef.current;
      let nextPlayers = latest.map((p) => {
        if (fallingIds.has(p.id)) {
          if (isWarmup) {
            return {
              ...p,
              status: 'alive',
              fallProgress: 0,
              isMoving: false,
              selectedChoice: null,
              targetX: null,
              targetY: null,
              x: 420 + Math.random() * 360,
              y: 420 + Math.random() * 180,
              emote: '✨'
            };
          }
          return {
            ...p,
            status: 'spectator',
            fallProgress: 1,
            isMoving: false,
            selectedChoice: null,
            targetX: null,
            targetY: null,
            emote: null
          };
        }
        if (cheeringIds.has(p.id) || p.status === 'cheering') {
          return { ...p, status: 'alive', emote: null };
        }
        return p;
      });

      let winnerId = null;
      if (isWarmup) {
        broadcastState((st) => ({
          ...st,
          quizPhase: 'waiting',
          revealedAnswer: '',
          trapdoorOpen: false,
          trapdoorProgress: 0
        }));
      } else {
        const remainingAlive = nextPlayers.filter(
          (p) => (p.room || 'lobby') === targetRoom && p.status === 'alive'
        );
        if (remainingAlive.length === 1) {
          const winner = remainingAlive[0];
          winnerId = winner.id;
          soundFX.playFanfare();
          broadcastState((st) => ({
            ...st,
            quizPhase: 'winner',
            revealedAnswer: '',
            lastWinnerName: winner.nickname,
            trapdoorOpen: false,
            trapdoorProgress: 0
          }));
          nextPlayers = nextPlayers.map((p) =>
            p.id === winner.id
              ? { ...p, wins: (p.wins || 0) + 1, emote: '👑' }
              : p
          );
        } else {
          // 추락 연출 및 유령 전환 완료 후 바닥을 닫고 다음 문제 대기 상태로 복구
          broadcastState((st) => ({
            ...st,
            quizPhase: 'waiting',
            revealedAnswer: '',
            trapdoorOpen: false,
            trapdoorProgress: 0
          }));
        }
      }

      commitPlayers((prev) =>
        prev.map((p) => {
          if (fallingIds.has(p.id)) {
            if (isWarmup) {
              return {
                ...p,
                status: 'alive',
                fallProgress: 0,
                isMoving: false,
                selectedChoice: null,
                targetX: null,
                targetY: null,
                x: 420 + Math.random() * 360,
                y: 420 + Math.random() * 180,
                emote: '✨'
              };
            }
            return {
              ...p,
              status: 'spectator',
              fallProgress: 1,
              isMoving: false,
              selectedChoice: null,
              targetX: null,
              targetY: null,
              emote: null
            };
          }
          if (winnerId && p.id === winnerId) {
            return {
              ...p,
              status: 'alive',
              wins: (p.wins || 0) + 1,
              emote: '👑'
            };
          }
          if (cheeringIds.has(p.id) || p.status === 'cheering') {
            return { ...p, status: 'alive', emote: null };
          }
          return p;
        })
      );
      if (viewMode === 'admin' && broadcastRef.current) {
        broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: nextPlayers });
      }
      if (db && user && viewMode === 'admin') {
        const doneBatch = {};
        nextPlayers.forEach((p) => {
          if ((!p.isBot || gameStateRef.current.botsEnabled) && p.id && p.nickname) {
            doneBatch[`${p.id}/status`] = p.status;
            doneBatch[`${p.id}/score`] = p.score ?? 0;
            doneBatch[`${p.id}/wins`] = p.wins ?? 0;
            doneBatch[`${p.id}/correctCount`] = p.correctCount ?? 0;
            doneBatch[`${p.id}/fallProgress`] = p.fallProgress ?? 0;
            doneBatch[`${p.id}/selectedChoice`] = p.selectedChoice ?? null;
            if (isWarmup) {
              doneBatch[`${p.id}/x`] = Math.round(p.x);
              doneBatch[`${p.id}/y`] = Math.round(p.y);
            }
          }
        });
        if (Object.keys(doneBatch).length > 0) {
          update(ref(db, 'hanwoori_party_players'), doneBatch).catch((err) =>
            console.warn('Reveal complete batch RTDB error:', err)
          );
        }
      }
    }, 2600);
  }, [currentQuiz, broadcastState, gameState.scorePerCorrect, gameState.winnerBonus, user, viewMode]);

  // 1초 타이머 루프 (일시정지 지원 — 사회자 클라이언트만 quizPhase 마감/자동추락을 주관)
  useEffect(() => {
    if (gameState.quizPhase !== 'question' || gameState.timerPaused) return;

    const interval = setInterval(() => {
      if (viewMode === 'admin') {
        const cur = gameStateRef.current;
        if (cur.quizPhase !== 'question' || cur.timerPaused) return;
        if (cur.timer > 1) {
          soundFX.playTick(cur.timer <= 4);
          setGameState((prev) => {
            const next = { ...prev, timer: Math.max(0, prev.timer - 1) };
            gameStateRef.current = next;
            return next;
          });
        } else {
          soundFX.playTick(true);
          broadcastState({ timer: 0, quizPhase: 'locked' });
          if (cur.autoMode) {
            setTimeout(() => executeRevealAndEliminate(), 1800);
          }
        }
      } else {
        setGameState((prev) => {
          if (prev.quizPhase !== 'question' || prev.timerPaused) return prev;
          if (prev.timer > 1) {
            soundFX.playTick(prev.timer <= 4);
            const next = { ...prev, timer: prev.timer - 1 };
            gameStateRef.current = next;
            return next;
          }
          soundFX.playTick(true);
          const next = { ...prev, timer: 0, quizPhase: 'locked' };
          gameStateRef.current = next;
          return next;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState.quizPhase, gameState.timerPaused, viewMode, broadcastState, executeRevealAndEliminate]);

  // 참가자 본인만 선택한 퀴즈방으로 이동 (다른 사람 강제 이동 없음!)
  const handlePlayerEnterRoom = useCallback((roomKey) => {
    if (!myId) return;
    soundFX.playSelect();
    setWinnerOverlayDismissed(false);
    const updatedMe = playersRef.current.find((p) => p.id === myId);
    if (!updatedMe) return;
    const roomUpdateId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    lastLocalRoomChangeRef.current = {
      prevId: updatedMe.roomUpdateId || null,
      newId: roomUpdateId,
      until: Date.now() + 3000
    };
    const nextMe = {
      ...updatedMe,
      room: roomKey,
      roomUpdateId,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      targetX: null,
      targetY: null,
      x: 500 + (Math.random() * 200 - 100),
      y: 440 + (Math.random() * 120 - 60),
      dir: 'down'
    };
    commitPlayers((prev) => prev.map((p) => (p.id === myId ? nextMe : p)));
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_PLAYER_MOVE', payload: nextMe });
    }
    syncPlayerToFirestore(nextMe, true, true);
  }, [myId, syncPlayerToFirestore, commitPlayers]);

  // 참가자 본인만 음악실 로비로 복귀 (다른 사람 강제 이동 없음!)
  const handlePlayerReturnToLobby = useCallback(() => {
    if (!myId) return;
    soundFX.playSelect();
    setWinnerOverlayDismissed(false);
    const updatedMe = playersRef.current.find((p) => p.id === myId);
    if (!updatedMe) return;
    const roomUpdateId = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    lastLocalRoomChangeRef.current = {
      prevId: updatedMe.roomUpdateId || null,
      newId: roomUpdateId,
      until: Date.now() + 3000
    };
    const nextMe = {
      ...updatedMe,
      room: 'lobby',
      roomUpdateId,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      targetX: null,
      targetY: null,
      x: 560 + (Math.random() * 120 - 60),
      y: 620 + (Math.random() * 60 - 30),
      dir: 'down'
    };
    commitPlayers((prev) => prev.map((p) => (p.id === myId ? nextMe : p)));
    if (broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_PLAYER_MOVE', payload: nextMe });
    }
    syncPlayerToFirestore(nextMe, true, true);
  }, [myId, syncPlayerToFirestore, commitPlayers]);

  // ==========================================
  // 8. 60FPS GAME ANIMATION & BOT AI LOOP (단일 안정 루프 - 프레임 재시작 없음)
  // ==========================================
  const loopStateRef = useRef({});
  loopStateRef.current = {
    activePlayers,
    gameState,
    currentQuiz,
    currentViewRoom,
    viewMode,
    hasJoined,
    myId,
    botsEnabled,
    showCollisionDebug,
    isPositionBlocked,
    syncPlayerToFirestore,
    handlePlayerEnterRoom
  };

  useEffect(() => {
    let animationFrameId;
    let lastTimestamp = performance.now();

    const updateAndRender = (now) => {
      const {
        activePlayers: lActivePlayers,
        gameState: lGameState,
        currentQuiz: lCurrentQuiz,
        currentViewRoom: lViewRoom,
        viewMode: lViewMode,
        hasJoined: lHasJoined,
        myId: lMyId,
        botsEnabled: lBotsEnabled,
        showCollisionDebug: lShowDebug,
        isPositionBlocked: lIsBlocked,
        syncPlayerToFirestore: lSyncPlayer,
        handlePlayerEnterRoom: lEnterRoom
      } = loopStateRef.current;

      const rawDt = (now - lastTimestamp) / 1000;
      const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(0.05, rawDt) : 0.016;
      lastTimestamp = now;
      animTimeRef.current += dt;
      const time = animTimeRef.current;

      // 키보드/조이스틱 입력 벡터 계산
      const keys = keysPressedRef.current;
      let manualDx = 0;
      let manualDy = 0;
      if (keys['arrowleft'] || keys['a']) manualDx -= 1;
      if (keys['arrowright'] || keys['d']) manualDx += 1;
      if (keys['arrowup'] || keys['w']) manualDy -= 1;
      if (keys['arrowdown'] || keys['s']) manualDy += 1;

      if (joystickVectorRef.current.active) {
        manualDx = joystickVectorRef.current.dx;
        manualDy = joystickVectorRef.current.dy;
      }

      const hasManualInput = Math.abs(manualDx) > 0.05 || Math.abs(manualDy) > 0.05;

      // 플레이어 및 AI 합창단원 위치 업데이트 (60fps Ref 직접 갱신 — 매 프레임 React 전체 리렌더 차단)
      const prevPlayers = playersRef.current;
      let stateChanged = false;
      let stoppedMe = null;
      const stoppedBots = [];
      let myChoiceChanged = false;
      let quizMoved = false;

      const nextPlayers = prevPlayers.map((p) => {
        const pRoom = p.room || 'lobby';
        const isPlayerLocked =
          pRoom !== 'lobby' &&
          (lGameState.quizPhase === 'locked' || lGameState.quizPhase === 'revealed');

        // 로비에서는 추락/유령 상태를 자동 정상화
        if (pRoom === 'lobby' && (p.status === 'falling' || p.status === 'spectator')) {
          stateChanged = true;
          return { ...p, status: 'alive', fallProgress: 0, selectedChoice: null };
        }

        // 추락 애니메이션 진행
        if (p.status === 'falling') {
          stateChanged = true;
          return { ...p, fallProgress: Math.min(1, (p.fallProgress || 0) + dt * 0.75) };
        }

        // 선택 잠금 시간에는 생존자만 이동 제한 (귀신 관전자는 자유롭게 이동 가능!)
        if (isPlayerLocked && p.status !== 'spectator') {
          if (p.isMoving) {
            stateChanged = true;
            return { ...p, isMoving: false };
          }
          return p;
        }

        let vx = 0;
        let vy = 0;
        const curX = Number.isFinite(p.x) ? p.x : 580;
        const curY = Number.isFinite(p.y) ? p.y : 650;
        let nextTargetX = Number.isFinite(p.targetX) ? p.targetX : null;
        let nextTargetY = Number.isFinite(p.targetY) ? p.targetY : null;

        // 1) 내 캐릭터 조작 처리
        if (p.id === lMyId) {
          if (!lHasJoined || lViewMode !== 'player') {
            return p; // 로그인 전이나 관리자/스크린 모드에서는 맵에서 내 캐릭터 이동 안 함
          }
          if (hasManualInput) {
            nextTargetX = null;
            nextTargetY = null;
            const len = Math.hypot(manualDx, manualDy) || 1;
            vx = (manualDx / len) * 210;
            vy = (manualDy / len) * 210;
          } else if (Number.isFinite(nextTargetX) && Number.isFinite(nextTargetY)) {
            const dist = Math.hypot(nextTargetX - curX, nextTargetY - curY);
            if (!Number.isFinite(dist) || dist < 8) {
              nextTargetX = null;
              nextTargetY = null;
            } else {
              vx = ((nextTargetX - curX) / dist) * 220;
              vy = ((nextTargetY - curY) / dist) * 220;
            }
          }
        }
        // 2) AI 합창단원 봇 자율 행동 (봇을 소환한 어드민 창에서만 AI 조종, 다른 창은 netX/netY 부드러운 보간)
        else if (
          p.isBot &&
          lBotsEnabled &&
          lViewMode === 'admin' &&
          (!lGameState.botHostSessionId || lGameState.botHostSessionId === sessionIdRef.current)
        ) {
          if (Number.isFinite(nextTargetX) && Number.isFinite(nextTargetY)) {
            const dist = Math.hypot(nextTargetX - curX, nextTargetY - curY);
            if (!Number.isFinite(dist) || dist < 10) {
              nextTargetX = null;
              nextTargetY = null;
            } else {
              vx = ((nextTargetX - curX) / dist) * 145;
              vy = ((nextTargetY - curY) / dist) * 145;
            }
          } else if (Math.random() < 0.015) {
            if (pRoom === 'lobby') {
              const rx = 180 + Math.random() * 840;
              const ry = 360 + Math.random() * 380;
              if (!lIsBlocked(rx, ry, 'lobby')) {
                nextTargetX = rx;
                nextTargetY = ry;
              }
            } else if (lGameState.quizPhase === 'question') {
              const pickA = Math.random() < 0.55;
              nextTargetX = pickA ? 140 + Math.random() * 360 : 680 + Math.random() * 360;
              nextTargetY = 300 + Math.random() * 380;
            }
          }
        }
        // 3) 다른 실제 단원(원격 플레이어): 115ms 패킷 사이를 균일하게 메우는 60fps 부드러운 보간 (dt * 10)
        else if (Number.isFinite(p.netX) && Number.isFinite(p.netY)) {
          const dx = p.netX - curX;
          const dy = p.netY - curY;
          const dist = Math.hypot(dx, dy);
          if (Number.isFinite(dist) && dist > 0.5) {
            stateChanged = true;
            if (pRoom !== 'lobby') quizMoved = true;
            const alpha = Math.min(1, dt * 10);
            let remoteDir = p.dir || 'down';
            if (dist > 8) {
              if (Math.abs(dx) >= Math.abs(dy) * 0.85) {
                remoteDir = dx > 0 ? 'right' : 'left';
              } else {
                remoteDir = dy > 0 ? 'down' : 'up';
              }
            }
            return {
              ...p,
              x: dist > 180 ? p.netX : curX + dx * alpha,
              y: dist > 180 ? p.netY : curY + dy * alpha,
              dir: remoteDir,
              isMoving: dist > 1.5
            };
          }
          if (p.isMoving) {
            stateChanged = true;
            return { ...p, isMoving: false };
          }
          return p;
        }

        if (vx === 0 && vy === 0) {
          if (p.isMoving || (p.targetX ?? null) !== nextTargetX || (p.targetY ?? null) !== nextTargetY || curX !== p.x || curY !== p.y) {
            stateChanged = true;
            const stopped = { ...p, x: curX, y: curY, isMoving: false, targetX: nextTargetX, targetY: nextTargetY };
            if (p.id === lMyId) {
              stoppedMe = stopped;
            } else if (p.isBot && lBotsEnabled) {
              stoppedBots.push(stopped);
            }
            return stopped;
          }
          return p;
        }

        stateChanged = true;
        if (pRoom !== 'lobby') quizMoved = true;
        let nx = curX + vx * dt;
        let ny = curY + vy * dt;
        if (!Number.isFinite(nx) || !Number.isFinite(ny)) {
          nx = curX;
          ny = curY;
        }

        // 충돌 체크 (X축, Y축 슬라이딩 처리)
        if (lIsBlocked(nx, ny, pRoom)) {
          if (!lIsBlocked(nx, curY, pRoom)) {
            ny = curY;
          } else if (!lIsBlocked(curX, ny, pRoom)) {
            nx = curX;
          } else {
            nx = curX;
            ny = curY;
            nextTargetX = null;
            nextTargetY = null;
          }
        }

        // 바라보는 방향 계산 (충돌 슬라이딩 후 실제 이동량 기준, 좌우 이동 우선 보정)
        const adx = nx - curX;
        const ady = ny - curY;
        let dir = p.dir || 'down';
        if (Math.abs(adx) > 0.01 || Math.abs(ady) > 0.01) {
          if (Math.abs(adx) >= Math.abs(ady) * 0.85) {
            dir = adx > 0 ? 'right' : 'left';
          } else {
            dir = ady > 0 ? 'down' : 'up';
          }
        } else if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
          if (Math.abs(vx) >= Math.abs(vy) * 0.85) {
            dir = vx > 0 ? 'right' : 'left';
          } else {
            dir = vy > 0 ? 'down' : 'up';
          }
        }

        // 로비에서 열린 퀴즈방 출입문 포털에 도달했는지 체크 (본인만 해당 방으로 입장!)
        if (
          p.id === lMyId &&
          p.status === 'alive' &&
          pRoom === 'lobby' &&
          lGameState.openRoom !== 'none' &&
          !enteringPortalRef.current
        ) {
          const openPortal = PORTALS[lGameState.openRoom];
          if (
            openPortal &&
            Math.hypot(nx - openPortal.entryX, ny - openPortal.entryY) < 42
          ) {
            enteringPortalRef.current = true;
            const targetRoomKey = lGameState.openRoom;
            setTimeout(() => {
              lEnterRoom(targetRoomKey);
              setTimeout(() => { enteringPortalRef.current = false; }, 600);
            }, 50);
          }
        }

        const selectedChoice =
          p.status === 'alive' && pRoom !== 'lobby'
            ? nx < 580
              ? 'A'
              : nx > 620
              ? 'B'
              : null
            : null;
        if (p.id === lMyId && selectedChoice !== p.selectedChoice) {
          myChoiceChanged = true;
        }

        return {
          ...p,
          x: nx,
          y: ny,
          dir,
          isMoving: true,
          targetX: nextTargetX,
          targetY: nextTargetY,
          selectedChoice
        };
      });

      if (stateChanged) {
        playersRef.current = nextPlayers;
        if (stoppedMe) {
          lSyncPlayer(stoppedMe, true);
        } else {
          const me = nextPlayers.find((p) => p.id === lMyId);
          if (me && me.isMoving) {
            lSyncPlayer(me);
          }
        }
        // AI 봇 이동 좌표는 소환한 어드민 창에서만 350ms 간격(또는 정지 즉시)으로 일괄 RTDB 동기화 (시크릿창/스크린 동기화)
        const shouldFlushBots =
          lBotsEnabled &&
          lViewMode === 'admin' &&
          db &&
          user &&
          (!lGameState.botHostSessionId || lGameState.botHostSessionId === sessionIdRef.current) &&
          (stoppedBots.length > 0 || now - lastBotSyncTimeRef.current >= 350);
        if (shouldFlushBots) {
          const botBatch = {};
          stoppedBots.forEach((b) => {
            if (b.id) {
              botBatch[`${b.id}/x`] = Math.round(b.x);
              botBatch[`${b.id}/y`] = Math.round(b.y);
              botBatch[`${b.id}/dir`] = b.dir || 'down';
              botBatch[`${b.id}/isMoving`] = false;
              botBatch[`${b.id}/lastActive`] = Date.now();
            }
          });
          if (now - lastBotSyncTimeRef.current >= 350) {
            nextPlayers.forEach((p) => {
              if (p.isBot && p.id && p.isMoving) {
                botBatch[`${p.id}/x`] = Math.round(p.x);
                botBatch[`${p.id}/y`] = Math.round(p.y);
                botBatch[`${p.id}/dir`] = p.dir || 'down';
                botBatch[`${p.id}/isMoving`] = true;
                botBatch[`${p.id}/lastActive`] = Date.now();
              }
            });
            lastBotSyncTimeRef.current = now;
          }
          if (Object.keys(botBatch).length > 0) {
            update(ref(db, 'hanwoori_party_players'), botBatch).catch(() => {});
          }
        }
        if (myChoiceChanged || (quizMoved && now - lastUiSyncTimeRef.current >= 300)) {
          lastUiSyncTimeRef.current = now;
          setPlayers(nextPlayers);
        }
      }

      // 캔버스 렌더용 최신 활성 플레이어 목록 계산 (playersRef 직접 사용)
      const activeMap = new Map();
      playersRef.current.forEach((p) => {
        if (p.isBot && !lBotsEnabled) return;
        if (!p.nickname) return;
        if (p.id === lMyId && !lHasJoined && lViewMode === 'player') return;
        const ex = activeMap.get(p.nickname);
        if (!ex || (p.lastActive || 0) > (ex.lastActive || 0)) {
          activeMap.set(p.nickname, p);
        }
      });
      const liveActivePlayers = Array.from(activeMap.values());

      // ==========================================
      // CANVAS RENDERING PIPELINE (현재 보고 있는 방 기준 렌더링)
      // ==========================================
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        // 세로(포트레이트) 모바일에서만 캐릭터 중심으로 확대하고, 가로/넓은 화면에서는 방 전체(3:2) 표시
        const isMobileViewport = rect.width > 0 && rect.width < 640 && rect.height >= rect.width * 0.85 && lViewMode === 'player';
        const targetCanvasW = isMobileViewport ? Math.max(360, Math.round(rect.width * 1.5)) : MAP_WIDTH;
        const targetCanvasH = isMobileViewport ? Math.max(420, Math.round(rect.height * 1.5)) : MAP_HEIGHT;

        if (canvas.width !== targetCanvasW) canvas.width = targetCanvasW;
        if (canvas.height !== targetCanvasH) canvas.height = targetCanvasH;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let zoom = 1;
        let camX = 0;
        let camY = 0;

        if (isMobileViewport) {
          zoom = Math.max(canvas.height / MAP_HEIGHT, (canvas.width / MAP_WIDTH) * 1.65);
          const viewWorldW = canvas.width / zoom;
          const viewWorldH = canvas.height / zoom;
          const me = playersRef.current.find((p) => p.id === lMyId);
          const focusX = me && Number.isFinite(me.x) ? me.x : 600;
          const focusY = me && Number.isFinite(me.y) ? me.y - 40 : 460;
          const desiredX = Math.max(0, Math.min(MAP_WIDTH - viewWorldW, focusX - viewWorldW / 2));
          const desiredY = Math.max(0, Math.min(MAP_HEIGHT - viewWorldH, focusY - viewWorldH / 2));

          const prevCam = cameraRef.current;
          const camLerp = Math.min(1, dt * 8);
          camX = prevCam.zoom === 1 ? desiredX : prevCam.x + (desiredX - prevCam.x) * camLerp;
          camY = prevCam.zoom === 1 ? desiredY : prevCam.y + (desiredY - prevCam.y) * camLerp;
        }
        cameraRef.current = { x: camX, y: camY, zoom };

        ctx.save();
        if (isMobileViewport) {
          ctx.scale(zoom, zoom);
          ctx.translate(-camX, -camY);
        }

        const visiblePlayers = liveActivePlayers.filter((p) => (p.room || 'lobby') === lViewRoom);
        renderWorldScene(ctx, {
          viewRoom: lViewRoom,
          gameState: lGameState,
          currentQuiz: lCurrentQuiz,
          visiblePlayers,
          myId: lMyId,
          time,
          showDebug: lShowDebug
        });
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(updateAndRender);
    };

    animationFrameId = requestAnimationFrame(updateAndRender);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // ==========================================
  // 9. HOST / ADMIN CONTROL FUNCTIONS
  // ==========================================
  // 어드민 전용 화면 전환 (참가자들을 강제 이동시키지 않고 어드민 화면만 이동! 옵션 시 /screen 송출 화면만 연동)
  const handleAdminSwitchScreen = (roomKey) => {
    soundFX.playSelect();
    setAdminViewRoom(roomKey);
    const nextPatch = {};
    if (syncScreenWithAdmin) {
      nextPatch.activeRoom = roomKey;
    }
    if (roomKey !== 'lobby' && currentQuiz?.room !== roomKey) {
      const firstRoomQuiz = quizzes.find((q) => q.room === roomKey) || quizzes[0];
      const nextDur = firstRoomQuiz.duration || 5;
      setQuestionDuration(nextDur);
      nextPatch.currentQuizId = firstRoomQuiz.id;
      nextPatch.quizPhase = 'waiting';
      nextPatch.revealedAnswer = '';
      nextPatch.timer = nextDur;
      nextPatch.maxTimer = nextDur;
      nextPatch.timerPaused = false;
      nextPatch.trapdoorOpen = false;
      nextPatch.trapdoorProgress = 0;
    }
    if (Object.keys(nextPatch).length > 0) {
      broadcastState(nextPatch);
    }
  };

  // (비상/일괄 이동용) 특정 퀴즈방으로 전원 입장 또는 개방
  const handleEnterQuizRoom = (roomKey) => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    revealTokenRef.current += 1;
    soundFX.playSelect();
    setAdminViewRoom(roomKey);
    const firstRoomQuiz = quizzes.find((q) => q.room === roomKey) || quizzes[0];
    const nextDur = firstRoomQuiz.duration || 5;
    setQuestionDuration(nextDur);
    broadcastState({
      activeRoom: roomKey,
      openRoom: roomKey,
      quizPhase: 'waiting',
      currentQuizId: firstRoomQuiz.id,
      revealedAnswer: '',
      timer: nextDur,
      maxTimer: nextDur,
      timerPaused: false,
      trapdoorOpen: false,
      trapdoorProgress: 0
    });

    // 참가자들을 퀴즈방 중앙 대기 위치로 일괄 이동 (원자적 RTDB 배치 업데이트)
    const moveTs = Date.now();
    const roomUpdateId = `adm_${moveTs}_${Math.random().toString(36).slice(2, 6)}`;
    const entered = playersRef.current.map((p, i) => ({
      ...p,
      room: roomKey,
      roomUpdateId,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      targetX: null,
      targetY: null,
      isMoving: false,
      x: 340 + (i % 6) * 100 + (Math.random() * 20 - 10),
      y: 380 + Math.floor(i / 6) * 95,
      lastActive: moveTs
    }));
    manualFallTokensRef.current = {};
    setWinnerOverlayDismissed(false);
    commitPlayers(entered);
    if (viewMode === 'admin' && broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: entered });
    }
    if (db && user) {
      const batchPatch = {};
      entered.forEach((p) => {
        if ((!p.isBot || gameStateRef.current.botsEnabled) && p.id) {
          batchPatch[`${p.id}/room`] = roomKey;
          batchPatch[`${p.id}/roomUpdateId`] = roomUpdateId;
          batchPatch[`${p.id}/status`] = 'alive';
          batchPatch[`${p.id}/fallProgress`] = 0;
          batchPatch[`${p.id}/selectedChoice`] = null;
          batchPatch[`${p.id}/x`] = Math.round(p.x);
          batchPatch[`${p.id}/y`] = Math.round(p.y);
          batchPatch[`${p.id}/lastActive`] = moveTs;
        }
      });
      if (Object.keys(batchPatch).length > 0) {
        update(ref(db, 'hanwoori_party_players'), batchPatch).catch((err) =>
          console.warn('Batch move room error:', err)
        );
      }
    }
  };

  // 문제 시작 & 카운트다운 시작 (관리자가 조절한 제한시간 적용)
  const handleStartQuestion = (quizId = gameState.currentQuizId, customSec = null) => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    revealTokenRef.current += 1;
    const targetQuiz = quizzes.find((q) => q.id === quizId) || currentQuiz;
    const duration = Math.max(3, Math.min(180, Number(customSec ?? questionDuration ?? targetQuiz.duration ?? 5)));
    soundFX.playSelect();
    if (targetQuiz.room === 'music' && targetQuiz.melodyId) {
      soundFX.playSampleMelody(targetQuiz.melodyId);
    }

    setWinnerOverlayDismissed(false);
    broadcastState({
      currentQuizId: targetQuiz.id,
      quizPhase: 'question',
      revealedAnswer: '',
      timer: duration,
      maxTimer: duration,
      timerPaused: false,
      trapdoorOpen: false,
      trapdoorProgress: 0
    });

    // AI 봇들이 문제 시작과 함께 해당 방의 A 또는 B 구역으로 이동하도록 타겟 부여 + cheering 잔여 상태 정리
    const cheeringResetBatch = {};
    commitPlayers((prev) =>
      prev.map((p) => {
        if ((p.room || 'lobby') !== targetQuiz.room) return p;
        const normalizedStatus = p.status === 'cheering' ? 'alive' : p.status;
        if (p.status === 'cheering' && !p.isBot && p.id) {
          cheeringResetBatch[`${p.id}/status`] = 'alive';
        }
        if (normalizedStatus !== 'alive') return { ...p, status: normalizedStatus };
        if (!p.isBot) return { ...p, status: 'alive', emote: null, targetX: null, targetY: null };
        const pickA = Math.random() < 0.55;
        return {
          ...p,
          status: 'alive',
          emote: null,
          targetX: pickA ? 130 + Math.random() * 380 : 670 + Math.random() * 380,
          targetY: 310 + Math.random() * 380
        };
      })
    );
    if (db && user && viewMode === 'admin' && Object.keys(cheeringResetBatch).length > 0) {
      update(ref(db, 'hanwoori_party_players'), cheeringResetBatch).catch(() => {});
    }
  };

  // 사회자 실시간 타이머 조절 (-5초 / +5초 / 일시정지 / 즉시 마감)
  const handleAdjustTimer = (deltaSec) => {
    soundFX.playSelect();
    if (gameState.quizPhase === 'question') {
      const nextTimer = Math.max(1, Math.min(180, (gameState.timer || 0) + deltaSec));
      broadcastState({
        timer: nextTimer,
        maxTimer: Math.max(gameState.maxTimer || 5, nextTimer)
      });
    } else {
      const nextDur = Math.max(3, Math.min(180, (Number(questionDuration) || 5) + deltaSec));
      setQuestionDuration(nextDur);
      broadcastState({ timer: nextDur, maxTimer: nextDur });
    }
  };

  const handleToggleTimerPause = () => {
    soundFX.playSelect();
    broadcastState({ timerPaused: !gameState.timerPaused });
  };

  const handleForceLockTimer = () => {
    soundFX.playTick(true);
    broadcastState({ timer: 0, timerPaused: false, quizPhase: 'locked' });
  };

  // 전원 탈락 시 직전 생존자 부활 (예외 규칙 대응)
  const handleReviveAllInRoom = () => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    revealTokenRef.current += 1;
    soundFX.playFanfare();
    manualFallTokensRef.current = {};
    setWinnerOverlayDismissed(false);
    const revived = playersRef.current.map((p) => ({
      ...p,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      emote: null,
      x: 360 + Math.random() * 480,
      y: 380 + Math.random() * 260,
      targetX: null,
      targetY: null
    }));
    commitPlayers(revived);
    if (viewMode === 'admin' && broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: revived });
    }
    if (db && user) {
      const reviveBatch = {};
      revived.forEach((p) => {
        if ((!p.isBot || gameStateRef.current.botsEnabled) && p.id && p.nickname) {
          reviveBatch[`${p.id}/status`] = 'alive';
          reviveBatch[`${p.id}/fallProgress`] = 0;
          reviveBatch[`${p.id}/selectedChoice`] = null;
          reviveBatch[`${p.id}/x`] = Math.round(p.x);
          reviveBatch[`${p.id}/y`] = Math.round(p.y);
        }
      });
      if (Object.keys(reviveBatch).length > 0) {
        update(ref(db, 'hanwoori_party_players'), reviveBatch).catch((err) =>
          console.warn('Batch revive error:', err)
        );
      }
    }
    broadcastState({
      quizPhase: 'waiting',
      revealedAnswer: '',
      timerPaused: false,
      trapdoorOpen: false,
      trapdoorProgress: 0
    });
  };

  // 사회자 수동 개별 단원 즉시 탈락(바닥 추락 -> 귀신!) 또는 부활 버튼 핸들러
  const handleTogglePlayerEliminate = (targetPlayerId) => {
    const target = playersRef.current.find((p) => p.id === targetPlayerId);
    if (!target) return;
    if (target.status === 'alive' || target.status === 'cheering') {
      soundFX.playTrapdoorDrop();
      const token = Date.now() + Math.random();
      manualFallTokensRef.current[targetPlayerId] = token;

      const fallingList = playersRef.current.map((p) =>
        p.id === targetPlayerId
          ? { ...p, status: 'falling', fallProgress: 0.05, emote: '😱', isMoving: false, targetX: null, targetY: null }
          : p
      );
      commitPlayers(fallingList);
      if (viewMode === 'admin' && broadcastRef.current) {
        broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: fallingList });
      }
      if (!target.isBot || gameStateRef.current.botsEnabled) {
        syncPlayerFieldsToRtdb(targetPlayerId, { status: 'falling', fallProgress: 0.05 });
      }
      // 2.2초 후 귀신(관전자)으로 전환
      setTimeout(() => {
        if (manualFallTokensRef.current[targetPlayerId] !== token) return;
        const ghostList = playersRef.current.map((item) =>
          item.id === targetPlayerId
            ? { ...item, status: 'spectator', fallProgress: 1, isMoving: false, selectedChoice: null, emote: null }
            : item
        );
        commitPlayers(ghostList);
        if (viewMode === 'admin' && broadcastRef.current) {
          broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: ghostList });
        }
        if (!target.isBot || gameStateRef.current.botsEnabled) {
          syncPlayerFieldsToRtdb(targetPlayerId, { status: 'spectator', fallProgress: 1, selectedChoice: null });
        }
      }, 2200);
    } else {
      soundFX.playSelect();
      delete manualFallTokensRef.current[targetPlayerId];
      const revivedList = playersRef.current.map((p) =>
        p.id === targetPlayerId
          ? { ...p, status: 'alive', fallProgress: 0, emote: '✨', x: 600, y: 480 }
          : p
      );
      commitPlayers(revivedList);
      if (viewMode === 'admin' && broadcastRef.current) {
        broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: revivedList });
      }
      if (!target.isBot || gameStateRef.current.botsEnabled) {
        syncPlayerFieldsToRtdb(targetPlayerId, { status: 'alive', fallProgress: 0, x: 600, y: 480 });
      }
    }
  };

  // 사회자 개별 단원 점수 수정 (직접 입력 또는 +/- 증감) & RTDB 즉시 반영
  const handleUpdatePlayerScore = (targetPlayerId, nextScore) => {
    const safeScore = Math.max(0, Math.round(Number(nextScore) || 0));
    commitPlayers((prev) =>
      prev.map((p) => (p.id === targetPlayerId ? { ...p, score: safeScore } : p))
    );
    if (db && user) {
      update(ref(db, `hanwoori_party_players/${targetPlayerId}`), { score: safeScore }).catch(
        (err) => console.warn('Score update error:', err)
      );
    }
  };

  // 사회자 개별 단원 강제 로그아웃 & 퇴장 (유령/고착 세션 + 실제 접속중인 단원까지 즉시 로그아웃)
  const handleKickPlayer = (targetPlayerId, nickname) => {
    if (!window.confirm(`[${nickname}] 단원을 강제 로그아웃시키고 접속 목록에서 제거할까요?`)) return;
    soundFX.playSelect();

    const targetObj = playersRef.current.find((p) => p.id === targetPlayerId);
    const keysToDelete = new Set([targetPlayerId]);
    if (targetObj?.rtdbKey) keysToDelete.add(targetObj.rtdbKey);

    for (const [docId, rp] of remotePlayersMapRef.current.entries()) {
      if (rp.id === targetPlayerId || (nickname && rp.nickname === nickname)) {
        keysToDelete.add(docId);
        if (rp.id) keysToDelete.add(rp.id);
        remotePlayersMapRef.current.delete(docId);
      }
    }

    commitPlayers((prev) =>
      prev.filter((p) => p.id !== targetPlayerId && (!nickname || p.nickname !== nickname))
    );

    if (db && user) {
      const deleteBatch = {};
      keysToDelete.forEach((k) => {
        if (k) deleteBatch[k] = null;
      });
      if (Object.keys(deleteBatch).length > 0) {
        update(ref(db, 'hanwoori_party_players'), deleteBatch).catch(() => {});
      }
      remove(ref(db, `hanwoori_party_presence/${targetPlayerId}`)).catch(() => {});
      remove(ref(db, `hanwoori_party/activeSessions/${targetPlayerId}`)).catch(() => {});
      if (!targetObj?.isBot) {
        set(ref(db, `hanwoori_party/kicks/${targetPlayerId}`), Date.now()).catch(() => {});
      }
    }
  };

  // 사회자 전체 참가자 점수 0점 초기화 & RTDB 즉시 반영
  const handleResetAllScores = () => {
    if (!window.confirm('현재 모든 참가자의 점수를 0점으로 초기화할까요?')) return;
    soundFX.playSelect();
    const batch = {};
    commitPlayers((prev) => {
      prev.forEach((p) => {
        if (!p.isBot && p.id) {
          batch[`${p.id}/score`] = 0;
          batch[`${p.id}/correctCount`] = 0;
        }
      });
      return prev.map((p) => ({ ...p, score: 0, correctCount: 0 }));
    });
    if (db && user && Object.keys(batch).length > 0) {
      update(ref(db, 'hanwoori_party_players'), batch).catch((err) =>
        console.warn('Score reset error:', err)
      );
    }
  };

  // 현재 문제의 정답(A/B) 즉시 변경 (RTDB 실시간 동기화로 모든 단원/스크린 화면에 즉시 반영)
  const handleToggleCurrentQuizAnswer = () => {
    if (!currentQuiz) return;
    soundFX.playSelect();
    const nextAns = currentQuiz.answer === 'A' ? 'B' : 'A';
    broadcastState((prev) => ({
      ...prev,
      quizAnswerOverrides: {
        ...(prev.quizAnswerOverrides || {}),
        [currentQuiz.id]: nextAns
      },
      ...(prev.quizPhase === 'revealed' ? { revealedAnswer: nextAns } : {})
    }));
  };

  // 게임 종료 후 음악실 로비로 전원 복귀
  const handleReturnToLobby = () => {
    if (revealTimeoutRef.current) {
      clearTimeout(revealTimeoutRef.current);
      revealTimeoutRef.current = null;
    }
    revealTokenRef.current += 1;
    soundFX.playSelect();
    manualFallTokensRef.current = {};
    setWinnerOverlayDismissed(false);
    setAdminViewRoom('lobby');
    broadcastState({
      activeRoom: 'lobby',
      openRoom: 'none',
      quizPhase: 'waiting',
      revealedAnswer: '',
      timerPaused: false,
      trapdoorOpen: false,
      trapdoorProgress: 0
    });

    const moveTs = Date.now();
    const roomUpdateId = `adm_${moveTs}_${Math.random().toString(36).slice(2, 6)}`;
    const lobbyPlayers = playersRef.current.map((p, idx) => ({
      ...p,
      room: 'lobby',
      roomUpdateId,
      status: 'alive',
      fallProgress: 0,
      selectedChoice: null,
      targetX: null,
      targetY: null,
      isMoving: false,
      gamesPlayed: (p.gamesPlayed || 0) + 1,
      x: 240 + (idx % 6) * 135,
      y: 440 + Math.floor(idx / 6) * 95,
      lastActive: moveTs
    }));
    commitPlayers(lobbyPlayers);
    if (viewMode === 'admin' && broadcastRef.current) {
      broadcastRef.current.postMessage({ type: 'SYNC_ALL_PLAYERS', payload: lobbyPlayers });
    }
    if (db && user) {
      const batchPatch = {};
      lobbyPlayers.forEach((p) => {
        if ((!p.isBot || gameStateRef.current.botsEnabled) && p.id) {
          batchPatch[`${p.id}/room`] = 'lobby';
          batchPatch[`${p.id}/roomUpdateId`] = roomUpdateId;
          batchPatch[`${p.id}/status`] = 'alive';
          batchPatch[`${p.id}/fallProgress`] = 0;
          batchPatch[`${p.id}/selectedChoice`] = null;
          batchPatch[`${p.id}/gamesPlayed`] = p.gamesPlayed;
          batchPatch[`${p.id}/x`] = Math.round(p.x);
          batchPatch[`${p.id}/y`] = Math.round(p.y);
          batchPatch[`${p.id}/lastActive`] = moveTs;
        }
      });
      if (Object.keys(batchPatch).length > 0) {
        update(ref(db, 'hanwoori_party_players'), batchPatch).catch((err) =>
          console.warn('Batch return lobby error:', err)
        );
      }
    }
  };

  // 새 퀴즈 등록
  const handleAddQuiz = (e) => {
    e.preventDefault();
    if (!newQuizForm.title.trim()) return;
    const created = {
      ...newQuizForm,
      id: 'q_' + Date.now(),
      ...(newQuizForm.room === 'music' ? { melodyId: 'good_day' } : {})
    };
    broadcastState((prev) => ({
      ...prev,
      customQuizzes: [...(prev.customQuizzes || []), created]
    }));
    setNewQuizForm({
      room: 'music',
      title: '',
      desc: '',
      optionA: '',
      optionB: '',
      answer: 'A',
      duration: 5
    });
  };

  // 사회자 추가 문제 삭제 (q_ 로 시작하는 커스텀 퀴즈만 삭제)
  const handleDeleteCustomQuiz = (quizId) => {
    if (!String(quizId || '').startsWith('q_')) return;
    soundFX.playSelect();
    broadcastState((prev) => {
      const nextCustom = (prev.customQuizzes || []).filter((q) => q.id !== quizId);
      const fallback = INITIAL_QUIZZES[0];
      const nextDur = fallback.duration || 5;
      return {
        ...prev,
        customQuizzes: nextCustom,
        ...(prev.currentQuizId === quizId
          ? {
              currentQuizId: fallback.id,
              quizPhase: 'waiting',
              revealedAnswer: '',
              timer: nextDur,
              maxTimer: nextDur,
              timerPaused: false,
              trapdoorOpen: false,
              trapdoorProgress: 0
            }
          : {})
      };
    });
  };

  // 전체 화면(1200×800 풀맵 2배 해상도) 기념사진 촬영 — 모바일 줌 크롭 없이 모든 참가자를 한 장에 캡처
  const closePhotoModal = useCallback(() => {
    setPhotoModal((prev) => {
      if (prev?.blobUrl) {
        try { URL.revokeObjectURL(prev.blobUrl); } catch (e) {}
      }
      return null;
    });
  }, []);

  const handleCaptureGroupPhoto = useCallback(() => {
    soundFX.playShutter();
    setPhotoFlash(true);
    setTimeout(() => setPhotoFlash(false), 240);

    try {
      const offCanvas = document.createElement('canvas');
      const scale = 2;
      offCanvas.width = MAP_WIDTH * scale;
      offCanvas.height = MAP_HEIGHT * scale;
      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) return;

      const activeMap = new Map();
      playersRef.current.forEach((p) => {
        if (p.isBot && !botsEnabledRef.current) return;
        if (!p.nickname) return;
        if (p.id === myIdRef.current && !hasJoinedRef.current && viewModeRef.current === 'player') return;
        const ex = activeMap.get(p.nickname);
        if (!ex || (p.lastActive || 0) > (ex.lastActive || 0)) {
          activeMap.set(p.nickname, p);
        }
      });
      const roomPlayers = Array.from(activeMap.values()).filter(
        (p) => (p.room || 'lobby') === currentViewRoom
      );

      offCtx.save();
      offCtx.scale(scale, scale);
      renderWorldScene(offCtx, {
        viewRoom: currentViewRoom,
        gameState: gameStateRef.current,
        currentQuiz,
        visiblePlayers: roomPlayers,
        myId: myIdRef.current,
        time: animTimeRef.current,
        showDebug: false
      });

      const roomLabel =
        currentViewRoom === 'lobby'
          ? '한우리 20기 음악실'
          : currentViewRoom === 'music'
          ? '음악 퀴즈방'
          : '상식·인물 퀴즈방';
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const dateText = `${now.getFullYear()}.${pad2(now.getMonth() + 1)}.${pad2(now.getDate())}`;
      const stamp = `🐟 삼성 한우리 합창단 20기 · 방어 · 연어 · 석화 모임 🦪 · ${roomLabel} (${roomPlayers.length}명) · ${dateText}`;

      offCtx.font = 'bold 15px "Noto Sans KR", sans-serif';
      const textW = offCtx.measureText(stamp).width;
      const pillW = Math.min(MAP_WIDTH - 32, textW + 28);
      const pillX = 16;
      const pillY = MAP_HEIGHT - 46;
      offCtx.fillStyle = 'rgba(12, 10, 9, 0.78)';
      drawRoundedRect(offCtx, pillX, pillY, pillW, 32, 16);
      offCtx.fill();
      offCtx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      offCtx.lineWidth = 1.5;
      offCtx.stroke();
      offCtx.fillStyle = '#fef3c7';
      offCtx.textAlign = 'left';
      offCtx.textBaseline = 'middle';
      offCtx.fillText(stamp, pillX + 14, pillY + 16);
      offCtx.restore();

      const fileName = `hanwoori_20th_${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}_${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}.png`;
      const dataUrl = offCanvas.toDataURL('image/png');

      const openPreview = (blob = null) => {
        const blobUrl = blob ? URL.createObjectURL(blob) : null;
        const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
        let canShareFiles = false;
        try {
          canShareFiles = Boolean(file && navigator.canShare && navigator.canShare({ files: [file] }));
        } catch (e) {
          canShareFiles = false;
        }
        setPhotoModal((prev) => {
          if (prev?.blobUrl) {
            try { URL.revokeObjectURL(prev.blobUrl); } catch (e) {}
          }
          return {
            dataUrl,
            blobUrl,
            fileName,
            file,
            playerCount: roomPlayers.length,
            roomLabel,
            canShareFiles
          };
        });
      };

      if (offCanvas.toBlob) {
        offCanvas.toBlob((blob) => openPreview(blob), 'image/png');
      } else {
        openPreview(null);
      }
    } catch (err) {
      console.warn('Group photo capture error:', err);
      alert('기념사진 촬영 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    }
  }, [currentViewRoom, currentQuiz]);

  const handleDownloadPhoto = useCallback(() => {
    if (!photoModal) return;
    const link = document.createElement('a');
    link.href = photoModal.blobUrl || photoModal.dataUrl;
    link.download = photoModal.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [photoModal]);

  const handleShareSavePhoto = useCallback(async () => {
    if (!photoModal) return;
    if (photoModal.file && navigator.share) {
      try {
        await navigator.share({
          files: [photoModal.file],
          title: '삼성 한우리 합창단 20기 방어·연어·석화 모임 기념사진'
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    handleDownloadPhoto();
  }, [photoModal, handleDownloadPhoto]);

  // 실시간 A / B 분포 및 생존자 통계 (현재 보고 있는 방 기준)
  const roomStats = useMemo(() => {
    const inRoom = activePlayers.filter((p) => (p.room || 'lobby') === currentViewRoom);
    const alive = inRoom.filter((p) => p.status === 'alive' || p.status === 'cheering');
    const spectators = inRoom.filter((p) => p.status === 'spectator' || p.status === 'falling');
    const countA = alive.filter((p) => p.x < 580).length;
    const countB = alive.filter((p) => p.x > 620).length;
    const countNeutral = alive.length - countA - countB;
    return { aliveCount: alive.length, spectatorCount: spectators.length, countA, countB, countNeutral };
  }, [activePlayers, currentViewRoom]);

  // 누적 점수 순위표 정렬
  const sortedLeaderboard = useMemo(() => {
    return [...players].sort((a, b) => b.score - a.score || b.wins - a.wins);
  }, [players]);

  // ==========================================
  // 10. VIRTUAL JOYSTICK TOUCH HANDLERS (모바일 조작)
  // ==========================================
  const handleJoystickMove = (dx, dy) => {
    joystickVectorRef.current = { dx, dy, active: true };
  };
  const handleJoystickRelease = () => {
    joystickVectorRef.current = { dx: 0, dy: 0, active: false };
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col select-none overflow-x-hidden">
      {/* ==========================================
          TOP NAVIGATION BAR (참가자 / 사회자 / 대형스크린 전환 및 Phase 1 검증)
      ========================================== */}
      <header className="bg-stone-900/95 border-b border-amber-900/40 px-3 py-2 flex flex-wrap items-center justify-between gap-2 z-30 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center shadow-md">
            <Music className="w-5 h-5 text-stone-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm sm:text-base text-amber-100 tracking-tight">
                삼성 한우리 합창단 20기 · 🐟 방어 · 연어 · 석화 모임 🦪
              </h1>
              {(isAdminSession || viewMode === 'admin') && !isDedicatedScreen && (
                <>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                    실시간 {players.length}명 접속중
                  </span>
                  {user ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium hidden sm:inline">
                      🔥 Firebase 연결됨
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-800 text-stone-400 border border-stone-700 font-medium hidden sm:inline">
                      📡 로컬 모드
                    </span>
                  )}
                </>
              )}
            </div>
            {(isAdminSession || viewMode === 'admin') && !isDedicatedScreen && (
              <p className="text-[11px] text-stone-400 hidden sm:block">
                원본 음악실 완벽 재현 · 독립 SD 아바타 · 실시간 A/B 서바이벌 퀴즈
              </p>
            )}
          </div>
        </div>

        {/* 3대 핵심 뷰 전환 탭 — 관리자(김석준) 세션에서만 표시 */}
        {(isAdminSession || viewMode === 'admin') && !isDedicatedScreen && (
          <div className="flex items-center gap-1 bg-stone-950/90 p-1 rounded-xl border border-stone-800 max-w-full overflow-x-auto">
            <button
              onClick={() => {
                setIsAdminSession(true);
                viewModeRef.current = 'player';
                setViewMode('player');
              }}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                viewMode === 'player'
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">참가자</span>
              <span className="hidden sm:inline">참가자 화면 (/)</span>
            </button>
            <button
              onClick={() => {
                setIsAdminSession(true);
                viewModeRef.current = 'admin';
                setViewMode('admin');
              }}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                viewMode === 'admin'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">사회자</span>
              <span className="hidden sm:inline">사회자 (/admin)</span>
            </button>
            <button
              onClick={() => {
                setIsAdminSession(true);
                viewModeRef.current = 'screen';
                setViewMode('screen');
                if (syncScreenWithAdmin && gameState.activeRoom !== adminViewRoom) {
                  broadcastState({ activeRoom: adminViewRoom });
                }
              }}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                viewMode === 'screen'
                  ? 'bg-sky-500 text-stone-950 shadow'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">스크린</span>
              <span className="hidden sm:inline">행사장 스크린 (/screen)</span>
            </button>
          </div>
        )}

        {/* 우측 유틸리티 버튼 (일반 단원은 순위표 + 음소거만 표시, 관리자는 검증/충돌 포함) */}
        <div className="flex items-center gap-1.5">
          {(isAdminSession || viewMode === 'admin') && !isDedicatedScreen && (
            <button
              onClick={() => setShowCollisionDebug((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition ${
                showCollisionDebug
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                  : 'bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700'
              }`}
              title="가구 충돌 영역 및 Y-Sorting 깊이 기준선 보기"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">충돌/레이어</span>
            </button>
          )}
            {(viewMode === 'screen' && (!isAdminSession || isDedicatedScreen)) && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30 font-bold">
                📺 행사장 대형 스크린
              </span>
            )}
            {!isDedicatedScreen && (
              <button
                type="button"
                onClick={handleCaptureGroupPhoto}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1 whitespace-nowrap transition active:scale-95"
                title="모바일 화면 확대와 무관하게 전체 방의 모든 참가자를 한 장의 기념사진으로 저장합니다"
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">기념사진</span>
                <span className="hidden sm:inline">기념사진 찍기</span>
              </button>
            )}
            <button
              onClick={() => setShowLeaderboardModal(true)}
              className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-300 text-xs font-semibold flex items-center gap-1"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>순위표</span>
            </button>
            {(viewMode === 'screen' && !isAdminSession && !isDedicatedScreen) && (
              <button
                type="button"
                onClick={() => setViewMode('player')}
                className="px-2 py-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700 border border-stone-700 text-stone-300 text-[11px] font-semibold"
                title="단원 로그인 화면으로 돌아가기"
              >
                로그인
              </button>
            )}
          <button
            onClick={() => {
              soundFX.muted = !soundMuted;
              setSoundMuted(!soundMuted);
            }}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300"
            title="효과음 켜기/끄기"
          >
            {soundMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* ==========================================
          MAIN CONTENT AREA (뷰 모드에 따른 레이아웃 구성)
      ========================================== */}
      <main className="flex-1 flex flex-col lg:flex-row gap-3 p-2 sm:p-4 max-w-[1600px] w-full mx-auto items-center lg:items-stretch">
        {/* LEFT / CENTER: 실시간 인터랙티브 음악실 & 퀴즈방 캔버스 */}
        <div className="flex-1 flex flex-col items-center justify-center w-full relative">
          {/* 상단 상태 배너 (현재 위치, 타이머, 생존자 현황, 포털 바로가기) */}
          <div className="w-full max-w-[1100px] mb-2 flex flex-wrap items-center justify-between gap-2 bg-stone-900/90 border border-stone-800 px-3 py-2 rounded-2xl shadow-md">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] sm:text-xs font-bold whitespace-nowrap">
                {currentViewRoom === 'lobby'
                  ? '🎹 한우리 20기 음악실'
                  : currentViewRoom === 'music'
                  ? '🎵 음악 퀴즈방'
                  : '💡 상식·인물 퀴즈방'}
              </span>

              {viewMode === 'admin' && (
                <div className="flex items-center gap-1 bg-stone-950/90 p-0.5 rounded-xl border border-stone-700">
                  {[
                    { key: 'lobby', label: '🎹 로비' },
                    { key: 'music', label: '🎵 음악방' },
                    { key: 'person', label: '💡 상식·인물방' }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleAdminSwitchScreen(tab.key)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold transition whitespace-nowrap ${
                        adminViewRoom === tab.key
                          ? 'bg-amber-400 text-stone-950 shadow'
                          : 'text-stone-300 hover:bg-stone-800'
                      }`}
                      title="참가자를 강제 이동시키지 않고 어드민 화면만 전환합니다"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {currentViewRoom === 'lobby' ? (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-stone-300">
                  <span className="whitespace-nowrap">열린 문:</span>
                  {gameState.openRoom === 'music' && (
                    viewMode === 'player' ? (
                      <button
                        onClick={() => handlePlayerEnterRoom('music')}
                        className="px-2.5 py-1 rounded-lg bg-pink-500 hover:bg-pink-400 text-stone-950 font-bold animate-pulse flex items-center gap-1 whitespace-nowrap"
                      >
                        <DoorOpen className="w-3.5 h-3.5" /> 음악 퀴즈방 입장
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded-lg bg-pink-500/20 border border-pink-400/40 text-pink-200 font-bold whitespace-nowrap">
                        🎵 음악 퀴즈방 개방중
                      </span>
                    )
                  )}
                  {gameState.openRoom === 'person' && (
                    viewMode === 'player' ? (
                      <button
                        onClick={() => handlePlayerEnterRoom('person')}
                        className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-stone-950 font-bold animate-pulse flex items-center gap-1 whitespace-nowrap"
                      >
                        <DoorOpen className="w-3.5 h-3.5" /> 상식·인물 퀴즈방 입장
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold whitespace-nowrap">
                        💡 상식·인물 퀴즈방 개방중
                      </span>
                    )
                  )}
                  {gameState.openRoom === 'none' && (
                    <span className="text-stone-500">대기중</span>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold whitespace-nowrap">
                    생존 {roomStats.aliveCount}명
                  </span>
                  <span className="px-2 py-0.5 rounded bg-stone-800 text-stone-400 whitespace-nowrap">
                    유령/관전 {roomStats.spectatorCount}명
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold whitespace-nowrap">
                    A: {roomStats.countA}명
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold whitespace-nowrap">
                    B: {roomStats.countB}명
                  </span>
                </div>
              )}
            </div>

            {/* 퀴즈 카운트다운 타이머 & 내 점수 */}
            <div className="flex flex-wrap items-center gap-2">
              {currentViewRoom !== 'lobby' && (
                <div
                  className={`px-2.5 py-1 rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 border whitespace-nowrap ${
                    gameState.quizPhase === 'question' && gameState.timer <= 5
                      ? 'bg-rose-600 text-white border-rose-300 animate-bounce'
                      : 'bg-stone-800 text-amber-300 border-stone-700'
                  }`}
                >
                  <span>⏱️ {gameState.timer}초</span>
                  <span className="text-[11px] font-normal text-stone-300">
                    ({gameState.timerPaused
                      ? '일시정지'
                      : gameState.quizPhase === 'question'
                      ? '선택 중'
                      : gameState.quizPhase === 'locked'
                      ? '이동 잠금!'
                      : gameState.quizPhase === 'revealed'
                      ? '정답 공개/추락!'
                      : gameState.quizPhase === 'winner'
                      ? '우승자 탄생!'
                      : '대기중'})
                  </span>
                  {currentQuiz?.isWarmup && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 text-[10px] font-bold">
                      사전연습
                    </span>
                  )}
                </div>
              )}

              {myPlayer && (
                <div className="text-[11px] sm:text-xs bg-stone-800 px-2.5 py-1 rounded-xl border border-stone-700 flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-stone-400">내 캐릭터:</span>
                  <span className="font-bold text-amber-300">{myPlayer.nickname}</span>
                  <span className="text-emerald-400 font-bold">{myPlayer.score}점</span>
                  {myPlayer.status === 'spectator' && (
                    <span className="px-1.5 py-0.5 rounded bg-sky-500/30 text-sky-200 text-[10px]">
                      👻 귀신 (이동 가능)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 캔버스 래퍼 (세로 모바일은 58dvh 확보, 가로/데스크톱은 3:2 전체 맵 유지 + 모바일 가로모드는 JS 실측 픽셀 고정) */}
          <div
            style={landscapeBoxStyle}
            className="relative w-full max-w-[1100px] mx-auto h-[58dvh] min-h-[240px] sm:h-auto sm:min-h-0 sm:aspect-[3/2] rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-900/50 bg-stone-900"
          >
            <canvas
              ref={canvasRef}
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              onClick={handleCanvasClickFallback}
              style={{ touchAction: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
              className="relative z-10 w-full h-full block cursor-pointer touch-none select-none"
            />
            {photoFlash && (
              <div className="absolute inset-0 bg-white/85 pointer-events-none z-30 transition-opacity duration-200" />
            )}

            {/* 우상단 참가자 수 캡슐 (로비에서만 표시 — 퀴즈방에서는 질문 텍스트를 가리지 않도록 숨김) */}
            {currentViewRoom === 'lobby' && (
              <div className="absolute top-2.5 right-2.5 z-20 bg-stone-900/80 backdrop-blur-md border border-stone-600/60 px-3 py-1 rounded-full flex items-center gap-1.5 text-[11px] sm:text-sm font-bold text-stone-100 shadow-lg pointer-events-none">
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                <span>로비 {activePlayers.filter((p) => (p.room || 'lobby') === 'lobby').length}명 / 전체 {activePlayers.length}명</span>
              </div>
            )}

            {/* 최후의 생존자 우승 발표 오버레이 */}
            {currentViewRoom !== 'lobby' && gameState.quizPhase === 'winner' && !winnerOverlayDismissed && (
              <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center mb-3 animate-bounce">
                  <Crown className="w-11 h-11 text-amber-300" />
                </div>
                <p className="text-amber-300 font-bold text-sm uppercase tracking-widest mb-1">
                  HANWOORI CHOIR 20TH SURVIVAL WINNER
                </p>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-2">
                  🎉 {gameState.lastWinnerName || '우승자'} 단원 최종 우승! 🎉
                </h2>
                <p className="text-stone-300 text-sm sm:text-base mb-6">
                  최후의 1인 생존 달성! (추가 보너스 점수 없이 남은 문제를 이어서 풀 수 있습니다)
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {viewMode === 'admin' && (
                    <>
                      <button
                        onClick={handleReviveAllInRoom}
                        className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 text-stone-950 font-extrabold text-sm shadow-xl hover:brightness-110 transition"
                      >
                        🔄 전원 부활하고 문제 이어 풀기
                      </button>
                      <button
                        onClick={handleReturnToLobby}
                        className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-stone-950 font-extrabold text-sm shadow-xl hover:brightness-110 transition"
                      >
                        🎹 전원 음악실 로비로 복귀하기
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setWinnerOverlayDismissed(true)}
                    className="px-4 py-3 rounded-xl bg-stone-800/90 hover:bg-stone-700 border border-stone-600 text-stone-200 font-bold text-sm transition"
                  >
                    👻 맵 계속 보기 (닫기)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 퀴즈방 안일 때: 캔버스 바로 아래에 A / B 자동이동 버튼 배치 (캔버스 가림 없음!) */}
          {currentViewRoom !== 'lobby' && myPlayer?.status === 'alive' && (
            <div className="w-full max-w-[1100px] mt-2.5 flex items-center gap-2.5 justify-center">
              <button
                onClick={() => handleSelectZoneAutoWalk('A')}
                disabled={gameState.quizPhase === 'locked' || gameState.quizPhase === 'revealed'}
                className={`flex-1 sm:flex-initial sm:min-w-[200px] px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm shadow-lg border-2 transition-all flex items-center justify-center gap-2 ${
                  myPlayer.selectedChoice === 'A'
                    ? 'bg-rose-600 text-white border-white scale-[1.02]'
                    : 'bg-rose-950/90 hover:bg-rose-800 text-rose-100 border-rose-500/60'
                }`}
              >
                <span className="w-6 h-6 rounded-lg bg-white text-rose-600 flex items-center justify-center font-black shrink-0">
                  A
                </span>
                <span className="whitespace-nowrap">A구역 자동이동</span>
              </button>

              <button
                onClick={() => handleSelectZoneAutoWalk('B')}
                disabled={gameState.quizPhase === 'locked' || gameState.quizPhase === 'revealed'}
                className={`flex-1 sm:flex-initial sm:min-w-[200px] px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm shadow-lg border-2 transition-all flex items-center justify-center gap-2 ${
                  myPlayer.selectedChoice === 'B'
                    ? 'bg-blue-600 text-white border-white scale-[1.02]'
                    : 'bg-blue-950/90 hover:bg-blue-800 text-blue-100 border-blue-500/60'
                }`}
              >
                <span className="w-6 h-6 rounded-lg bg-white text-blue-600 flex items-center justify-center font-black shrink-0">
                  B
                </span>
                <span className="whitespace-nowrap">B구역 자동이동</span>
              </button>
            </div>
          )}

          {/* ==========================================
              BOTTOM COMPACT BAR (참가자 본인 입장 후에만 표시 — 관리자 미리보기에서는 숨김)
          ========================================== */}
          {viewMode === 'player' && hasJoined && (
            <div className="w-full max-w-[1100px] mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-stone-900/90 border border-stone-800 p-2.5 sm:p-3 rounded-2xl">

              {/* 2) 로비 포털 원클릭 이동 & 감정표현 버튼 */}
              <div className="flex flex-col justify-between gap-2">
                <span className="text-xs font-bold text-stone-400">
                  빠른 출입문 이동 & 감정표현
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {currentViewRoom === 'lobby' ? (
                    <>
                      <button
                        onClick={() => handleWalkToPortal('music')}
                        className="flex-1 px-3 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-pink-200 text-xs font-bold"
                      >
                        🎵 음악 퀴즈방 문 앞 이동
                      </button>
                      <button
                        onClick={() => handleWalkToPortal('person')}
                        className="flex-1 px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-bold"
                      >
                        💡 상식·인물 퀴즈방 문 앞 이동
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handlePlayerReturnToLobby}
                      className="w-full px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold"
                    >
                      🎹 나만 음악실 로비로 돌아가기
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {['🎵', '❤️', '👏', '🙌', '✨'].map((emo) => (
                    <button
                      key={emo}
                      onClick={() => triggerEmote(emo)}
                      className="flex-1 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-base border border-stone-700 active:scale-95 transition"
                    >
                      {emo}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleCaptureGroupPhoto}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-xs font-extrabold flex items-center gap-1 whitespace-nowrap active:scale-95 transition"
                    title="전체 화면 단체 기념사진 찍기"
                  >
                    <Camera className="w-3.5 h-3.5 shrink-0" />
                    <span>기념사진</span>
                  </button>
                </div>
              </div>

              {/* 3) 내 닉네임(이름) 변경만 깔끔하게 제공 */}
              <form onSubmit={handleUpdateMyName} className="flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-7 h-7 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-center overflow-hidden">
                      <AvatarThumbnail avatarId={myAvatarId} size={36} />
                    </div>
                    <span className="text-xs font-bold text-stone-300">내 닉네임(이름)</span>
                  </div>
                  {myPhoneLast4 && (
                    <span className="text-[11px] text-amber-300 font-medium">
                      📱 뒷번호 {myPhoneLast4}
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={myNickname}
                    onChange={(e) => setMyNickname(e.target.value)}
                    placeholder="변경할 이름 입력"
                    maxLength={10}
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow active:scale-95 transition"
                  >
                    이름 변경
                  </button>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-[11px] text-stone-400 hover:text-rose-400 underline"
                  >
                    다른 사람으로 로그인 →
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* ==========================================
            RIGHT SIDEBAR PANEL (뷰 모드별 맞춤 제어판)
        ========================================== */}
        {viewMode === 'admin' && (
          <aside className="w-full lg:w-[450px] bg-stone-900 border border-stone-800 rounded-2xl p-4 flex flex-col gap-4 max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-1.5 min-w-0">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
                <h2 className="font-extrabold text-sm sm:text-base text-white whitespace-nowrap truncate">
                  사회자 컨트롤 콘솔 (/admin)
                </h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 whitespace-nowrap">
                  관리자 인증됨
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[11px] px-2.5 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-rose-300 border border-stone-700 font-bold whitespace-nowrap transition"
                >
                  로그아웃
                </button>
              </div>
            </div>

            {/* 1. 어드민 화면 전환, 행사장 스크린 새창 열기 및 퀴즈방 문 열기 */}
            <div className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800 space-y-3">
              <div className="space-y-2 pb-2.5 border-b border-stone-800/80">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-sky-300 whitespace-nowrap">
                    📺 행사장 대형 스크린 링크 (비로그인)
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (syncScreenWithAdmin && gameState.activeRoom !== adminViewRoom) {
                          broadcastState({ activeRoom: adminViewRoom });
                        }
                        const screenUrl = `${window.location.origin}${window.location.pathname}?mode=screen`;
                        window.open(screenUrl, '_blank', 'noopener');
                      }}
                      className="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[10px] font-bold whitespace-nowrap"
                    >
                      새 창 열기
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const screenUrl = `${window.location.origin}${window.location.pathname}?mode=screen`;
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(screenUrl).then(
                            () => alert(`행사장 스크린 주소를 복사했습니다!\n프로젝터 PC 브라우저에 붙여넣기 하세요:\n${screenUrl}`),
                            () => window.prompt('행사장 스크린 전용 주소를 복사하세요:', screenUrl)
                          );
                        } else {
                          window.prompt('행사장 스크린 전용 주소를 복사하세요:', screenUrl);
                        }
                      }}
                      className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-[10px] font-bold whitespace-nowrap"
                    >
                      주소 복사
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}?mode=screen` : '?mode=screen'}
                  onFocus={(e) => e.target.select()}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-[11px] text-sky-200 font-mono select-all"
                  aria-label="행사장 대형 스크린 전용 링크"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-bold text-amber-300 flex items-center gap-1 tracking-tight whitespace-nowrap">
                  <Eye className="w-3.5 h-3.5 shrink-0" /> 어드민 화면 전환 (내 화면만)
                </h3>
                <label className="flex items-center gap-1 text-[11px] tracking-tight text-stone-300 cursor-pointer whitespace-nowrap shrink-0">
                  <input
                    type="checkbox"
                    checked={syncScreenWithAdmin}
                    onChange={(e) => setSyncScreenWithAdmin(e.target.checked)}
                    className="rounded accent-sky-400"
                  />
                  <span>
                    스크린 연동 (송출:{gameState.activeRoom === 'music' ? '음악방' : gameState.activeRoom === 'person' ? '상식·인물방' : '로비'})
                  </span>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAdminSwitchScreen('lobby')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition ${
                    adminViewRoom === 'lobby'
                      ? 'bg-amber-400 text-stone-950 border-amber-200'
                      : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  🎹 로비 화면
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSwitchScreen('music')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition ${
                    adminViewRoom === 'music'
                      ? 'bg-pink-500 text-stone-950 border-pink-300'
                      : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  🎵 음악방 화면
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSwitchScreen('person')}
                  className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition ${
                    adminViewRoom === 'person'
                      ? 'bg-sky-400 text-stone-950 border-sky-200'
                      : 'bg-stone-900 text-stone-300 border-stone-700 hover:bg-stone-800'
                  }`}
                >
                  💡 상식·인물방
                </button>
              </div>

              <div className="pt-2 border-t border-stone-800/80 space-y-2">
                <h3 className="text-[11px] sm:text-xs font-bold text-amber-300 flex items-center gap-1 whitespace-nowrap">
                  <DoorOpen className="w-3.5 h-3.5 shrink-0" /> 출입문 개방 (단원들이 직접 걸어 들어옴)
                </h3>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => broadcastState({ openRoom: 'music' })}
                    className={`py-2 px-1 rounded-xl text-[10.5px] sm:text-[11px] tracking-tight font-bold border whitespace-nowrap transition ${
                      gameState.openRoom === 'music'
                        ? 'bg-pink-500 text-stone-950 border-pink-300'
                        : 'bg-stone-900 text-stone-300 border-stone-700'
                    }`}
                  >
                    🎵 음악방 문 열기
                  </button>
                  <button
                    onClick={() => broadcastState({ openRoom: 'person' })}
                    className={`py-2 px-1 rounded-xl text-[10.5px] sm:text-[11px] tracking-tight font-bold border whitespace-nowrap transition ${
                      gameState.openRoom === 'person'
                        ? 'bg-sky-400 text-stone-950 border-sky-200'
                        : 'bg-stone-900 text-stone-300 border-stone-700'
                    }`}
                  >
                    💡 상식·인물방 열기
                  </button>
                  <button
                    onClick={() => broadcastState({ openRoom: 'none' })}
                    className={`py-2 px-1 rounded-xl text-[10.5px] sm:text-[11px] tracking-tight font-bold border whitespace-nowrap transition ${
                      gameState.openRoom === 'none'
                        ? 'bg-stone-700 text-white border-stone-500'
                        : 'bg-stone-900 text-stone-400 border-stone-700'
                    }`}
                  >
                    🔒 문 닫기
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-800/80 space-y-1.5">
                <span className="text-[10px] text-stone-500 block">
                  ※ 아래는 전체 단원 일괄 이동(행사 마무리·비상용)입니다:
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => handleEnterQuizRoom('music')}
                    className="py-1.5 px-1 rounded-lg bg-pink-600/20 hover:bg-pink-600/40 border border-pink-500/30 text-pink-200 text-[10.5px] sm:text-[11px] tracking-tight font-bold whitespace-nowrap"
                  >
                    전체 음악방 이동
                  </button>
                  <button
                    onClick={() => handleEnterQuizRoom('person')}
                    className="py-1.5 px-1 rounded-lg bg-sky-600/20 hover:bg-sky-600/40 border border-sky-500/30 text-sky-200 text-[10.5px] sm:text-[11px] tracking-tight font-bold whitespace-nowrap"
                  >
                    전체 상식·인물방
                  </button>
                  <button
                    onClick={handleReturnToLobby}
                    className="py-1.5 px-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-200 text-[10.5px] sm:text-[11px] tracking-tight font-bold whitespace-nowrap"
                  >
                    전체 로비 모으기
                  </button>
                </div>
              </div>
            </div>

            {/* 2. 문제 선택 및 퀴즈 진행 제어 (수동/자동 모드) */}
            <div className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-bold text-amber-300 flex items-center gap-1 tracking-tight whitespace-nowrap">
                  <Play className="w-3.5 h-3.5 shrink-0" /> 2단계: 퀴즈 출제 및 바닥 추락 제어
                </h3>
                <label className="flex items-center gap-1 text-[11px] tracking-tight cursor-pointer whitespace-nowrap shrink-0">
                  <input
                    type="checkbox"
                    checked={gameState.autoMode}
                    onChange={(e) => broadcastState({ autoMode: e.target.checked })}
                    className="rounded accent-amber-500"
                  />
                  <span className="text-stone-300">타이머 후 자동 추락</span>
                </label>
              </div>

              {(() => {
                const roomFilteredQuizzes =
                  adminViewRoom === 'lobby'
                    ? quizzes
                    : quizzes.filter((q) => q.room === adminViewRoom);
                const selectedQuizId = roomFilteredQuizzes.some((q) => q.id === gameState.currentQuizId)
                  ? gameState.currentQuizId
                  : (roomFilteredQuizzes[0]?.id || gameState.currentQuizId);
                const formatQuizOption = (q) => (
                  <option key={q.id} value={q.id}>
                    [{q.room === 'music' ? '음악' : '상식·인물'}{q.isWarmup ? '·연습' : ''}] {q.room === 'music' ? `${q.id.toUpperCase()} (${q.optionA} vs ${q.optionB})` : q.title} (정답:{q.answer})
                  </option>
                );

                return (
                  <div className="flex items-center gap-1.5">
                    <select
                      value={selectedQuizId}
                      onChange={(e) => {
                        if (revealTimeoutRef.current) {
                          clearTimeout(revealTimeoutRef.current);
                          revealTimeoutRef.current = null;
                        }
                        revealTokenRef.current += 1;
                        const nextId = e.target.value;
                        const picked = quizzes.find((q) => q.id === nextId);
                        const nextDur = picked?.duration || 5;
                        if (picked) setQuestionDuration(nextDur);
                        setWinnerOverlayDismissed(false);
                        broadcastState({
                          currentQuizId: nextId,
                          quizPhase: 'waiting',
                          revealedAnswer: '',
                          timer: nextDur,
                          maxTimer: nextDur,
                          timerPaused: false,
                          trapdoorOpen: false,
                          trapdoorProgress: 0
                        });
                      }}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white"
                    >
                      {adminViewRoom === 'lobby' ? (
                        <>
                          <optgroup label="🎵 음악 퀴즈방">
                            {quizzes.filter((q) => q.room === 'music').map(formatQuizOption)}
                          </optgroup>
                          <optgroup label="💡 상식·인물 퀴즈방">
                            {quizzes.filter((q) => q.room === 'person').map(formatQuizOption)}
                          </optgroup>
                        </>
                      ) : (
                        roomFilteredQuizzes.map(formatQuizOption)
                      )}
                    </select>
                    {String(currentQuiz?.id || '').startsWith('q_') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomQuiz(currentQuiz.id)}
                        className="px-2.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 text-xs font-bold shrink-0 flex items-center gap-1 whitespace-nowrap"
                        title="선택된 추가 퀴즈를 목록에서 삭제합니다"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>삭제</span>
                      </button>
                    )}
                  </div>
                );
              })()}

              {currentQuiz?.isWarmup && (
                <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 text-[11px] font-semibold">
                  ⚠️ 사전연습 문제: 점수가 오르지 않으며, 탈락해도 유령이 되지 않고 2.6초 후 자동 부활합니다. (유령 탈락은 Q1~ 본 문제에서 적용!)
                </div>
              )}

              {/* 타이머 시간 설정 & 실시간 조절 바 */}
              <div className="p-2.5 rounded-xl bg-stone-900/90 border border-stone-800 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-amber-300 whitespace-nowrap">
                    ⏱️ 타이머 설정 {gameState.quizPhase === 'question' ? `(남은시간 ${gameState.timer}초)` : `(기본 ${questionDuration}초)`}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {[5, 10, 15, 20].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setQuestionDuration(sec);
                          if (gameState.quizPhase !== 'question') {
                            broadcastState({ timer: sec, maxTimer: sec });
                          }
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                          questionDuration === sec
                            ? 'bg-amber-500 text-stone-950 border-amber-300'
                            : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                        }`}
                      >
                        {sec}초
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAdjustTimer(-5)}
                    className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-bold"
                  >
                    -5초
                  </button>
                  <input
                    type="number"
                    min="3"
                    max="180"
                    value={gameState.quizPhase === 'question' ? gameState.timer : questionDuration}
                    onChange={(e) => {
                      const v = Math.max(3, Math.min(180, Number(e.target.value) || 5));
                      if (gameState.quizPhase === 'question') {
                        broadcastState({ timer: v, maxTimer: Math.max(gameState.maxTimer || 5, v) });
                      } else {
                        setQuestionDuration(v);
                        broadcastState({ timer: v, maxTimer: v });
                      }
                    }}
                    className="w-14 px-1.5 py-1 rounded-lg bg-stone-950 border border-stone-700 text-center text-xs font-bold text-amber-300"
                    aria-label="타이머 초 설정"
                  />
                  <button
                    type="button"
                    onClick={() => handleAdjustTimer(5)}
                    className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[11px] font-bold"
                  >
                    +5초
                  </button>
                  {gameState.quizPhase === 'question' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAdjustTimer(10)}
                        className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-[11px] font-bold"
                      >
                        +10초
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleTimerPause}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                          gameState.timerPaused
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                        }`}
                      >
                        {gameState.timerPaused ? '▶️ 재개' : '⏸️ 정지'}
                      </button>
                      <button
                        type="button"
                        onClick={handleForceLockTimer}
                        className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 text-[11px] font-bold"
                      >
                        ⏹️ 즉시마감
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleStartQuestion(gameState.currentQuizId)}
                  className="py-2.5 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold text-[11px] flex items-center justify-center gap-1 whitespace-nowrap shadow"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" />
                  <span>문제 시작 (타이머)</span>
                </button>
                <button
                  onClick={executeRevealAndEliminate}
                  className="py-2.5 px-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px] flex items-center justify-center gap-1 whitespace-nowrap shadow"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>정답 공개 & 바닥 추락!</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {currentQuiz?.room === 'music' && (
                  <button
                    onClick={() => soundFX.playSampleMelody(currentQuiz.melodyId || 'good_day')}
                    className="py-2 px-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-[10.5px] tracking-tight font-bold flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Radio className="w-3.5 h-3.5 shrink-0" />
                    <span>전주 멜로디</span>
                  </button>
                )}
                <button
                  onClick={handleToggleCurrentQuizAnswer}
                  className="py-2 px-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[10.5px] tracking-tight font-bold flex items-center justify-center gap-1 whitespace-nowrap"
                  title="현재 문제의 정답을 A ↔ B로 즉시 전환합니다"
                >
                  <span>정답 전환 ({currentQuiz?.answer})</span>
                </button>
                <button
                  onClick={() => {
                    if (revealTimeoutRef.current) {
                      clearTimeout(revealTimeoutRef.current);
                      revealTimeoutRef.current = null;
                    }
                    revealTokenRef.current += 1;
                    soundFX.playSelect();
                    broadcastState({
                      quizPhase: 'waiting',
                      revealedAnswer: '',
                      timer: questionDuration,
                      maxTimer: questionDuration,
                      timerPaused: false,
                      trapdoorOpen: false,
                      trapdoorProgress: 0
                    });
                  }}
                  className="py-2 px-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-200 text-[10.5px] tracking-tight font-bold flex items-center justify-center gap-1 whitespace-nowrap"
                  title="열린 바닥을 닫고 문제 대기 상태로 초기화합니다"
                >
                  <span>🧱 바닥 초기화</span>
                </button>
                <button
                  onClick={handleReviveAllInRoom}
                  className="py-2 px-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10.5px] tracking-tight font-bold flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>전원 부활</span>
                </button>
              </div>
            </div>

            {/* 2-1. 단원별 수동 즉시 탈락(바닥 추락) / 부활 및 점수 제어판 */}
            <div className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] sm:text-xs font-bold text-rose-300 flex items-center gap-1 whitespace-nowrap">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> 단원 개별 추락 / 점수 제어
                </h3>
                <button
                  onClick={handleResetAllScores}
                  className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-200 text-[10px] font-bold whitespace-nowrap shrink-0 transition"
                  title="모든 참가자의 점수를 0점으로 초기화합니다"
                >
                  🔄 전체 점수 초기화
                </button>
              </div>
              <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                {players.map((p) => {
                  const isAlive = p.status === 'alive' || p.status === 'cheering';
                  return (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          title={presenceMap[p.id] ? '실시간 연결중' : '미접속/대기(종료됨)'}
                          className="text-[9px] shrink-0"
                        >
                          {p.isBot ? '🤖' : presenceMap[p.id] ? '🟢' : '⚪'}
                        </span>
                        <span className="font-bold text-stone-200 truncate">
                          {p.status === 'spectator' ? `👻 ${p.nickname}` : p.nickname}
                        </span>
                        <span className="text-[10px] px-1 py-0.5 rounded bg-stone-800 text-stone-300 shrink-0">
                          {p.room === 'music' ? '음악방' : p.room === 'person' ? '상식·인물방' : '로비'}
                        </span>
                        <span className="text-[10px] text-stone-400 shrink-0">
                          ({p.selectedChoice ? `${p.selectedChoice}구역` : '미선택'})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleUpdatePlayerScore(p.id, (p.score || 0) - 10)}
                          className="px-1.5 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-[10px] font-bold"
                          title="10점 차감"
                        >
                          -10
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={p.score ?? 0}
                          onChange={(e) => handleUpdatePlayerScore(p.id, e.target.value)}
                          className="w-12 px-1 py-0.5 rounded bg-stone-950 border border-stone-700 text-center text-[11px] font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                          aria-label={`${p.nickname} 점수`}
                        />
                        <button
                          onClick={() => handleUpdatePlayerScore(p.id, (p.score || 0) + 10)}
                          className="px-1.5 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-amber-300 text-[10px] font-bold"
                          title="10점 추가"
                        >
                          +10
                        </button>
                        <button
                          onClick={() => handleTogglePlayerEliminate(p.id)}
                          className={`ml-1 px-2 py-1 rounded-md font-bold text-[10px] transition ${
                            isAlive
                              ? 'bg-rose-600 hover:bg-rose-500 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          {isAlive ? '💥 추락' : '✨ 부활'}
                        </button>
                        {p.id !== myId && (
                          <button
                            onClick={() => handleKickPlayer(p.id, p.nickname)}
                            className="px-2 py-1 rounded-md bg-stone-800 hover:bg-rose-900/60 text-stone-300 hover:text-rose-200 border border-stone-700 text-[10px] font-bold transition"
                            title="해당 단원을 강제 로그아웃시키고 목록에서 제거합니다"
                          >
                            강제 로그아웃
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. 음악실 칠판/공지사항 문구 및 AI 단원 봇 제어 */}
            <div className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-bold text-amber-300 tracking-tight whitespace-nowrap">
                  3단계: AI 시뮬레이션 & 공지사항
                </h3>
                <button
                  onClick={() => {
                    const next = !botsEnabled;
                    soundFX.playSelect();
                    if (next) {
                      const bots = createInitialBots(adminViewRoom).map((b) => ({
                        ...b,
                        lastActive: Date.now()
                      }));
                      broadcastState({ botsEnabled: true, botHostSessionId: sessionIdRef.current });
                      commitPlayers((curr) => {
                        const map = new Map(curr.map((p) => [p.id, p]));
                        bots.forEach((b) => {
                          remotePlayersMapRef.current.set(b.id, b);
                          map.set(b.id, b);
                        });
                        return Array.from(map.values());
                      });
                      if (db && user) {
                        const botBatch = {};
                        bots.forEach((b) => {
                          botBatch[b.id] = b;
                        });
                        update(ref(db, 'hanwoori_party_players'), botBatch).catch((err) =>
                          console.warn('Bot spawn RTDB error:', err)
                        );
                      }
                    } else {
                      broadcastState({ botsEnabled: false, botHostSessionId: '' });
                      const deleteBatch = {};
                      for (const [docId, rp] of remotePlayersMapRef.current.entries()) {
                        if (rp.isBot || docId.startsWith('bot_')) {
                          deleteBatch[docId] = null;
                          remotePlayersMapRef.current.delete(docId);
                        }
                      }
                      playersRef.current.forEach((p) => {
                        if (p.isBot && p.id) deleteBatch[p.id] = null;
                      });
                      commitPlayers((curr) => curr.filter((p) => !p.isBot));
                      if (db && user && Object.keys(deleteBatch).length > 0) {
                        update(ref(db, 'hanwoori_party_players'), deleteBatch).catch((err) =>
                          console.warn('Bot remove RTDB error:', err)
                        );
                      }
                    }
                  }}
                  className={`px-2 py-1 rounded-lg text-[10.5px] tracking-tight font-bold whitespace-nowrap shrink-0 ${
                    botsEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-stone-800 text-stone-400'
                  }`}
                >
                  {botsEnabled ? '🤖 AI 단원 활성중' : '🤖 AI 단원 소환 (꺼짐)'}
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={gameState.noticeText.replace(/\n/g, ' ')}
                  onChange={(e) => broadcastState({ noticeText: e.target.value })}
                  placeholder="우하단 공지사항 보드 문구"
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-white"
                />
              </div>
            </div>

            {/* 4. 새 문제 직접 등록 폼 */}
            <form onSubmit={handleAddQuiz} className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800 space-y-2">
              <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1 whitespace-nowrap">
                <Plus className="w-4 h-4 shrink-0" /> 새 퀴즈 문제 추가
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={newQuizForm.room}
                  onChange={(e) => setNewQuizForm({ ...newQuizForm, room: e.target.value })}
                  className="px-2 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs"
                >
                  <option value="music">🎵 음악 퀴즈방</option>
                  <option value="person">💡 상식·인물 퀴즈방</option>
                </select>
                <select
                  value={newQuizForm.answer}
                  onChange={(e) => setNewQuizForm({ ...newQuizForm, answer: e.target.value })}
                  className="px-2 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs"
                >
                  <option value="A">정답: A 구역</option>
                  <option value="B">정답: B 구역</option>
                </select>
                <div className="flex items-center gap-1 bg-stone-900 border border-stone-700 rounded-lg px-2">
                  <input
                    type="number"
                    min="3"
                    max="180"
                    value={newQuizForm.duration}
                    onChange={(e) => setNewQuizForm({ ...newQuizForm, duration: Math.max(3, Math.min(180, Number(e.target.value) || 5)) })}
                    className="w-full bg-transparent text-xs text-amber-300 font-bold text-center focus:outline-none"
                    aria-label="새 문제 제한시간"
                  />
                  <span className="text-[10px] text-stone-400 shrink-0">초</span>
                </div>
              </div>
              <input
                type="text"
                value={newQuizForm.title}
                onChange={(e) => setNewQuizForm({ ...newQuizForm, title: e.target.value })}
                placeholder="문제 제목 입력"
                className="w-full px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={newQuizForm.optionA}
                  onChange={(e) => setNewQuizForm({ ...newQuizForm, optionA: e.target.value })}
                  placeholder="보기 A 입력"
                  className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs"
                />
                <input
                  type="text"
                  value={newQuizForm.optionB}
                  onChange={(e) => setNewQuizForm({ ...newQuizForm, optionB: e.target.value })}
                  placeholder="보기 B 입력"
                  className="px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs"
              >
                문제 목록에 추가하기
              </button>
            </form>
          </aside>
        )}


      </main>

      {/* ==========================================
          MODAL 0: 본인 이름-휴대폰 뒷번호 파티 로그인 모달 (관리자 프리뷰/스크린 제외)
      ========================================== */}
      {!isAdminSession && !hasJoined && viewMode === 'player' && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-stone-900 border-2 border-amber-500/50 rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl relative">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center shadow-lg">
                <Music className="w-8 h-8 text-stone-950" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-amber-100 tracking-tight">
                삼성 한우리 합창단 20기
              </h2>
              <p className="text-xs sm:text-sm text-amber-300 font-bold">
                🐟 방어 · 연어 · 석화 모임 🦪
              </p>
              <p className="text-[11px] text-stone-400">
                본인 이름과 휴대폰 뒷번호 4자리를 입력하고 입장해주세요.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300">
                    1. 본인 이름 (직접 입력)
                  </label>
                  <span className="text-[10px] text-stone-400">한우리 20기 단원</span>
                </div>

                <input
                  type="text"
                  required
                  value={userNameInput}
                  onChange={(e) => setUserNameInput(e.target.value)}
                  placeholder="본인 성함을 직접 입력하세요 (예: 최예진)"
                  maxLength={10}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-sm text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300">
                    2. 휴대폰 뒷번호 (4자리)
                  </label>
                </div>
                <input
                  type="tel"
                  required
                  value={phoneLast4Input}
                  onChange={(e) => setPhoneLast4Input(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="본인 휴대폰 뒷번호 4자리 (예: 9908)"
                  maxLength={4}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-sm text-white tracking-widest placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-stone-500">
                  * 등록된 20기 단원 명단과 대조하여 본인 확인 및 점수가 저장됩니다.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300">
                    3. 내 캐릭터 아바타 선택
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const randomIdx = Math.floor(Math.random() * AVATAR_PRESETS.length);
                      setLoginAvatarId(AVATAR_PRESETS[randomIdx].id);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 text-[11px] font-bold transition active:scale-95 cursor-pointer"
                  >
                    🎲 랜덤으로 뽑기
                  </button>
                </div>

                {/* 선택된 아바타 실물 하이라이트 미리보기 */}
                <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-stone-950 border border-amber-500/40">
                  <div className="w-16 h-16 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
                    <AvatarThumbnail avatarId={loginAvatarId} size={64} />
                  </div>
                  <div className="flex-1 text-xs">
                    <div className="font-bold text-amber-200 text-sm flex items-center gap-1.5">
                      <span>{AVATAR_PRESETS.find((a) => a.id === loginAvatarId)?.name}</span>
                      <span className="text-[10px] font-normal text-stone-400 bg-stone-800 px-1.5 py-0.5 rounded">선택됨</span>
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      랜덤 버튼을 누르거나 아래 목록에서 원하는 캐릭터를 터치해 고를 수 있습니다!
                    </p>
                  </div>
                </div>

                {/* 아바타 19종 실물 그리드 (실제 게임 화면 캐릭터 렌더링) */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1.5 bg-stone-950 rounded-2xl border border-stone-800">
                  {AVATAR_PRESETS.map((av) => {
                    const isSelected = loginAvatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setLoginAvatarId(av.id)}
                        className={`p-1.5 rounded-xl text-center transition border flex flex-col items-center justify-center ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50 shadow-md scale-95'
                            : 'bg-stone-900/90 hover:bg-stone-800 border-stone-800 text-stone-300'
                        }`}
                      >
                        <AvatarThumbnail avatarId={av.id} size={48} />
                        <div className={`truncate text-[10px] mt-0.5 w-full font-bold ${isSelected ? 'text-amber-300' : 'text-stone-300'}`}>
                          {av.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-500 text-stone-950 font-black text-sm sm:text-base shadow-xl hover:brightness-110 active:scale-95 transition"
              >
                🎹 파티 입장하기
              </button>
              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setViewMode('screen')}
                  className="text-[11px] text-stone-500 hover:text-sky-300 underline transition"
                >
                  📺 행사장 대형 스크린(프로젝터) 화면으로 전환 →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL 2: 전체 누적 점수 및 종합 순위표
      ========================================== */}
      {showLeaderboardModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-stone-900 border border-stone-700 rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h2 className="text-lg font-extrabold text-amber-300 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                한우리 합창단 20기 방어·연어·석화 모임 종합 순위표
              </h2>
              <button
                onClick={() => setShowLeaderboardModal(false)}
                className="text-stone-400 hover:text-white text-sm font-bold"
              >
                닫기 ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {sortedLeaderboard.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs border ${
                    p.id === myId
                      ? 'bg-amber-500/20 border-amber-400 text-white font-bold'
                      : 'bg-stone-950 border-stone-800 text-stone-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-black ${
                        idx === 0
                          ? 'bg-amber-400 text-stone-950'
                          : idx === 1
                          ? 'bg-stone-300 text-stone-950'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-800 text-stone-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-sm flex items-center gap-1.5">
                        <span>{p.nickname}</span>
                        {p.id === myId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                            나 (Me)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        정답 {p.correctCount}회 · 우승 {p.wins}회 · 참가 {p.gamesPlayed}게임
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-emerald-400">{p.score}점</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* ==========================================
          MODAL 3: 전체 화면 단체 기념사진 미리보기 및 저장 (iOS & Android 대응)
      ========================================== */}
      {photoModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-stone-900 border-2 border-emerald-400/50 rounded-3xl max-w-3xl w-full p-4 sm:p-6 space-y-4 max-h-[92vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Camera className="w-5 h-5 text-emerald-400 shrink-0" />
                <h2 className="text-base sm:text-lg font-extrabold text-amber-200 truncate">
                  📸 한우리 20기 방어·연어·석화 모임 기념사진 ({photoModal.playerCount}명)
                </h2>
              </div>
              <button
                type="button"
                onClick={closePhotoModal}
                className="text-stone-400 hover:text-white text-sm font-bold shrink-0"
              >
                닫기 ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-3">
              <div className="rounded-2xl overflow-hidden border border-stone-700 bg-stone-950 shadow-inner">
                <img
                  src={photoModal.dataUrl}
                  alt="삼성 한우리 합창단 20기 방어·연어·석화 모임 단체 기념사진"
                  style={{ WebkitTouchCallout: 'default' }}
                  className="w-full h-auto block"
                />
              </div>

              <p className="text-[11px] sm:text-xs text-stone-300 bg-stone-950/90 border border-stone-800 rounded-xl px-3 py-2 leading-relaxed">
                📱 <b className="text-amber-300">아이폰:</b> 아래 <b>[아이폰 사진 앱에 저장 (공유)]</b>를 누른 뒤 <b>'이미지 저장'</b>을 선택하거나, 위 사진을 <b>손가락으로 꾹 눌러 '사진 앱에 저장'</b>을 선택하세요.<br />
                🤖 <b className="text-emerald-300">안드로이드 · PC:</b> <b>[사진 다운로드]</b>를 누르면 갤러리/다운로드 폴더에 바로 저장됩니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {photoModal.canShareFiles && (
                <button
                  type="button"
                  onClick={handleShareSavePhoto}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-stone-950 font-extrabold text-xs sm:text-sm shadow-lg hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>아이폰 사진 앱에 저장 (공유)</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPhoto}
                className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm shadow-lg hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  photoModal.canShareFiles
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-gradient-to-r from-emerald-400 to-teal-500 text-stone-950'
                }`}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>사진 다운로드</span>
              </button>
              <button
                type="button"
                onClick={closePhotoModal}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs sm:text-sm font-bold whitespace-nowrap"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
