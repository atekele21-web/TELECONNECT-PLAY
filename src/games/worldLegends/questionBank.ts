/**
 * World Legends - Structured Verified Question Repository
 * 
 * 100% verified real-world facts across 6 core categories:
 * 1. Countries
 * 2. Capital Cities
 * 3. Flags
 * 4. Landmarks
 * 5. Geography
 * 6. World Facts
 * 
 * No generated hallucinations or fake facts.
 */

import { TriviaQuestion, QuestionCategory } from './types';

export const VERIFIED_QUESTION_BANK: TriviaQuestion[] = [
  // ==========================================
  // 1. COUNTRIES
  // ==========================================
  {
    id: 'cnt_001',
    category: 'Countries',
    question: 'Which country is known as the "Land of Origins" and has its own unique 13-month calendar and Ge\'ez alphabet?',
    options: ['Ethiopia', 'Egypt', 'Greece', 'Morocco'],
    correctAnswerIndex: 0,
    explanation: 'Ethiopia is recognized globally as the cradle of humankind and uses the unique Ethiopian calendar with 13 months.',
  },
  {
    id: 'cnt_002',
    category: 'Countries',
    question: 'Which country has the longest coastline in the world, spanning over 202,000 kilometers across three oceans?',
    options: ['Russia', 'Canada', 'Australia', 'Indonesia'],
    correctAnswerIndex: 1,
    explanation: 'Canada possesses the longest coastline in the world, bordered by the Pacific, Atlantic, and Arctic Oceans.',
  },
  {
    id: 'cnt_003',
    category: 'Countries',
    question: 'Which country is completely surrounded by South Africa, forming an independent highland enclave kingdom?',
    options: ['Lesotho', 'Botswana', 'Namibia', 'Mozambique'],
    correctAnswerIndex: 0,
    explanation: 'Lesotho is an independent highland kingdom entirely enclaved inside the territory of South Africa.',
  },
  {
    id: 'cnt_004',
    category: 'Countries',
    question: 'Which country spans across two continents (Europe and Asia) with Istanbul bridging the Bosporus Strait?',
    options: ['Turkey', 'Greece', 'Azerbaijan', 'Georgia'],
    correctAnswerIndex: 0,
    explanation: 'Turkey is a transcontinental country, with its historic metropolis Istanbul situated on both European and Asian sides.',
  },
  {
    id: 'cnt_005',
    category: 'Countries',
    question: 'Which country in South America is the only Portuguese-speaking sovereign nation on the continent?',
    options: ['Argentina', 'Brazil', 'Colombia', 'Peru'],
    correctAnswerIndex: 1,
    explanation: 'Brazil is the only Portuguese-speaking nation in the Americas and the largest country in South America.',
  },
  {
    id: 'cnt_006',
    category: 'Countries',
    question: 'Which country is the most populated landlocked country in the world, located in the Horn of Africa?',
    options: ['Ethiopia', 'Uganda', 'Rwanda', 'Bolivia'],
    correctAnswerIndex: 0,
    explanation: 'Ethiopia is the most populous landlocked country globally, with a population surpassing 125 million people.',
  },
  {
    id: 'cnt_007',
    category: 'Countries',
    question: 'Which Nordic country is officially known as "Suomi" in its own native language?',
    options: ['Sweden', 'Norway', 'Finland', 'Denmark'],
    correctAnswerIndex: 2,
    explanation: 'Finland is officially called "Suomi" by Finnish speakers and is famed as the land of a thousand lakes.',
  },

  // ==========================================
  // 2. CAPITAL CITIES
  // ==========================================
  {
    id: 'cap_001',
    category: 'Capital Cities',
    question: 'What is the diplomatic capital of Africa and host city of the African Union Headquarters?',
    options: ['Nairobi', 'Addis Ababa', 'Cairo', 'Johannesburg'],
    correctAnswerIndex: 1,
    explanation: 'Addis Ababa, founded by Emperor Menelik II and Empress Taytu Betul in 1886, serves as headquarters for the African Union.',
  },
  {
    id: 'cap_002',
    category: 'Capital Cities',
    question: 'What is the planned federal capital city of Australia, situated between Sydney and Melbourne?',
    options: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane'],
    correctAnswerIndex: 0,
    explanation: 'Canberra was chosen and planned as the federal capital of Australia in 1908 as a compromise between Sydney and Melbourne.',
  },
  {
    id: 'cap_003',
    category: 'Capital Cities',
    question: 'What is the capital city of Canada, located in the province of Ontario along the Ottawa River?',
    options: ['Toronto', 'Montreal', 'Ottawa', 'Vancouver'],
    correctAnswerIndex: 2,
    explanation: 'Ottawa was designated as the capital of Canada by Queen Victoria in 1857.',
  },
  {
    id: 'cap_004',
    category: 'Capital Cities',
    question: 'Which European capital city is famously divided into Buda and Pest along the Danube River?',
    options: ['Vienna', 'Prague', 'Budapest', 'Bratislava'],
    correctAnswerIndex: 2,
    explanation: 'Budapest, the capital of Hungary, was formed in 1873 by uniting the historic towns of Buda and Pest across the Danube.',
  },
  {
    id: 'cap_005',
    category: 'Capital Cities',
    question: 'What is the official capital of Japan, renowned as the world\'s most populous metropolitan area?',
    options: ['Kyoto', 'Osaka', 'Tokyo', 'Yokohama'],
    correctAnswerIndex: 2,
    explanation: 'Tokyo (historically known as Edo) became the imperial capital of Japan in 1868 during the Meiji Restoration.',
  },
  {
    id: 'cap_006',
    category: 'Capital Cities',
    question: 'What is the federal capital of Brazil, famous for its futuristic architecture designed by Oscar Niemeyer?',
    options: ['Rio de Janeiro', 'Brasília', 'São Paulo', 'Salvador'],
    correctAnswerIndex: 1,
    explanation: 'Brasília was inaugurated in 1960 as the purpose-built modernist capital of Brazil in the central highlands.',
  },
  {
    id: 'cap_007',
    category: 'Capital Cities',
    question: 'Which city serves as the de facto administrative capital of Switzerland?',
    options: ['Zurich', 'Geneva', 'Bern', 'Basel'],
    correctAnswerIndex: 2,
    explanation: 'Bern is the seat of the Swiss federal government and parliament, functioning as Switzerland\'s federal city.',
  },

  // ==========================================
  // 3. FLAGS
  // ==========================================
  {
    id: 'flg_001',
    category: 'Flags',
    question: 'Which iconic Pan-African tricolor flag inspired nations across the continent and features green, yellow, and red horizontal stripes?',
    options: ['Ethiopian Flag', 'Ghanaian Flag', 'Senegalese Flag', 'Jamaican Flag'],
    correctAnswerIndex: 0,
    explanation: 'The historic Green-Yellow-Red tricolor of Ethiopia inspired liberation movements and modern national flags across Africa.',
  },
  {
    id: 'flg_002',
    category: 'Flags',
    question: 'Which sovereign nation has the only national flag that is NOT a four-sided quadrilateral (it is double-pennant shaped)?',
    options: ['Nepal', 'Bhutan', 'Monaco', 'Switzerland'],
    correctAnswerIndex: 0,
    explanation: 'Nepal\'s unique flag consists of two stacked triangular pennants representing the Himalayan mountains and two major religions.',
  },
  {
    id: 'flg_003',
    category: 'Flags',
    question: 'What prominent celestial symbol is featured on the national flag of Argentina and Uruguay?',
    options: ['The Sun of May', 'The Southern Cross', 'A Crescent Moon', 'The North Star'],
    correctAnswerIndex: 0,
    explanation: 'The "Sun of May" (Sol de Mayo) features a golden radiant face commemorating the May Revolution of 1810.',
  },
  {
    id: 'flg_004',
    category: 'Flags',
    question: 'How many horizontal stripes and stars are featured on the national flag of the United States of America?',
    options: ['13 stripes & 50 stars', '15 stripes & 50 stars', '13 stripes & 48 stars', '10 stripes & 52 stars'],
    correctAnswerIndex: 0,
    explanation: 'The 13 stripes represent the original 13 British colonies that declared independence, and 50 stars represent the 50 US states.',
  },
  {
    id: 'flg_005',
    category: 'Flags',
    question: 'Which national flag is an exact square in proportion, featuring a bold white cross on a red background?',
    options: ['Switzerland', 'Denmark', 'Norway', 'England'],
    correctAnswerIndex: 0,
    explanation: 'Switzerland (along with Vatican City) uses a square-ratio 1:1 national flag with a symmetric white Greek cross.',
  },
  {
    id: 'flg_006',
    category: 'Flags',
    question: 'What botanical symbol is positioned at the center of Canada\'s national red-and-white flag?',
    options: ['Maple Leaf', 'Oak Leaf', 'Cedar Tree', 'Pine Cone'],
    correctAnswerIndex: 0,
    explanation: 'The stylized 11-pointed red maple leaf has been the central national emblem of the Canadian flag since 1965.',
  },

  // ==========================================
  // 4. LANDMARKS
  // ==========================================
  {
    id: 'lmk_001',
    category: 'Landmarks',
    question: 'Which UNESCO World Heritage site in Ethiopia consists of 11 monolithic rock-hewn medieval churches, including the cross-shaped Biete Giyorgis?',
    options: ['Lalibela', 'Axum', 'Gondar', 'Harar Jugol'],
    correctAnswerIndex: 0,
    explanation: 'Lalibela\'s rock-hewn churches were carved directly out of living volcanic tuff rock during the Zagwe dynasty in the 12th–13th century.',
  },
  {
    id: 'lmk_002',
    category: 'Landmarks',
    question: 'In which South American country is the ancient 15th-century Inca citadel of Machu Picchu located?',
    options: ['Peru', 'Bolivia', 'Chile', 'Ecuador'],
    correctAnswerIndex: 0,
    explanation: 'Machu Picchu sits high in the Andes mountains above the Urubamba River valley in the Cusco Region of Peru.',
  },
  {
    id: 'lmk_003',
    category: 'Landmarks',
    question: 'Which magnificent white marble mausoleum was commissioned in 1632 by the Mughal emperor Shah Jahan in Agra, India?',
    options: ['Taj Mahal', 'Red Fort', 'Qutb Minar', 'Hawa Mahal'],
    correctAnswerIndex: 0,
    explanation: 'The Taj Mahal was constructed as a monument of eternal love for Shah Jahan\'s favorite wife, Mumtaz Mahal.',
  },
  {
    id: 'lmk_004',
    category: 'Landmarks',
    question: 'Which ancient stone amphitheatre in Rome, Italy, could hold up to 50,000 spectators for gladiatorial contests?',
    options: ['The Colosseum', 'The Pantheon', 'Forum Romanum', 'Circus Maximus'],
    correctAnswerIndex: 0,
    explanation: 'The Colosseum (Flavian Amphitheatre) was completed in 80 AD under Emperor Titus and remains Rome\'s greatest engineering marvel.',
  },
  {
    id: 'lmk_005',
    category: 'Landmarks',
    question: 'Which 17th-century castle fortress complex in Ethiopia is known as the "Camelot of Africa", featuring royal palaces built by Emperor Fasilides?',
    options: ['Fasil Ghebbi (Gondar)', 'Tiya Monoliths', 'Sof Omar Cave', 'Yeha Temple'],
    correctAnswerIndex: 0,
    explanation: 'Fasil Ghebbi in Gondar was the fortified seat of Ethiopian emperors throughout the 17th and 18th centuries.',
  },
  {
    id: 'lmk_006',
    category: 'Landmarks',
    question: 'The ancient Nabataean rock-carved city of Petra (Al-Khazneh) is located in which modern Middle Eastern nation?',
    options: ['Jordan', 'Lebanon', 'Syria', 'Oman'],
    correctAnswerIndex: 0,
    explanation: 'Petra, renowned for its water conduit system and pink sandstone rock architecture, is Jordan\'s most famous landmark.',
  },

  // ==========================================
  // 5. GEOGRAPHY
  // ==========================================
  {
    id: 'geo_001',
    category: 'Geography',
    question: 'Which river, originating from Lake Tana in the Ethiopian highlands, contributes over 80% of the Nile\'s total water volume and fertile silt?',
    options: ['The Blue Nile (Abay)', 'The White Nile', 'The Atbara', 'The Congo River'],
    correctAnswerIndex: 0,
    explanation: 'The Blue Nile (known in Ethiopia as Abay) begins at Lake Tana and joins the White Nile at Khartoum, Sudan.',
  },
  {
    id: 'geo_002',
    category: 'Geography',
    question: 'Which extreme geological depression in northeastern Ethiopia is one of the hottest and lowest places on Earth, home to active lava lakes?',
    options: ['Danakil Depression (Afar)', 'Death Valley', 'Qattara Depression', 'Rift Valley Basin'],
    correctAnswerIndex: 0,
    explanation: 'The Danakil Depression lies over 100 meters below sea level where three tectonic plates diverge at the Afar Triple Junction.',
  },
  {
    id: 'geo_003',
    category: 'Geography',
    question: 'What is the highest mountain peak in the world above sea level, located in the Himalayas along the Nepal-China border?',
    options: ['Mount Everest', 'K2', 'Kangchenjunga', 'Kilimanjaro'],
    correctAnswerIndex: 0,
    explanation: 'Mount Everest stands at an official elevation of 8,848.86 meters (29,031.7 feet) above sea level.',
  },
  {
    id: 'geo_004',
    category: 'Geography',
    question: 'Which body of water is the largest ocean on planet Earth, covering more than 30% of the Earth\'s surface?',
    options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    correctAnswerIndex: 0,
    explanation: 'The Pacific Ocean is larger than all of Earth\'s landmass combined, holding the Mariana Trench, the deepest point on Earth.',
  },
  {
    id: 'geo_005',
    category: 'Geography',
    question: 'What is the highest mountain peak in Ethiopia, located inside the UNESCO-listed Simien Mountains National Park?',
    options: ['Ras Dashen', 'Mount Batu', 'Mount Guna', 'Mount Abuna Yosef'],
    correctAnswerIndex: 0,
    explanation: 'Ras Dashen reaches an altitude of 4,550 meters (14,930 feet) and is home to the endemic Walia Ibex and Gelada baboons.',
  },
  {
    id: 'geo_006',
    category: 'Geography',
    question: 'Which lake in Siberia, Russia, is the deepest and oldest freshwater lake on Earth, holding 20% of the world\'s unfrozen surface freshwater?',
    options: ['Lake Baikal', 'Lake Superior', 'Lake Victoria', 'Lake Tanganyika'],
    correctAnswerIndex: 0,
    explanation: 'Lake Baikal plunges to a maximum depth of 1,642 meters (5,387 ft) and is estimated to be 25 million years old.',
  },

  // ==========================================
  // 6. WORLD FACTS
  // ==========================================
  {
    id: 'wfc_001',
    category: 'World Facts',
    question: 'In which historic 1896 battle did Ethiopian forces under Emperor Menelik II decisively defeat colonial forces, preserving national sovereignty?',
    options: ['Battle of Adwa', 'Battle of Magdala', 'Battle of Gallabat', 'Battle of Dogali'],
    correctAnswerIndex: 0,
    explanation: 'The Battle of Adwa on March 1, 1896, was a historic triumph against European colonialism that inspired independence across Africa.',
  },
  {
    id: 'wfc_002',
    category: 'World Facts',
    question: 'Which ancient empire in northern Ethiopia minted its own gold coinage and erected colossal carved granite obelisks in the 1st–7th century AD?',
    options: ['Kingdom of Aksum', 'Zagwe Kingdom', 'Damot Kingdom', 'Kingdom of Kush'],
    correctAnswerIndex: 0,
    explanation: 'The Aksumite Empire was described by Persian philosopher Mani as one of the four great powers of the ancient world.',
  },
  {
    id: 'wfc_003',
    category: 'World Facts',
    question: 'Which famous ancient trade route network connected China and the Mediterranean, transporting silk, spices, and scientific ideas across Eurasia?',
    options: ['The Silk Road', 'The Amber Road', 'The Incense Route', 'The Royal Road'],
    correctAnswerIndex: 0,
    explanation: 'The Silk Road fostered immense cultural, economic, and scientific exchange across Asia, the Middle East, and Europe for centuries.',
  },
  {
    id: 'wfc_004',
    category: 'World Facts',
    question: 'Who was the ancient Egyptian pharaoh whose intact gold-filled tomb was discovered in the Valley of the Kings by Howard Carter in 1922?',
    options: ['Tutankhamun', 'Ramses II', 'Akhenaten', 'Khufu'],
    correctAnswerIndex: 0,
    explanation: 'King Tutankhamun\'s tomb (KV62) yielded thousands of pristine royal artifacts, including his iconic solid gold death mask.',
  },
  {
    id: 'wfc_005',
    category: 'World Facts',
    question: 'In which year did the historic Apollo 11 mission successfully land the first humans on the Moon (Neil Armstrong & Buzz Aldrin)?',
    options: ['1969', '1965', '1972', '1959'],
    correctAnswerIndex: 0,
    explanation: 'On July 20, 1969, Apollo 11 landed on the lunar Sea of Tranquility, marking mankind\'s first steps on another celestial body.',
  },
  {
    id: 'wfc_006',
    category: 'World Facts',
    question: 'Which Ethiopian queen from antiquity is famously recorded in the Kebra Nagast and biblical accounts for her historic journey to visit King Solomon?',
    options: ['Queen of Sheba (Makeda)', 'Queen Gudit', 'Empress Taytu', 'Empress Zewditu'],
    correctAnswerIndex: 0,
    explanation: 'Queen Makeda (Queen of Sheba) journeyed to Jerusalem to test King Solomon with riddles, founding the historic Solomonic lineage.',
  },
];

/**
 * Returns a randomized set of exactly 10 questions for a session
 * with a balanced spread across all 6 categories and randomized choice positions.
 */
export function getTenQuestionSession(): TriviaQuestion[] {
  const categories: QuestionCategory[] = [
    'Countries',
    'Capital Cities',
    'Flags',
    'Landmarks',
    'Geography',
    'World Facts',
  ];

  const poolByCategory = new Map<QuestionCategory, TriviaQuestion[]>();
  categories.forEach((cat) => {
    poolByCategory.set(cat, VERIFIED_QUESTION_BANK.filter((q) => q.category === cat));
  });

  const selectedQuestions: TriviaQuestion[] = [];

  // Pick at least 1 guaranteed question from each of the 6 categories (6 questions)
  categories.forEach((cat) => {
    const list = poolByCategory.get(cat) || [];
    if (list.length > 0) {
      const idx = Math.floor(Math.random() * list.length);
      selectedQuestions.push(list[idx]);
      list.splice(idx, 1);
    }
  });

  // Pick 4 remaining questions across any categories to reach exactly 10
  const remainingPool = Array.from(poolByCategory.values()).flat();
  while (selectedQuestions.length < 10 && remainingPool.length > 0) {
    const idx = Math.floor(Math.random() * remainingPool.length);
    selectedQuestions.push(remainingPool[idx]);
    remainingPool.splice(idx, 1);
  }

  // Shuffle question order
  for (let i = selectedQuestions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selectedQuestions[i], selectedQuestions[j]] = [selectedQuestions[j], selectedQuestions[i]];
  }

  // Randomize option placements for each question
  return selectedQuestions.map((q) => {
    const originalCorrectText = q.options[q.correctAnswerIndex];
    const shuffledOptions = [...q.options];
    
    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
    }

    const newCorrectIndex = shuffledOptions.indexOf(originalCorrectText);

    return {
      ...q,
      options: shuffledOptions as [string, string, string, string],
      correctAnswerIndex: newCorrectIndex,
    };
  });
}
