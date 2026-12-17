// Class of 2026 toppers. Images are hosted on Cloudinary (folder: seagull/toppers-2026).
// To add a student: upload the banner there and append one entry below.

const CDN = 'https://res.cloudinary.com/dewpzsbeb/image/upload';

export const TOPPERS_2026 = [
  {
    id: 'neeraj-dalvi',
    name: 'Neeraj Dalvi',
    exam: 'MHT-CET 2026',
    score: '98.98',
    stream: 'Engineering',
    course: 'Computer Engineering',
    college: 'VIT Pune',
    banner: `${CDN}/v1797480462/seagull/toppers-2026/banner-neeraj-dalvi.jpg`,
    portrait: null,
  },
  {
    id: 'amit-shinde-mbbs',
    name: 'Amit Shinde',
    exam: 'NEET 2026 · MHT-CET 98.86 · HSC 91.17%',
    score: 'MBBS',
    stream: 'Medical',
    course: 'MBBS',
    college: 'Government College, Ambajogai',
    banner: `${CDN}/v1797480473/seagull/toppers-2026/banner-amit-shinde-mbbs.jpg`,
    portrait: null,
  },
  {
    id: 'akansha-swami',
    name: 'Akanksha Swami',
    exam: 'MHT-CET 2026',
    score: '97.94',
    stream: 'Nursing',
    course: 'Nursing',
    college: 'Government Nursing College, Baramati',
    banner: `${CDN}/v1797480477/seagull/toppers-2026/banner-akansha-swami.jpg`,
    portrait: `${CDN}/v1797480482/seagull/toppers-2026/portrait-akansha-swami.jpg`,
  },
  {
    id: 'trupti-karanjekar',
    name: 'Trupti Karanjekar',
    exam: 'MHT-CET 2026',
    score: '96.67',
    stream: 'Engineering',
    course: 'Mechanical Engineering',
    college: 'VIT Pune',
    banner: `${CDN}/v1797480470/seagull/toppers-2026/banner-trupti-karanjekar.jpg`,
    portrait: `${CDN}/v1797480480/seagull/toppers-2026/portrait-trupti-karanjekar.jpg`,
  },
  {
    id: 'shravani-natekar',
    name: 'Shravani Natekar',
    exam: 'MHT-CET 2026',
    score: '95.70',
    stream: 'Engineering',
    course: 'Computer Engineering',
    college: 'MIT Alandi',
    banner: `${CDN}/v1797480467/seagull/toppers-2026/banner-shravani-natekar.jpg`,
    portrait: null,
  },
];

export const TOPPER_STREAMS = ['All', 'Engineering', 'Medical', 'Nursing'];

// Cloudinary delivery helper: auto format/quality + width (keeps mobile loads light).
export const cld = (url, width) =>
  url ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`) : url;

// Same template the 2025 student photos use (see Achievements.jsx): square, face-aware
// crop via g_auto. A trailing scale step keeps the delivered file small.
export const cldPortrait = (url, width = 700) =>
  url
    ? url.replace(
        '/upload/',
        `/upload/e_background_removal/c_crop,w_1000,h_1000,ar_1:1,g_auto,f_png/c_scale,w_${width}/f_auto,q_auto/`
      )
    : url;
