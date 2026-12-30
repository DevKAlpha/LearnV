import type {
  ProductionMode,
  ListeningMedia,
  TestLanguage,
  TestQuestion,
  TestSkill,
  TestStage,
  TestTrack,
} from "../../domain/models/language-test";
import { buildFoundationStages } from "./foundation-practice-tests";
import { writingLengthFromPrompt } from "../../domain/models/language-test";
import { buildExtensionStages } from "./extension-practice-tests";
import { connectPracticeStages } from "./spiral-practice";

type LegacyTestSkill = Extract<TestSkill, "writing" | "listening" | "pronunciation">;
type RawTestQuestion = Omit<TestQuestion, "optionFeedback" | "lesson" | "example" | "transfer">;

type LevelSeed = {
  title: string;
  focus: string;
  prompt: string;
  model: string;
  weak: string;
  detail: string;
  distractors: [string, string, string];
  media?: ListeningMedia;
};

function rotateOptions(question: TestQuestion, offset: number): TestQuestion {
  const shift = offset % question.options.length;
  if (shift === 0) return question;
  const options = [...question.options.slice(shift), ...question.options.slice(0, shift)];
  return {
    ...question,
    options,
    optionFeedback: [...question.optionFeedback.slice(shift), ...question.optionFeedback.slice(0, shift)],
    correctIndex: (question.correctIndex - shift + question.options.length) % question.options.length,
  };
}

function enrichQuestion(language: TestLanguage, seed: LevelSeed, question: RawTestQuestion): TestQuestion {
  const isKo = language === "ko";
  return {
    ...question,
    optionFeedback: question.options.map((option, index) => index === question.correctIndex
      ? (isKo
        ? `정확합니다. ${question.explanation} 모델: ${seed.model}`
        : `Correct. ${question.explanation} Model: ${seed.model}`)
      : (isKo
        ? `‘${option}’은 이 과제의 핵심을 충족하지 않습니다. ${question.improvement} 비교 모델: ${seed.model}`
        : `“${option}” does not meet the task requirement. ${question.improvement} Compare it with: ${seed.model}`)),
    lesson: question.explanation,
    example: seed.model,
    transfer: `${question.improvement} ${seed.prompt}`,
  };
}

/** `source` marks a question taken from another stage, so its feedback quotes that stage's model. */
function varyAnswerPositions(items: (RawTestQuestion & { source?: LevelSeed })[], level: number, language: TestLanguage, seed: LevelSeed) {
  return items.map(({ source, ...item }, index) => rotateOptions(enrichQuestion(language, source ?? seed, item), level + index));
}

const englishWriting: LevelSeed[] = [
  ["A focused paragraph", "Topic sentence · support", "Write 100–120 words explaining one reason to study International Business in Korea.", "Studying International Business in Korea would let me examine trade decisions within an economy that has built strong links with Europe.", "Korea is great and business is very interesting for many reasons.", "one academic reason supported by a concrete example", ["a list of unrelated interests", "only praise for Korea", "a repeated conclusion"]],
  ["Evidence, not adjectives", "Evidence · measurable result", "Write 120 words about an achievement that demonstrates initiative.", "When our school project lost a supplier, I compared three alternatives and negotiated a replacement within two days.", "I am extremely proactive and always solve every problem.", "an action and its verifiable result", ["three personality adjectives", "a claim without context", "an unrelated ambition"]],
  ["Cohesion with purpose", "Connectors · paragraph flow", "Write 130 words on how Spain and Korea could strengthen educational exchange.", "A joint case-study programme could connect Spanish market knowledge with Korean innovation; moreover, it would give students evidence-based teamwork experience.", "Also Korea. Also Spain. Also students can learn.", "a logical link between proposal and benefit", ["as many connectors as possible", "a new topic in every sentence", "an informal anecdote only"]],
  ["Compare two options", "Comparison · criteria", "Compare studying International Business and a health-related field in 140 words, using two clear criteria.", "International Business aligns more directly with my trade experience, whereas health informatics would require stronger scientific preparation.", "Both courses are good, so choosing is difficult.", "a comparison using explicit criteria", ["a ranking with no reason", "only course names", "a description of Korea"]],
  ["Academic motivation", "Motivation · specificity", "Write 150 words explaining why your chosen major follows logically from your previous studies.", "My economics coursework introduced market analysis, and the export simulation showed me that I want to study cross-border strategy in greater depth.", "I have dreamed about this major since I was young.", "a traceable link between past preparation and future study", ["a childhood claim only", "the university ranking alone", "general enthusiasm"]],
  ["Problem and response", "Analysis · solution", "Write 160 words proposing one response to a challenge faced by international students.", "A peer-mentoring scheme could reduce early academic isolation because it provides both practical guidance and a regular point of contact.", "International students have problems and universities should help.", "one defined problem, a feasible response and its mechanism", ["several vague problems", "a solution with no connection", "personal praise"]],
  ["Data commentary", "Trend · cautious interpretation", "Write 170 words describing a rise from 35% to 52% and give one cautious interpretation.", "Participation rose by 17 percentage points; however, the figures alone do not show whether the programme caused the increase.", "Participation rose 17 percent, so the programme was definitely perfect.", "the correct numerical change and a cautious inference", ["a causal certainty", "only the final percentage", "an unrelated recommendation"]],
  ["Counterargument", "Balance · rebuttal", "Write 180 words arguing for exchange programmes while addressing one realistic objection.", "Although travel costs may limit access, targeted grants could reduce that barrier without weakening the academic purpose of the programme.", "Anyone who disagrees with exchanges is wrong.", "a fair objection followed by a proportionate response", ["an attack on critics", "no stated position", "a second unrelated benefit"]],
  ["Study-plan extract", "Sequence · feasibility", "Write 190 words outlining a first-year study plan with milestones.", "During the first semester I will strengthen academic Korean; by the second, I will use it to compare two Korea–Spain business cases.", "I will study very hard and learn everything quickly.", "timed actions that build on one another", ["ambition without milestones", "a list of course names only", "guaranteed outcomes"]],
  ["C1 synthesis", "Synthesis · qualification", "Write 220 words combining academic preparation, social contribution and a post-graduation goal.", "My preparation supports the degree, while the proposed project gives that learning a practical Korea–Spain purpose; nevertheless, its impact would need to be evaluated over time.", "My grades, my dreams and my future prove that I am the best candidate.", "a coherent synthesis with appropriately qualified claims", ["three disconnected lists", "absolute self-praise", "a conclusion with new evidence"]],
  ["Source credibility", "Evaluation · authority", "Write 180–200 words evaluating two sources about international education: a ministry report and an anonymous blog post.", "The ministry report offers traceable data and a stated method, whereas the blog may provide useful experience but cannot support a national claim on its own.", "The official source is correct because it looks more professional.", "a comparison of authority, evidence and limitations", ["judging only the visual design", "rejecting all personal experience", "summarising without evaluation"]],
  ["Cause or correlation?", "Reasoning · caution", "Write 190–210 words explaining why higher attendance after a mentoring programme does not by itself prove causation.", "Attendance increased after mentoring began, but timetable changes and new financial support may also have influenced the result.", "Mentoring happened first, so it definitely caused every improvement.", "alternative explanations and appropriately cautious causation", ["a chronological list only", "a claim that data never matters", "a recommendation without analysis"]],
  ["Paraphrase and combine", "Synthesis · attribution", "Combine two short findings—one on language confidence and one on peer support—into a 200-word academic paragraph without copying their wording.", "Taken together, the findings suggest that regular peer interaction may strengthen both communicative confidence and students' willingness to seek help.", "Both studies say students get better with support.", "an attributed synthesis that connects distinct findings", ["two copied quotations", "a personal opinion with no sources", "two unrelated summaries"]],
  ["Policy brief", "Problem · stakeholder", "Write 200–220 words recommending one university action to improve international-student orientation.", "A multilingual digital checklist would give new students one verified sequence of actions while allowing each office to update its own requirements.", "The university should make orientation better for everybody.", "a feasible action linked to users, delivery and expected benefit", ["an unlimited budget proposal", "several actions with no priority", "a complaint without a recommendation"]],
  ["Personal statement evidence", "Reflection · relevance", "Write 210–230 words turning one setback into evidence of readiness for scholarship study.", "Missing the first project deadline exposed a weakness in my planning; I then introduced weekly milestones, and the team completed the revised schedule on time.", "I failed once, but now I am perfect and never make mistakes.", "honest reflection followed by a specific adjustment and result", ["a hidden setback", "self-criticism without learning", "a success unrelated to study"]],
  ["Ethical limits", "Position · principle", "Write 220 words on whether universities should use automated tools to screen scholarship applications.", "Automation may help organise complete files, but decisions affecting access to education require transparent criteria and meaningful human review.", "Technology is modern, so it should make every decision.", "a clear position balancing efficiency, fairness and accountability", ["a list of software features", "total rejection without reasons", "an anecdote unrelated to selection"]],
  ["Compare two charts", "Data · contrast", "Write 220–240 words comparing a rise in applications with a stable acceptance rate, identifying what cannot be concluded.", "Applications doubled while the acceptance rate remained near 8%, indicating greater competition; however, the charts do not reveal changes in applicant quality.", "Twice as many applications means twice as many successful students.", "accurate comparison of volume, rate and evidential limits", ["describing only one chart", "confusing rate with total", "inventing applicant characteristics"]],
  ["Mini research proposal", "Question · method", "Write 230–250 words proposing a small study on language support for exchange students.", "The study would compare weekly reflection logs from two support formats and use follow-up interviews to explain differences in participation.", "I will research whether language support is good.", "a focused question, suitable evidence and a realistic scope", ["a global claim from one person", "a method unrelated to the question", "guaranteed findings"]],
  ["Academic abstract", "Compression · structure", "Write a 180-word abstract containing context, aim, method, expected finding and limitation.", "This small mixed-method study examines whether peer feedback improves revision decisions among first-year exchange students, while recognising that one semester cannot establish long-term effects.", "This research is about students and will discuss many interesting things.", "a concise sequence of purpose, method, contribution and limitation", ["background with no study aim", "results invented as facts", "citations and examples only"]],
  ["Timed C1 response", "Integration · control", "In 35 minutes, write 250 words evaluating how international education can create reciprocal benefit rather than one-way opportunity.", "Reciprocity requires students to connect personal development with accountable contributions, while institutions must avoid treating cultural exchange as automatic evidence of impact.", "Studying abroad benefits everyone in every possible way.", "a sustained evaluation with qualification, evidence and a controlled conclusion", ["unqualified celebration", "separate ideas with no line of argument", "a conclusion that contradicts the position"]],
].map(([title, focus, prompt, model, weak, detail, distractors]) => ({ title, focus, prompt, model, weak, detail, distractors } as LevelSeed));

const englishListening: LevelSeed[] = [
  { title: "An Australian day at the beach", focus: "Story · Australian accent", prompt: "Watch the story once without subtitles, then replay only the section you found hardest.", model: "The narrator retells a day at the beach and then explains the Australian expressions used in the story.", weak: "It is only a list of unrelated beach words.", detail: "a beach story followed by an explanation of Australian English", distractors: ["a news report about coastal policy", "an American pronunciation drill", "a song about travelling"], media: { provider: "youtube", videoId: "rk0yxFc6-Vk", title: "Day at the Beach · Australian English story", creator: "Aussie English", kind: "story", variety: "Australian English · narrative", sourceUrl: "https://www.youtube.com/watch?v=rk0yxFc6-Vk" } },
  { title: "The Gift of the Magi", focus: "Story · Indian English", prompt: "Listen for the sacrifice made by each main character and the irony of the ending.", model: "Both characters give up something valuable to buy a gift for the other, making the gifts unusable but revealing mutual generosity.", weak: "The couple solves the problem by keeping their possessions.", detail: "mutual sacrifice makes the ending ironic and affectionate", distractors: ["a competition determines the best gift", "the couple receives money from a stranger", "the story ends before any gift is exchanged"], media: { provider: "youtube", videoId: "fJYrLUCNuCk", title: "The Gift of the Magi · O. Henry", creator: "Folksy Storytelling Podcast", kind: "story", variety: "Indian English · literary narration", sourceUrl: "https://www.youtube.com/watch?v=fJYrLUCNuCk" } },
  { title: "A cosy British pet story", focus: "Story · British accent", prompt: "Listen for the daily routine, the emotional change and the British expressions explained afterwards.", model: "The cat story uses an everyday home routine to introduce natural British vocabulary and contrasts it with American usage.", weak: "The video is a scientific lecture about animal behaviour.", detail: "a home routine becomes a British-English vocabulary lesson", distractors: ["a veterinary emergency report", "an Australian travel diary", "a formal university debate"], media: { provider: "youtube", videoId: "DWM-0868Ocs", title: "Pet Cat · Learn British English Through Story", creator: "English Natively", kind: "story", variety: "British English · everyday narration", sourceUrl: "https://www.youtube.com/watch?v=DWM-0868Ocs" } },
  { title: "News in slower American English", focus: "Report · American accent", prompt: "Identify the topic change, the key fact in each item and the speaker's neutral reporting tone.", model: "The programme presents several current-affairs items in slower American English and separates fact from review or recommendation.", weak: "One speaker tells a single fictional story from beginning to end.", detail: "several factual items are delivered in clear, paced American English", distractors: ["a British comedy sketch", "a Caribbean song performance", "an Australian travel story"], media: { provider: "youtube", videoId: "dVJeaIZ0Czc", title: "VOA Slow English listening selection", creator: "VOA Learning English selection", kind: "story", variety: "American English · news register", sourceUrl: "https://www.youtube.com/watch?v=dVJeaIZ0Czc" } },
  { title: "How to manage your emotions", focus: "Animated lesson · international English", prompt: "Follow the four steps that form an emotion and the strategy the narrator links to each step.", model: "An emotion forms in four steps (situation, attention, appraisal and response), and each step offers a way to regulate it, from changing the situation to reappraising it.", weak: "The lesson says we should always try to stay happy.", detail: "each step in forming an emotion offers a chance to regulate it", distractors: ["emotions cannot be controlled once they start", "sadness is always an unhelpful emotion", "hiding emotions is the healthiest long-term strategy"], media: { provider: "youtube", videoId: "Uew5BbvmLks", title: "How to manage your emotions", creator: "TED-Ed", kind: "story", variety: "International English · clear narration", sourceUrl: "https://www.youtube.com/watch?v=Uew5BbvmLks" } },
  { title: "Riptide", focus: "Music · Australian indie", prompt: "Listen for the changing images, repeated hook and contrast between upbeat rhythm and uneasy details.", model: "The song links vivid, shifting images through a memorable refrain rather than a linear plot.", weak: "The song gives step-by-step academic instructions.", detail: "a repeated refrain connects surreal images and emotional tension", distractors: ["a chronological news report", "a formal debate between two speakers", "a literal travel itinerary"], media: { provider: "youtube", videoId: "uJ_1HMAGb4k", title: "Riptide", creator: "Vance Joy", kind: "song", variety: "Australian English · indie folk", sourceUrl: "https://www.youtube.com/watch?v=uJ_1HMAGb4k" } },
  { title: "Three Little Birds", focus: "Music · Jamaican reggae", prompt: "Notice the Caribbean pronunciation, relaxed pulse and reassuring idea repeated across the song.", model: "The repeated reassurance and steady reggae rhythm create an optimistic response to worry.", weak: "The singer develops a detailed argument about economic policy.", detail: "repetition and reggae rhythm reinforce reassurance", distractors: ["a tense warning about travel", "a tragic story with no resolution", "a neutral weather forecast"], media: { provider: "youtube", videoId: "HNBCVM4KbUM", title: "Three Little Birds", creator: "Bob Marley & The Wailers", kind: "song", variety: "Jamaican English · reggae", sourceUrl: "https://www.youtube.com/watch?v=HNBCVM4KbUM" } },
  { title: "Happy", focus: "Music · American pop/funk", prompt: "Track the repeated central emotion and how rhythm, clapping and imperatives invite participation.", model: "The song uses repetition and an energetic groove to turn happiness into a shared, participatory message.", weak: "The delivery is restrained and the central feeling remains unclear.", detail: "an energetic groove and repetition invite listeners to share the emotion", distractors: ["a slow account of personal loss", "a spoken academic presentation", "an unresolved mystery narrative"], media: { provider: "youtube", videoId: "ZbZSe6N_BXs", title: "Happy", creator: "Pharrell Williams", kind: "song", variety: "American English · pop/funk", sourceUrl: "https://www.youtube.com/watch?v=ZbZSe6N_BXs" } },
  { title: "Here Comes the Sun", focus: "Music · British pop", prompt: "Listen for the seasonal metaphor and the emotional movement from difficulty towards relief.", model: "The return of sunlight works as a metaphor for relief after a long difficult period.", weak: "The speaker argues that winter will never end.", detail: "a seasonal change represents renewed hope", distractors: ["sunlight represents greater danger", "the song compares university rankings", "the narrator rejects any emotional change"], media: { provider: "youtube", videoId: "KQetemT1sWc", title: "Here Comes the Sun", creator: "The Beatles", kind: "song", variety: "British English · acoustic pop", sourceUrl: "https://www.youtube.com/watch?v=KQetemT1sWc" } },
  { title: "I Have a Dream", focus: "Music · European pop English", prompt: "Identify how hope, imagination and belief are repeated as resources for coping with difficulty.", model: "The singer presents hope and imagination as inner resources that make difficult moments easier to face.", weak: "The song claims that personal belief has no practical emotional value.", detail: "hope and imagination are framed as support during difficulty", distractors: ["success is guaranteed without effort", "the singer recounts a legal dispute", "the song rejects future goals"], media: { provider: "youtube", videoId: "LxBbX9IdA2Y", title: "I Have a Dream", creator: "ABBA", kind: "song", variety: "Swedish-accented English · European pop", sourceUrl: "https://www.youtube.com/watch?v=LxBbX9IdA2Y" } },
  { title: "The danger of a single story", focus: "Talk · Nigerian English", prompt: "Listen to the opening three minutes and identify how one childhood reading pattern shaped the speaker's early stories.", model: "The speaker uses her own childhood writing to show that repeated exposure to one narrative can narrow how people imagine others.", weak: "The talk argues that reading fiction should be avoided.", detail: "a personal example reveals how limited narratives shape assumptions", distractors: ["a statistical ranking of African literature", "instructions for writing a novel", "a debate about university fees"], media: { provider: "youtube", videoId: "D9Ihs241zeg", title: "The Danger of a Single Story", creator: "TED · Chimamanda Ngozi Adichie", kind: "story", variety: "Nigerian English · personal narrative", sourceUrl: "https://www.youtube.com/watch?v=D9Ihs241zeg", startSeconds: 0, endSeconds: 180, excerptMinutes: 3 } },
  { title: "Everyday leadership", focus: "Story · Canadian English", prompt: "Follow the campus anecdote and note why an event remembered by someone else changed the speaker's definition of leadership.", model: "A small, unplanned act had lasting meaning for another person, so leadership is presented as everyday influence rather than status.", weak: "Leadership is defined only as holding a senior title.", detail: "an ordinary remembered act reframes leadership as personal impact", distractors: ["a formal election creates the leader", "the story proves every joke is helpful", "the speaker recommends avoiding strangers"], media: { provider: "youtube", videoId: "uAy6EawKKME", title: "Everyday leadership", creator: "TED-Ed · Drew Dudley", kind: "story", variety: "Canadian English · conference anecdote", sourceUrl: "https://www.youtube.com/watch?v=uAy6EawKKME", startSeconds: 0, endSeconds: 240, excerptMinutes: 4 } },
  { title: "How to speak so people listen", focus: "Talk · British English", prompt: "Identify the speaking habits the presenter discourages and the positive qualities he proposes instead.", model: "The presenter contrasts harmful speaking habits with honesty, authenticity, integrity and goodwill, using vocal demonstrations to reinforce the advice.", weak: "The talk says vocabulary size is the only element of effective speaking.", detail: "ethical speaking choices and vocal technique work together", distractors: ["volume should replace evidence", "listeners must never disagree", "accent imitation guarantees trust"], media: { provider: "youtube", videoId: "eIho2S0ZahI", title: "How to Speak So That People Want to Listen", creator: "TED · Julian Treasure", kind: "story", variety: "British English · instructional talk", sourceUrl: "https://www.youtube.com/watch?v=eIho2S0ZahI", startSeconds: 40, endSeconds: 280, excerptMinutes: 4 } },
  { title: "A better conversation", focus: "Talk · American English", prompt: "Listen for three practical conversation principles and distinguish them from advice about merely appearing attentive.", model: "The speaker recommends genuine listening, concise questions and openness to not knowing, rather than performing attention through fixed gestures.", weak: "Good conversation requires preparing every reply before the other person finishes.", detail: "curiosity and active listening replace rehearsed conversational performance", distractors: ["agreement is required at all times", "long questions demonstrate expertise", "personal experience should dominate every topic"], media: { provider: "youtube", videoId: "R1vskiVDwl4", title: "10 ways to have a better conversation", creator: "TED · Celeste Headlee", kind: "story", variety: "American English · practical talk", sourceUrl: "https://www.youtube.com/watch?v=R1vskiVDwl4", startSeconds: 55, endSeconds: 295, excerptMinutes: 4 } },
  { title: "Where are you local?", focus: "Talk · Ghanaian-British English", prompt: "Track how the speaker replaces a single origin label with the places, routines and relationships that make someone local.", model: "The speaker argues that lived experience in several places can describe identity more accurately than one country-of-origin answer.", weak: "The talk claims that birthplace has no factual meaning in any context.", detail: "multiple local experiences provide a more precise account of identity", distractors: ["nationality should always remain secret", "travel automatically creates belonging", "only language determines identity"], media: { provider: "youtube", videoId: "LYCKzpXEW6E", title: "Don't ask where I'm from, ask where I'm a local", creator: "TED · Taiye Selasi", kind: "story", variety: "Ghanaian-British English · reflective talk", sourceUrl: "https://www.youtube.com/watch?v=LYCKzpXEW6E", startSeconds: 25, endSeconds: 265, excerptMinutes: 4 } },
  { title: "Bohemian Rhapsody", focus: "Music · British rock opera", prompt: "Notice the shifts in tempo, vocal texture and perspective, then decide how they create a dramatic rather than linear narrative.", model: "Contrasting musical sections and changing voices create confession, conflict and release without following one conventional verse pattern.", weak: "The song repeats one musical idea with no change in mood.", detail: "dramatic section changes construct an unstable emotional journey", distractors: ["a single speaker gives academic advice", "the rhythm stays identical throughout", "the lyrics describe a daily timetable"], media: { provider: "youtube", videoId: "fJ9rUzIMcZQ", title: "Bohemian Rhapsody", creator: "Queen Official", kind: "song", variety: "British English · rock opera", sourceUrl: "https://www.youtube.com/watch?v=fJ9rUzIMcZQ", startSeconds: 0, endSeconds: 300, excerptMinutes: 5 } },
  { title: "Take Me to Church", focus: "Music · Irish alternative soul", prompt: "Listen for religious imagery, emotional intensity and the contrast between institutional judgement and personal devotion.", model: "The song repurposes religious language to criticise condemnation and defend an intimate form of devotion.", weak: "The singer provides a literal guide to attending a service.", detail: "religious imagery supports a critique of judgement and control", distractors: ["the central topic is church architecture", "the song celebrates institutional authority", "a neutral narrator reports an event"], media: { provider: "youtube", videoId: "PVjiKRfKpPI", title: "Take Me to Church", creator: "Hozier", kind: "song", variety: "Irish English · alternative soul", sourceUrl: "https://www.youtube.com/watch?v=PVjiKRfKpPI", startSeconds: 0, endSeconds: 240, excerptMinutes: 4 } },
  { title: "Let Her Go", focus: "Music · British folk pop", prompt: "Track the repeated contrasts involving absence, value and delayed understanding.", model: "Repeated opposites show that the speaker recognises the value of a relationship only after losing it.", weak: "The speaker appreciates every experience fully before it changes.", detail: "contrast and repetition express understanding that arrives after loss", distractors: ["a new relationship begins immediately", "the song explains a travel route", "the refrain celebrates certainty"], media: { provider: "youtube", videoId: "RBumgq5yVrA", title: "Let Her Go", creator: "Passenger", kind: "song", variety: "British English · acoustic folk pop", sourceUrl: "https://www.youtube.com/watch?v=RBumgq5yVrA", startSeconds: 0, endSeconds: 240, excerptMinutes: 4 } },
  { title: "Someone Like You", focus: "Music · British ballad", prompt: "Identify how restrained verses and a stronger chorus reveal tension between acceptance and unresolved grief.", model: "The speaker wishes the other person well while repeated memories reveal that emotional closure remains incomplete.", weak: "The speaker feels entirely indifferent to the past relationship.", detail: "polite acceptance coexists with persistent memory and loss", distractors: ["the couple reunites during the song", "the singer blames a third person", "the main topic is professional success"], media: { provider: "youtube", videoId: "hLQl3WQQoQ0", title: "Someone Like You", creator: "Adele", kind: "song", variety: "British English · piano ballad", sourceUrl: "https://www.youtube.com/watch?v=hLQl3WQQoQ0", startSeconds: 0, endSeconds: 270, excerptMinutes: 4.5 } },
  { title: "Uptown Funk", focus: "Music · British-American funk", prompt: "Listen for imperatives, boasts, call-and-response and rhythmic repetition that turn the track into a shared performance.", model: "Commands, repeated claims and responses invite the audience to participate in a confident celebration.", weak: "The song develops a cautious argument in a formal academic register.", detail: "rhythmic commands and call-and-response create collective confidence", distractors: ["a private apology drives the chorus", "the tempo reinforces sadness", "the singer narrates events chronologically"], media: { provider: "youtube", videoId: "OPf0YbXqDm0", title: "Uptown Funk", creator: "Mark Ronson ft. Bruno Mars", kind: "song", variety: "British-American English · funk pop", sourceUrl: "https://www.youtube.com/watch?v=OPf0YbXqDm0", startSeconds: 0, endSeconds: 270, excerptMinutes: 4.5 } },
];

const englishPronunciation: LevelSeed[] = [
  ["Clear introduction", "Pacing · key words", "Record a 45-second introduction: identity, intended major and one relevant experience.", "I am preparing to study International Business, and my school market project gave that goal a practical direction.", "Read every word with equal stress and no pauses.", "stress the major and the concrete experience", ["stress articles and prepositions", "speak as fast as possible", "avoid every pause"]],
  ["Thought groups", "Pausing · meaning", "Record the model sentence, pausing where the idea changes.", "After comparing the programmes, / I selected this course / because it connects trade analysis with regional expertise.", "Pause after every word.", "pause at meaningful phrase boundaries", ["pause only in the middle of names", "remove all pauses", "whisper the final phrase"]],
  ["Sentence stress", "Content words · contrast", "Explain why your chosen major fits you, using contrastive stress once.", "I chose International Business because I want to analyse markets, not simply describe them.", "Stress every syllable equally.", "make the contrast between analyse and describe audible", ["stress only 'because'", "drop the final idea", "speed up on the contrast"]],
  ["Final consonants", "Clarity · endings", "Record the sentence twice, keeping grammatical endings audible.", "The project helped me develop stronger research skills and more precise communication.", "Omit word endings to sound faster.", "keep plural and past-tense endings clear", ["add a vowel after every consonant", "stress only articles", "merge every word"]],
  ["Intonation for confidence", "Falling tone · completion", "Answer 'Why Korea?' in 60 seconds with a confident, non-memorised ending.", "Korea offers the regional context my academic question requires, and that is why the programme is a deliberate choice.", "Use rising intonation on every statement.", "use a settled fall to signal a complete central point", ["turn every statement into a question", "speak in one breath", "raise volume on every word"]],
  ["Repair naturally", "Reformulation · fluency", "Record an answer that includes one calm self-correction.", "Let me put that more precisely: the experience did not create my interest, but it clarified the problem I want to study.", "Apologise repeatedly and restart from the beginning.", "use a short repair phrase and continue with the clearer idea", ["abandon the answer", "hide the correction with speed", "repeat the same sentence"]],
  ["Numbers and names", "Chunking · accuracy", "Present one result containing a number, a date and a programme name.", "In 2025, our five-person team increased participation by seventeen percentage points.", "Rush through every number.", "separate numbers into clear, meaningful chunks", ["replace numbers with 'many'", "stress only the year", "lower volume on names"]],
  ["Long answer control", "Prominence · structure", "Give a 75-second answer using an audible opening, example and conclusion.", "My main reason is academic. For example, the export simulation exposed a gap in my knowledge. Therefore, I now want structured training in cross-border strategy.", "Use the same pitch throughout.", "signal the three parts with prominence and brief pauses", ["memorise without meaning", "pause inside every noun phrase", "remove the conclusion"]],
  ["Unexpected follow-up", "Response time · composure", "Answer an unexpected weakness question after five seconds of preparation.", "One current limitation is my Korean level; I address it through daily listening practice and a weekly error review.", "Fill every pause with repeated sounds.", "take a short silent pause, then answer directly", ["apologise for thinking", "change the question", "speak before choosing a point"]],
  ["Interview simulation", "Natural delivery · precision", "Record a two-minute response linking motivation, evidence, study plan and contribution.", "My goal is specific, the evidence shows how I prepared, and the study plan explains what I will do next.", "Perform a memorised speech without responding to the prompt.", "sound responsive while keeping key claims precise", ["maximise speed", "avoid emphasis", "add unsupported superlatives"]],
  ["Clarify the question", "Interaction · accuracy", "Record a polite clarification before answering an ambiguous interview question.", "Could I confirm whether you would like me to focus on my academic preparation or my community experience?", "I do not understand. Ask me something else.", "request precise clarification without avoiding the question", ["guess silently and answer another topic", "repeat the question aggressively", "give both answers without structure"]],
  ["Hedge responsibly", "Certainty · intonation", "Explain a likely project outcome while making the uncertainty audible.", "The mentoring scheme is likely to improve early participation, although its longer-term effect would need further evidence.", "The scheme will certainly solve every problem.", "use measured stress and intonation to distinguish likelihood from certainty", ["whisper every limitation", "remove the central claim", "raise the pitch on every word"]],
  ["Academic word stress", "Word families · stress", "Record analyse, analysis, analytical, economy, economic and economical in short meaningful sentences.", "The analysis is analytical, but an economical solution must also consider the wider economy.", "Pronounce every related word with stress on the same syllable.", "shift primary stress accurately across common academic word families", ["separate every syllable equally", "omit unstressed vowels entirely", "practise the words without context"]],
  ["Connected but clear", "Linking · boundaries", "Read a short answer naturally, linking function words while preserving important endings.", "I worked on a project that allowed us to compare costs and identify a more reliable supplier.", "Pronounce every word in isolation at the same speed.", "link low-information words without losing tense and plural endings", ["delete final consonants", "merge content words beyond recognition", "pause after every preposition"]],
  ["Explain a data change", "Numbers · emphasis", "Give a 70-second spoken comparison of 35%, 52% and a 17-percentage-point increase.", "Participation rose from thirty-five to fifty-two percent, a difference of seventeen percentage points, not seventeen percent.", "The number went up by about seventeen, which is basically the same.", "chunk and stress figures so the numerical relationship is unambiguous", ["rush all numbers", "replace exact figures with many", "stress only the word percent"]],
  ["Change the emphasis", "Prominence · implication", "Record the sentence 'I proposed the mentoring plan' four times, shifting stress to I, proposed, mentoring and plan.", "I proposed the mentoring plan—not another team member—and each later stress shift changes a different implied contrast.", "Say all four versions with identical prominence.", "use nuclear stress to communicate a deliberate contrast", ["increase speed instead of stress", "change the sentence meaning by adding facts", "stress every word equally"]],
  ["Diplomatic disagreement", "Tone · concession", "Respond to an interviewer whose assumption you do not share, without sounding defensive.", "I understand why that concern arises; however, my experience suggests that structured support can reduce the risk you mentioned.", "That assumption is wrong and my answer proves it.", "signal respect, state a different position and support it calmly", ["agree despite contrary evidence", "avoid the issue completely", "use sarcasm to soften the answer"]],
  ["Narrate a setback", "Past forms · pacing", "Tell a 90-second story with situation, complication, action and result, keeping past-tense endings audible.", "The supplier withdrew, so I compared alternatives, contacted two local teams and documented the final decision for our supervisor.", "There was a problem and then everything became fine.", "make the event sequence and completed actions easy to follow", ["mix every tense randomly", "spend the whole answer on background", "omit the result"]],
  ["Handle two follow-ups", "Listening · adaptation", "Answer a motivation question, then record responses to 'What evidence supports that?' and 'What would change your plan?'.", "The first follow-up requires a concrete example; the second requires a condition and a realistic adjustment.", "Repeat the original answer after both follow-ups.", "adapt each response to the new communicative purpose", ["memorise a longer opening", "answer before hearing the full question", "treat evidence and conditions as identical"]],
  ["Full panel simulation", "Endurance · responsiveness", "Complete a four-minute simulation: introduction, motivation, setback, ethical dilemma and final contribution.", "I will answer each question directly, support it with one relevant example and pause briefly before changing to the next purpose.", "Deliver one prepared speech that covers every possible question.", "sustain clear, responsive speech across several distinct interview demands", ["maximise the number of advanced words", "avoid all silent planning", "use the same intonation for every answer"]],
].map(([title, focus, prompt, model, weak, detail, distractors]) => ({ title, focus, prompt, model, weak, detail, distractors } as LevelSeed));

const koreanWriting: LevelSeed[] = [
  ["TOPIK I 문장 연결", "기초 연결어 · 문장", "‘한국어 공부 습관’에 대해 80~100자로 쓰세요.", "매일 짧게 복습하면 어휘를 오래 기억할 수 있기 때문에 학습 기록을 꾸준히 작성한다.", "한국어 좋아요. 공부 많이 해요.", "이유와 학습 행동을 연결한 문장", ["관련 없는 문장 목록", "이유 없는 감상", "같은 문장의 반복"]],
  ["이유와 결과", "-기 때문에 · 따라서", "봉사 활동이 필요한 이유를 100~120자로 쓰세요.", "봉사 활동은 전공 지식을 사회와 연결할 수 있기 때문에 필요하다. 따라서 학생이 참여할 기회를 넓혀야 한다.", "봉사는 좋다. 모두 해야 한다.", "이유와 그에 따른 결론", ["근거 없는 명령", "개인 취미만 설명", "반대 주제"]],
  ["격식 있는 문체", "-다 문체 · 어휘", "교환학생의 장점 한 가지를 120자로 설명하세요.", "교환학생 경험은 다른 관점을 직접 접하게 하므로 문제를 다양한 기준으로 분석하는 데 도움이 된다.", "교환학생은 진짜 좋고 재미있어요.", "일관된 문어체와 구체적인 장점", ["친구에게 쓰는 말투", "감탄 표현만 사용", "장점 없는 정의"]],
  ["비교하기", "반면에 · 기준", "온라인 수업과 대면 수업을 두 기준으로 비교하세요.", "온라인 수업은 반복 학습이 편리한 반면, 대면 수업은 즉각적인 상호 작용에 유리하다.", "둘 다 좋지만 다르다.", "분명한 기준에 따른 차이", ["기준 없는 선호", "한 방법만 설명", "새로운 주제"]],
  ["TOPIK II 3급 주장", "주장 · 근거", "대학생의 동아리 활동에 대한 의견을 150~180자로 쓰세요.", "동아리 활동은 협업 능력을 실제 상황에서 연습하게 하므로 학업과 균형을 이루는 범위에서 장려할 필요가 있다.", "동아리는 재미있으니까 무조건 좋다.", "입장과 이를 뒷받침하는 이유", ["절대적인 주장", "경험 없는 감상", "주제의 단순 반복"]],
  ["문제와 해결", "원인 · 대안", "유학생의 초기 적응 문제와 해결책을 180자로 쓰세요.", "정보가 여러 곳에 흩어져 있으면 초기 적응이 어렵다. 대학이 다국어 안내와 멘토링을 함께 제공하면 혼란을 줄일 수 있다.", "유학생은 힘들다. 학교가 잘해야 한다.", "구체적인 문제와 실행 가능한 해결책", ["여러 문제의 나열", "주체 없는 해결책", "한국 칭찬"]],
  ["자료 설명", "수치 · 변화", "참여율이 35%에서 52%로 변한 자료를 설명하세요.", "참여율은 35%에서 52%로 17%포인트 증가했다. 다만 이 자료만으로 증가 원인을 판단하기는 어렵다.", "참여율이 17% 증가해서 정책이 완벽했다.", "정확한 변화와 제한적인 해석", ["원인의 단정", "마지막 수치만 제시", "수치와 무관한 의견"]],
  ["반론 다루기", "양보 · 대응", "유학의 장점을 주장하고 비용 문제에 답하세요.", "유학 비용이 부담이 될 수 있으나 단계별 재정 지원을 제공하면 교육 기회의 불평등을 줄일 수 있다.", "유학에 반대하는 사람은 틀렸다.", "현실적인 반론과 적절한 대응", ["반대자 비난", "입장 없는 설명", "다른 장점 추가"]],
  ["학업 계획", "단계 · 실현 가능성", "첫 학년의 한국어 및 전공 학습 계획을 220자로 쓰세요.", "1학기에는 학술 어휘를 정리하고, 2학기에는 이를 활용해 한국과 스페인의 기업 사례 두 개를 비교하겠다.", "열심히 공부해서 모든 것을 잘하겠다.", "시간과 활동이 분명한 단계별 계획", ["일정 없는 포부", "과목명만 나열", "보장된 결과"]],
  ["TOPIK II 종합", "종합 · 한정", "준비 경험, 학업 목표와 졸업 후 기여를 300자로 연결하세요.", "기존 경험은 전공 선택의 근거가 되며 학업 계획은 다음 행동을 보여 준다. 졸업 후에는 그 지식을 한·스 협력 사례에 적용하되 성과를 지속적으로 평가하겠다.", "저는 꿈과 열정이 많아서 최고의 지원자이다.", "근거와 계획과 기여를 논리적으로 종합한 글", ["세 가지 목록", "절대적인 자기 칭찬", "결론의 새로운 주제"]],
  ["공식 자료 판단", "출처 · 신뢰도", "정부 보고서와 익명 블로그의 유학생 정보를 250자로 평가하세요.", "정부 보고서는 조사 방법과 수치를 확인할 수 있어 전체 경향을 설명하는 데 적합하다. 반면 블로그는 개인 경험을 보여 주지만 일반화에는 한계가 있다.", "정부 자료는 공식이라서 무조건 맞다.", "출처의 장점과 한계를 기준에 따라 비교한 글", ["디자인만 보고 판단", "개인 경험을 모두 무시", "평가 없이 내용만 요약"]],
  ["상관관계와 원인", "자료 해석 · 신중함", "멘토링 도입 후 참여율이 오른 자료를 보고 인과관계의 한계를 250자로 쓰세요.", "멘토링 이후 참여율이 높아졌지만 시간표 변경이나 장학 지원도 영향을 주었을 수 있으므로 직접적인 원인이라고 단정할 수 없다.", "먼저 멘토링을 했으니까 참여율 상승의 원인이다.", "다른 가능성을 제시하며 인과관계를 신중하게 해석한 글", ["시간 순서만 나열", "자료가 의미 없다고 주장", "분석 없이 정책 추천"]],
  ["두 자료 종합", "요약 · 재구성", "언어 자신감과 또래 지원에 관한 두 연구 결과를 280자로 종합하세요.", "두 결과를 함께 보면 정기적인 또래 교류가 의사소통 자신감뿐 아니라 도움이 필요할 때 요청하는 태도에도 긍정적인 영향을 줄 가능성이 있다.", "두 연구 모두 지원이 좋다고 한다.", "서로 다른 결과의 관계를 자신의 문장으로 설명한 글", ["원문 두 문장 복사", "출처 없는 개인 의견", "연결되지 않은 두 요약"]],
  ["공공 안내 개선", "제안 · 실행", "외국인 학생 안내를 개선할 방법 한 가지를 280~300자로 제안하세요.", "여러 부서의 정보를 다국어 디지털 목록으로 통합하면 학생은 필요한 절차를 순서대로 확인하고 담당 부서는 변경 사항을 직접 갱신할 수 있다.", "학교가 안내를 더 잘하면 좋겠다.", "대상, 실행 방식과 기대 효과가 연결된 제안", ["예산 제한이 없는 계획", "우선순위 없는 여러 제안", "해결책 없는 불만"]],
  ["실패 경험 성찰", "경험 · 변화", "실패 경험이 학업 준비에 어떤 변화를 만들었는지 300자로 쓰세요.", "첫 프로젝트의 마감일을 지키지 못하면서 계획의 약점을 확인했다. 이후 주간 목표와 점검표를 도입했고 수정된 일정은 팀과 함께 지킬 수 있었다.", "한 번 실패했지만 이제는 절대 실수하지 않는다.", "문제, 구체적인 수정 행동과 확인 가능한 결과", ["실패를 숨긴 이야기", "배움 없는 자기비판", "학업과 관계없는 성공"]],
  ["기술과 공정성", "찬반 · 원칙", "장학 심사에 자동화 도구를 사용하는 것에 대해 320자로 논하세요.", "자동화는 서류 누락을 확인하는 데 도움이 될 수 있다. 그러나 교육 기회에 영향을 주는 판단에는 공개된 기준과 사람이 다시 검토할 수 있는 절차가 필요하다.", "최신 기술이므로 모든 판단을 맡겨야 한다.", "효율성과 공정성 및 책임을 함께 고려한 입장", ["기능만 나열", "이유 없는 전면 반대", "심사와 무관한 경험"]],
  ["두 그래프 비교", "수치 · 제한", "지원자 수는 두 배가 되고 합격률은 8%로 유지된 자료를 320자로 비교하세요.", "지원자 수가 두 배로 늘었지만 합격률은 약 8%로 유지되어 경쟁 규모가 커졌다고 볼 수 있다. 다만 지원자의 역량 변화는 이 자료만으로 알 수 없다.", "지원자가 두 배이므로 합격자도 무조건 두 배이다.", "전체 수와 비율을 구분하고 알 수 없는 점까지 밝힌 글", ["한 그래프만 설명", "비율과 인원을 혼동", "지원자 특성을 추측"]],
  ["소규모 연구 계획", "질문 · 방법", "교환학생 언어 지원에 관한 소규모 연구를 350자로 제안하세요.", "두 가지 지원 방식에 참여한 학생의 주간 기록을 비교하고 면담을 통해 참여 차이의 이유를 확인한다면 한 학기 안에 실행 가능한 자료를 얻을 수 있다.", "언어 지원이 좋은지 크게 연구하겠다.", "분명한 질문과 적절한 자료 및 현실적인 범위", ["한 사람으로 세계적 결론", "질문과 관계없는 방법", "결과를 미리 확정"]],
  ["연구 초록", "압축 · 구성", "배경, 목적, 방법, 예상 의의와 한계를 포함한 350자 초록을 쓰세요.", "이 연구는 또래 피드백이 교환학생의 수정 결정에 미치는 영향을 학습 기록과 면담으로 살펴본다. 한 학기 자료라는 한계가 있으나 지원 방식 개선의 기초를 제공할 수 있다.", "이 연구는 학생에 관한 여러 재미있는 내용을 다룬다.", "연구의 목적과 방법, 의의 및 한계를 압축한 글", ["목적 없는 배경", "예상 결과를 사실로 단정", "예시만 나열"]],
  ["TOPIK II 실전 논술", "통합 · 시간 관리", "국제 교육이 일방적인 혜택이 아닌 상호 기여가 되기 위한 조건을 400자로 논하세요.", "상호 기여를 위해 학생은 개인의 성장과 사회적 책임을 연결해야 하며 기관은 문화 교류 자체를 성과로 간주하지 말고 지속적인 영향을 확인해야 한다.", "유학은 모든 사람에게 언제나 좋은 결과를 준다.", "근거, 반론과 조건을 통합해 제한된 시간에 완성한 논술", ["근거 없는 찬양", "논지 없이 분리된 생각", "입장과 반대되는 결론"]],
].map(([title, focus, prompt, model, weak, detail, distractors]) => ({ title, focus, prompt, model, weak, detail, distractors } as LevelSeed));

const koreanListening: LevelSeed[] = [
  // Ordered by difficulty for TOPIK I learners (graded stories and slow dialogues first);
  // stage IDs follow this order, so a stored pass applies to the stage now at that position.
  { title: "수준별 짧은 이야기", focus: "이야기 · 수준 비교", prompt: "같은 사건이 초급, 중급, 고급 표현으로 어떻게 달라지는지 핵심 정보와 묘사 어휘를 비교하세요.", model: "안경을 찾는 같은 상황도 수준이 높아질수록 원인, 감정과 주변 상황을 더 구체적으로 설명한다.", weak: "네 부분은 서로 관계없는 다른 이야기를 말한다.", detail: "같은 사건을 수준별 어휘와 문장 구조로 확장한 이야기", distractors: ["문법 용어만 설명하는 강의", "노래의 후렴을 반복", "대학 합격자를 발표"], media: { provider: "youtube", videoId: "cWcbK176lQs", title: "Korean Listening Practice for ALL Levels", creator: "Talk To Me In Korean", kind: "story", variety: "서울 표준어 · 수준별 이야기", sourceUrl: "https://www.youtube.com/watch?v=cWcbK176lQs", startSeconds: 15, endSeconds: 210, excerptMinutes: 3.25 } },
  { title: "세종한국어 자기소개", focus: "대화 · 초급 표준어", prompt: "이름, 국적, 직업처럼 자기소개에 사용되는 정보와 질문-대답 순서를 들으세요.", model: "화자들은 인사한 뒤 이름과 기본 정보를 묻고 답하며 처음 만난 상황의 대화를 완성한다.", weak: "두 화자는 이미 아는 사람의 과거 갈등을 토론한다.", detail: "처음 만난 두 사람이 기본 정보를 주고받는 자기소개 대화", distractors: ["병원 예약 변경", "연구 결과 발표", "음악 취향 비교"], media: { provider: "youtube", videoId: "dM1dWUQm3uE", title: "Sejong Korean Conversation 1 · Introducing", creator: "King Sejong Institute Foundation", kind: "story", variety: "표준어 · 교육용 자기소개 대화", sourceUrl: "https://www.youtube.com/watch?v=dM1dWUQm3uE", startSeconds: 35, endSeconds: 275, excerptMinutes: 4 } },
  { title: "세종한국어 인사와 안부", focus: "대화 · 관계와 높임", prompt: "관계에 따라 달라지는 인사, 안부 질문과 높임 표현을 중심으로 들으세요.", model: "화자들은 만나는 상황과 관계를 고려해 인사하고 상대의 상태를 물으며 대화를 이어 간다.", weak: "모든 화자가 관계와 상관없이 같은 반말만 사용한다.", detail: "상황과 관계에 맞는 인사와 안부 표현을 선택하는 대화", distractors: ["회사 예산 보고", "동화 속 갈등", "콘서트 순서 안내"], media: { provider: "youtube", videoId: "QA7G7lkOEHg", title: "Sejong Korean Conversation 2 · Greeting", creator: "King Sejong Institute Foundation", kind: "story", variety: "표준어 · 인사와 높임 대화", sourceUrl: "https://www.youtube.com/watch?v=QA7G7lkOEHg", startSeconds: 35, endSeconds: 275, excerptMinutes: 4 } },
  { title: "Palette · acoustic", focus: "음악 · 어쿠스틱 팝", prompt: "화자가 자신의 변화와 취향을 차분하게 설명하는 방식에 집중하세요.", model: "화자는 현재의 취향과 자아를 이전 시기와 비교하며 성장과 자기 이해를 이야기한다.", weak: "화자는 자신의 취향을 전혀 알 수 없다고 말한다.", detail: "현재의 자아와 취향을 과거와 비교하는 성찰", distractors: ["여행 경비를 계산함", "스포츠 경기 결과를 발표함", "역사 사건을 연도별로 설명함"], media: { provider: "youtube", videoId: "w7EnL9ehpfc", title: "Palette · Acoustic Version", creator: "IU Official", kind: "song", variety: "서울 표준어 · 어쿠스틱 팝", sourceUrl: "https://www.youtube.com/watch?v=w7EnL9ehpfc" } },
  { title: "세종한국어 축하 대화", focus: "대화 · 사회적 표현", prompt: "축하의 이유, 상대의 반응과 상황에 맞는 인사 표현을 구분해 들으세요.", model: "화자들은 좋은 소식을 확인하고 축하와 감사의 표현을 주고받으며 관계에 맞는 반응을 보인다.", weak: "화자들은 축하할 일을 비판하며 대화를 끝낸다.", detail: "좋은 소식에 축하와 감사를 자연스럽게 주고받는 대화", distractors: ["길을 묻는 안내", "상품 가격 흥정", "시험 규칙 낭독"], media: { provider: "youtube", videoId: "qsRTVZk70uE", title: "Sejong Korean Conversation 2 · Celebration", creator: "King Sejong Institute Foundation", kind: "story", variety: "표준어 · 축하와 감사 표현", sourceUrl: "https://www.youtube.com/watch?v=qsRTVZk70uE", startSeconds: 40, endSeconds: 280, excerptMinutes: 4 } },
  { title: "백설공주 이야기", focus: "동화 · 명료한 발음", prompt: "등장인물, 사건의 순서와 반복되는 동화 표현을 중심으로 들으세요.", model: "백설공주는 위험을 피해 새로운 친구들을 만나고 갈등을 겪는 익숙한 동화 구조를 따른다.", weak: "주인공은 처음부터 끝까지 아무 문제도 겪지 않는다.", detail: "위험, 도움과 갈등이 순서대로 이어지는 동화", distractors: ["대학교 면접 안내", "경제 뉴스 요약", "현대 록 공연"], media: { provider: "youtube", videoId: "kjrhzyTeKsY", title: "백설공주 외 · 인기 세계 명작 동화", creator: "핑크퐁", kind: "story", variety: "표준어 · 또렷한 동화 구연", sourceUrl: "https://www.youtube.com/watch?v=kjrhzyTeKsY" } },
  { title: "여행", focus: "음악 · 밝은 인디 팝", prompt: "일상에서 벗어나고 싶은 마음, 이동 이미지와 밝은 리듬의 관계를 들으세요.", model: "화자는 반복되는 일상을 잠시 떠나 새로운 장소와 자유를 경험하고 싶은 마음을 경쾌하게 표현한다.", weak: "화자는 집 밖으로 나가는 것을 두려워해 모든 계획을 취소한다.", detail: "밝은 리듬과 이동 이미지로 일상 탈출의 기대를 표현함", distractors: ["여행의 위험만 경고", "업무 성과를 평가", "과거의 이별을 후회"], media: { provider: "youtube", videoId: "xRbPAVnqtcs", title: "여행", creator: "BOL4", kind: "song", variety: "표준어 · 인디 팝", sourceUrl: "https://www.youtube.com/watch?v=xRbPAVnqtcs", startSeconds: 0, endSeconds: 215, excerptMinutes: 3.5 } },
  { title: "온라인 세종학당 안내", focus: "정보 · 학술 표준어", prompt: "기관이 제공하는 학습 방식과 이용 목적을 중심으로 들으세요.", model: "온라인 세종학당은 장소에 구애받지 않고 한국어와 한국 문화를 학습할 수 있는 과정을 소개한다.", weak: "영상은 한국 여행 상품만 판매한다.", detail: "온라인으로 한국어와 문화를 학습할 수 있는 기관 안내", distractors: ["대학 입학 결과 발표", "음악 공연 예고", "사투리만 배우는 강좌"], media: { provider: "youtube", videoId: "DJg3pVLbpSQ", title: "Online King Sejong Institute", creator: "King Sejong Institute Foundation", kind: "story", variety: "표준어 · 공식 안내", sourceUrl: "https://www.youtube.com/watch?v=DJg3pVLbpSQ" } },
  { title: "어떻게 이별까지 사랑하겠어", focus: "음악 · 발라드", prompt: "사랑과 이별을 대조하는 핵심 정서와 느린 발음의 연결을 들으세요.", model: "노래는 사랑하는 사람과 이별이라는 상황을 구분하며 관계를 놓기 어려운 감정을 표현한다.", weak: "화자는 이별에 아무 감정도 느끼지 않는다.", detail: "사랑과 이별을 대조하며 놓기 어려운 감정을 표현함", distractors: ["새 직장을 축하함", "여행지를 추천함", "빠른 랩으로 정책을 비판함"], media: { provider: "youtube", videoId: "m3DZsBw5bnE", title: "어떻게 이별까지 사랑하겠어, 널 사랑하는 거지", creator: "AKMU", kind: "song", variety: "표준어 · 서정 발라드", sourceUrl: "https://www.youtube.com/watch?v=m3DZsBw5bnE" } },
  { title: "이야기 대화 코스", focus: "대화 · 중급 자연 속도", prompt: "두 화자의 경험, 동의와 다른 관점을 나타내는 반응 표현을 구분해 들으세요.", model: "화자들은 친숙한 주제를 자신의 경험과 연결하고 짧은 반응으로 동의하거나 관점을 보완한다.", weak: "한 사람이 단어 목록을 쉬지 않고 읽는다.", detail: "경험과 관점을 자연스러운 반응 표현으로 이어 가는 중급 대화", distractors: ["문법 문제의 답만 발표", "뉴스 제목만 반복", "노래 없이 춤 동작 설명"], media: { provider: "youtube", videoId: "uNHfC7pbcbU", title: "Korean Listening Practice with Iyagi", creator: "Talk To Me In Korean", kind: "story", variety: "서울 표준어 · 중급 자연 대화", sourceUrl: "https://www.youtube.com/watch?v=uNHfC7pbcbU", startSeconds: 20, endSeconds: 140, excerptMinutes: 2 } },
  { title: "봄날", focus: "음악 · K-pop", prompt: "계절 이미지와 기다림의 정서가 어떻게 연결되는지 들으세요.", model: "겨울과 봄의 변화를 사용해 그리움, 거리와 다시 만날 희망을 표현한다.", weak: "계절은 감정과 아무 관련 없이 날씨 정보로만 제시된다.", detail: "겨울에서 봄으로 가는 이미지가 그리움과 재회의 희망을 나타냄", distractors: ["여름 휴가 계획을 확정함", "친구와의 관계를 완전히 부정함", "경제 성장률을 비교함"], media: { provider: "youtube", videoId: "xEeFrLSkMm8", title: "봄날 · Spring Day", creator: "BTS", kind: "song", variety: "표준어 · K-pop 발라드", sourceUrl: "https://www.youtube.com/watch?v=xEeFrLSkMm8" } },
  { title: "주저하는 연인들을 위해", focus: "음악 · 인디 록", prompt: "주저함, 고백과 관계가 시작되기를 바라는 마음이 어떤 표현으로 반복되는지 들으세요.", model: "화자는 망설임 속에서도 상대와 같은 마음이기를 바라며 관계를 시작할 용기를 조심스럽게 요청한다.", weak: "화자는 관계를 시작할 생각이 전혀 없다고 단정한다.", detail: "망설임과 기대가 함께 나타나는 조심스러운 고백", distractors: ["이미 끝난 관계를 비난", "학업 계획을 발표", "빠른 결정을 강요"], media: { provider: "youtube", videoId: "GpQ222I1ULc", title: "주저하는 연인들을 위해", creator: "JANNABI", kind: "song", variety: "표준어 · 레트로 인디 록", sourceUrl: "https://www.youtube.com/watch?v=GpQ222I1ULc", startSeconds: 0, endSeconds: 255, excerptMinutes: 4 } },
  { title: "자연스러운 한국어 대화", focus: "대화 · 표준어", prompt: "두 화자의 관계, 대화의 중심 주제와 반응 표현을 메모하세요.", model: "두 화자는 자연스러운 속도로 경험과 의견을 주고받으며 상대의 말에 짧게 반응한다.", weak: "한 사람이 준비한 글을 혼자 읽는다.", detail: "두 화자가 경험과 의견을 자연스럽게 주고받는 대화", distractors: ["뉴스를 한 사람이 낭독함", "노래 가사를 설명함", "시험 날짜만 안내함"], media: { provider: "youtube", videoId: "6Y7VwFR5cDg", title: "1 HOUR Natural Korean Conversation", creator: "Talk To Me In Korean", kind: "story", variety: "서울 표준어 · 자연 대화", sourceUrl: "https://www.youtube.com/watch?v=6Y7VwFR5cDg" } },
  { title: "한 페이지가 될 수 있게", focus: "음악 · 밴드 록", prompt: "빠른 밴드 리듬 속에서 반복되는 시간과 추억의 이미지를 찾으세요.", model: "함께한 시간을 한 페이지에 비유하며 현재의 순간이 좋은 기억으로 남기를 바란다.", weak: "화자는 모든 추억을 즉시 잊고 싶어 한다.", detail: "함께한 순간을 기억에 남을 한 페이지로 비유함", distractors: ["시험 답안을 한 장으로 줄임", "과거를 모두 부정함", "도시 교통을 설명함"], media: { provider: "youtube", videoId: "vnS_jn2uibs", title: "한 페이지가 될 수 있게", creator: "DAY6", kind: "song", variety: "표준어 · 팝 록", sourceUrl: "https://www.youtube.com/watch?v=vnS_jn2uibs" } },
  { title: "Feel the Rhythm of Korea", focus: "음악 · 판소리 퓨전", prompt: "전통적인 창법과 현대적인 리듬이 어떻게 함께 사용되는지 관찰하세요.", model: "판소리의 반복적이고 강한 발성과 현대적인 리듬을 결합해 서울의 이미지를 새롭게 보여 준다.", weak: "전통 요소 없이 조용한 피아노 연주만 들린다.", detail: "판소리 발성과 현대 리듬을 결합한 서울 이미지", distractors: ["학술 강연의 차분한 설명", "서양 고전 음악 독주", "대화 없는 뉴스 화면"], media: { provider: "youtube", videoId: "3P1CnWI62Ik", title: "Feel the Rhythm of KOREA: SEOUL", creator: "한국관광공사", kind: "song", variety: "판소리 발성 · 얼터너티브 팝", sourceUrl: "https://www.youtube.com/watch?v=3P1CnWI62Ik" } },
  { title: "공부와 기억에 관한 대화", focus: "팟캐스트 · 빠른 대화", prompt: "화자들이 제시하는 공부 방법과 서로 다른 의견을 구분해 들으세요.", model: "화자들은 암기와 공부 습관을 이야기하며 각 방법의 장점과 한계를 비교한다.", weak: "화자들은 공부와 관련 없는 여행 일정만 정한다.", detail: "공부 습관과 기억 방법을 비교하는 빠른 대화", distractors: ["요리 순서를 설명하는 방송", "한 사람이 동화를 읽는 영상", "음악 장르를 순위로 정함"], media: { provider: "youtube", videoId: "hUixFwqpL18", title: "공부와 기억법 이야기", creator: "우왕좌왕 팟캐스트", kind: "story", variety: "표준어 · 자연 속도 팟캐스트", sourceUrl: "https://www.youtube.com/watch?v=hUixFwqpL18" } },
  { title: "나는 나비", focus: "음악 · 한국 록", prompt: "애벌레, 날개와 비행의 이미지가 성장과 도전에 어떻게 연결되는지 들으세요.", model: "나비가 되는 과정은 어려움을 견디고 자신의 가능성을 향해 나아가는 성장의 비유로 사용된다.", weak: "노래는 곤충의 생태를 객관적으로만 설명한다.", detail: "나비의 변화와 비행을 성장과 도전의 비유로 사용함", distractors: ["실패하면 바로 포기해야 함", "여행 장소를 추천", "관계의 오해를 해명"], media: { provider: "youtube", videoId: "TGQR63oqFIM", title: "나는 나비", creator: "YB", kind: "song", variety: "표준어 · 한국 록", sourceUrl: "https://www.youtube.com/watch?v=TGQR63oqFIM", startSeconds: 0, endSeconds: 240, excerptMinutes: 4 } },
  { title: "DINOSAUR", focus: "음악 · 일렉트로 팝", prompt: "어린 시절의 두려움이 공룡 이미지와 가족의 기억을 통해 어떻게 나타나는지 들으세요.", model: "반복되는 공룡은 어린 시절의 불안과 위협을 상징하고 가족의 장면은 그 기억의 배경을 만든다.", weak: "노래는 공룡의 과학적 특징을 설명한다.", detail: "공룡 이미지로 어린 시절의 두려움과 기억을 표현함", distractors: ["박물관 관람 순서 안내", "가족과의 갈등이 전혀 없음", "현재의 직장 생활을 보고"], media: { provider: "youtube", videoId: "8Oz7DG76ibY", title: "DINOSAUR", creator: "AKMU", kind: "song", variety: "표준어 · 일렉트로 팝", sourceUrl: "https://www.youtube.com/watch?v=8Oz7DG76ibY", startSeconds: 0, endSeconds: 240, excerptMinutes: 4 } },
  { title: "운수 좋은 날", focus: "오디오북 · 감정", prompt: "사건의 출발점, 인물 관계와 긴장감이 커지는 단서를 들으세요.", model: "비 오는 날 인력거꾼 김첨지는 이상하게 손님이 이어져 돈을 많이 벌지만, 앓는 아내에 대한 불안이 점점 커지고 설렁탕을 사 들고 돌아온 집에서 아내의 죽음을 마주한다.", weak: "김첨지는 번 돈으로 가족과 함께 행복한 저녁을 먹는다.", detail: "계속되는 행운이 오히려 불길한 예감과 긴장을 키운다", distractors: ["김첨지가 새 인력거를 사러 시장에 감", "아내가 친정으로 여행을 떠남", "친구 치삼이 김첨지에게 일자리를 줌"], media: { provider: "youtube", videoId: "wtJlU7V7FRM", title: "운수 좋은 날 · 현진건 (1924) 낭독", creator: "금천문화재단 도서관 · 소리Book", kind: "story", variety: "표준어 · 성우 낭독, 1920년대 문체", sourceUrl: "https://www.youtube.com/watch?v=wtJlU7V7FRM" } },
  { title: "I", focus: "음악 · 팝과 랩", prompt: "과거의 어려움, 자기 발견과 앞으로 나아가는 이미지가 어떻게 연결되는지 들으세요.", model: "화자는 힘든 시간을 지나 자신의 가능성을 발견하고 더 넓은 곳으로 나아가려는 태도를 표현한다.", weak: "화자는 변화할 가능성을 완전히 포기한다.", detail: "과거의 제약을 넘어 자기 가능성을 확인하는 성장 서사", distractors: ["다른 사람의 성공만 비판", "여행 경비를 계산", "관계의 이별만 묘사"], media: { provider: "youtube", videoId: "4OrCA1OInoo", title: "I", creator: "TAEYEON feat. Verbal Jint", kind: "song", variety: "표준어 · 팝 보컬과 랩", sourceUrl: "https://www.youtube.com/watch?v=4OrCA1OInoo", startSeconds: 0, endSeconds: 230, excerptMinutes: 3.75 } },
];

const koreanPronunciation: LevelSeed[] = [
  ["자기소개 또박또박", "속도 · 핵심어", "45초 동안 전공과 관련 경험을 포함해 자기소개를 녹음하세요.", "저는 국제경영을 공부하려고 준비하고 있으며 학교 시장 프로젝트를 통해 목표를 구체화했습니다.", "모든 말을 쉬지 않고 빠르게 읽습니다.", "전공과 구체적인 경험을 또렷하게 강조하는 것", ["조사만 강조하는 것", "가능한 한 빨리 말하는 것", "모든 쉼을 없애는 것"]],
  ["의미 단위", "끊어 읽기 · 의미", "문장의 의미가 바뀌는 곳에서 쉬며 녹음하세요.", "과정을 비교한 후 / 무역 분석과 지역 전문성을 연결하는 / 이 전공을 선택했습니다.", "한 글자마다 쉽니다.", "의미 단위의 경계에서 자연스럽게 쉬는 것", ["이름 중간에서만 쉬는 것", "쉼을 모두 없애는 것", "마지막 말을 작게 하는 것"]],
  ["받침 명료도", "받침 · 조사", "받침과 조사를 생략하지 않고 두 번 읽으세요.", "프로젝트를 통해 분석 능력과 정확한 의사소통 능력을 길렀습니다.", "빨리 말하려고 받침을 생략합니다.", "문법 정보를 주는 받침과 조사를 분명히 발음하는 것", ["모든 받침 뒤에 모음 추가", "첫 단어만 강조", "단어를 모두 연결"]],
  ["이유의 억양", "강조 · 결론", "‘왜 한국인가요?’에 60초 동안 답하세요.", "한국은 제 학업 질문에 필요한 지역적 맥락을 제공하기 때문에 의도적으로 선택했습니다.", "모든 문장의 끝을 질문처럼 올립니다.", "중심 이유를 강조하고 문장 끝을 안정적으로 내리는 것", ["모든 끝을 올리는 것", "한 번에 숨 없이 말하는 것", "모든 단어의 크기를 높이는 것"]],
  ["자연스러운 수정", "고쳐 말하기 · 유창성", "답변 중 한 번 자연스럽게 고쳐 말해 보세요.", "더 정확히 말씀드리면, 그 경험이 관심을 만든 것이 아니라 제가 공부할 문제를 구체화했습니다.", "계속 사과하고 처음부터 다시 시작합니다.", "짧은 수정 표현 뒤에 더 분명한 내용을 말하는 것", ["답변을 포기하는 것", "더 빨리 말해 숨기는 것", "같은 문장을 반복하는 것"]],
  ["숫자와 고유명사", "숫자 · 정확성", "숫자와 연도가 포함된 성과를 소개하세요.", "2025년에 5명의 팀원과 함께 참여율을 17퍼센트포인트 높였습니다.", "숫자를 모두 빠르게 읽습니다.", "숫자를 의미 있는 단위로 나누어 정확히 말하는 것", ["숫자를 ‘많이’로 바꾸는 것", "연도만 강조하는 것", "이름을 작게 말하는 것"]],
  ["긴 답변 구조", "표지 표현 · 호흡", "도입, 예시, 결론이 있는 75초 답변을 녹음하세요.", "가장 중요한 이유는 학업입니다. 예를 들어 수출 모의 활동에서 지식의 부족을 확인했습니다. 따라서 국제 전략을 체계적으로 배우고 싶습니다.", "같은 높이로 계속 읽습니다.", "세 부분을 표지 표현과 짧은 쉼으로 구분하는 것", ["뜻 없이 외우는 것", "명사 중간에서 쉬는 것", "결론을 빼는 것"]],
  ["예상 밖 질문", "생각할 시간 · 침착함", "약점에 관한 질문을 듣고 5초 준비 후 답하세요.", "현재의 한계는 한국어 수준이지만 매일 듣기와 주간 오답 검토로 보완하고 있습니다.", "모든 쉼을 의미 없는 소리로 채웁니다.", "잠깐 조용히 생각한 뒤 직접 답하는 것", ["생각해서 미안하다고 하는 것", "질문을 바꾸는 것", "내용을 정하기 전에 말하는 것"]],
  ["전공 용어 설명", "전문어 · 쉬운 설명", "전공 용어 하나를 면접관에게 쉽게 설명하세요.", "시장 세분화란 비슷한 필요를 가진 소비자를 그룹으로 나누어 전략을 정하는 과정입니다.", "어려운 용어를 더 많이 사용합니다.", "전문어 뒤에 쉬운 정의와 예시를 붙이는 것", ["정의 없이 영어만 쓰는 것", "용어를 여러 번 반복", "목소리를 낮추는 것"]],
  ["GKS 면접 시뮬레이션", "자연스러움 · 정확성", "동기, 근거, 학업 계획과 기여를 연결해 2분간 녹음하세요.", "목표는 구체적으로, 준비는 근거로, 학업 계획은 다음 행동으로 설명하겠습니다.", "질문과 상관없이 외운 글을 말합니다.", "질문에 반응하면서 핵심 주장을 정확히 유지하는 것", ["속도를 최대화하는 것", "강조를 없애는 것", "근거 없는 최고 표현"]],
  ["질문 확인하기", "상호 작용 · 정확성", "뜻이 두 가지로 해석되는 면접 질문을 정중하게 확인한 뒤 답하세요.", "질문의 초점을 확인하고 싶습니다. 학업 준비와 봉사 경험 중 어느 부분을 중심으로 말씀드리면 될까요?", "무슨 말인지 모르겠습니다. 다른 질문을 해 주세요.", "질문을 피하지 않으면서 필요한 정보를 정중하게 확인하는 것", ["추측해서 다른 주제로 답함", "질문을 공격적으로 반복", "구조 없이 두 답을 모두 말함"]],
  ["연음과 경계", "연음 · 받침", "‘한국에서 얻은 경험을 학업에 적용했습니다’를 천천히 읽고 자연스러운 속도로 다시 녹음하세요.", "단어 사이에서는 자연스럽게 이어지지만 ‘얻은’, ‘경험’, ‘적용했습니다’의 받침과 의미는 분명하게 들려야 합니다.", "모든 음절을 분리하거나 받침을 전부 없앱니다.", "자연스러운 연음과 중요한 형태의 명료도를 함께 유지하는 것", ["조사를 모두 생략", "속도만 높임", "문장 중간 의미 경계를 없앰"]],
  ["평음·경음·격음", "자음 대조 · 명료도", "달–딸–탈, 불–뿔–풀을 포함한 짧은 문장을 세 번 녹음하세요.", "달, 딸, 탈과 불, 뿔, 풀은 성대의 긴장과 공기의 세기를 다르게 해 구별해야 합니다.", "세 자음을 모두 비슷한 세기로 발음합니다.", "평음, 경음과 격음의 차이를 과장 없이 분명히 만드는 것", ["모음만 크게 말함", "단어 뒤에 새 모음을 추가", "빠르게 반복해 차이를 숨김"]],
  ["가능성과 확신", "억양 · 태도", "예상되는 프로젝트 성과와 아직 확인이 필요한 부분을 한 답변에서 구분하세요.", "멘토링은 초기 참여를 높일 가능성이 있지만 장기적인 효과는 추가 자료로 확인해야 합니다.", "이 방법은 모든 문제를 확실히 해결합니다.", "억양과 표현을 통해 가능성과 확정된 사실을 구분하는 것", ["한계를 아주 작게 말함", "중심 주장을 삭제", "모든 문장 끝을 올림"]],
  ["백분율 설명", "숫자 · 단위", "35%, 52%와 17퍼센트포인트의 차이를 60초 동안 설명하세요.", "참여율은 35퍼센트에서 52퍼센트로 올랐으며 차이는 17퍼센트가 아니라 17퍼센트포인트입니다.", "숫자가 약 17 정도 올랐습니다.", "수치와 단위를 의미 단위로 나누어 오해 없이 전달하는 것", ["정확한 수치를 ‘많이’로 바꿈", "모든 숫자를 빠르게 읽음", "퍼센트만 강조"]],
  ["정중한 반대", "양보 · 어조", "면접관의 가정에 동의하지 않을 때 방어적으로 들리지 않게 답하세요.", "그 우려가 생길 수 있다는 점은 이해합니다. 다만 제 경험에서는 구조화된 지원이 말씀하신 위험을 줄이는 데 도움이 되었습니다.", "그 생각은 틀렸고 제 경험이 증명합니다.", "상대를 인정한 뒤 다른 입장과 근거를 차분하게 제시하는 것", ["근거와 달라도 무조건 동의", "쟁점을 완전히 피함", "비꼬는 말투 사용"]],
  ["실패 경험 이야기", "과거 표현 · 순서", "상황, 문제, 행동과 결과가 있는 90초 경험담을 녹음하세요.", "공급 업체가 갑자기 참여를 취소해서 대안을 비교했고 두 팀에 연락한 뒤 최종 결정을 지도교사에게 보고했습니다.", "문제가 있었지만 나중에는 다 잘되었습니다.", "사건의 순서와 완료된 행동을 과거 표현으로 분명히 전달하는 것", ["시제를 계속 바꿈", "배경만 길게 설명", "결과를 말하지 않음"]],
  ["꼬리 질문 두 개", "듣기 · 적응", "지원 동기에 답한 뒤 ‘근거는 무엇인가요?’와 ‘계획을 바꿀 조건은 무엇인가요?’에 각각 답하세요.", "첫 질문에는 구체적인 사례가 필요하고 두 번째 질문에는 조건과 현실적인 수정 방법이 필요합니다.", "두 질문에 처음 답변을 그대로 반복합니다.", "새로운 질문의 목적에 맞게 내용과 구조를 바꾸는 것", ["도입을 더 길게 외움", "질문이 끝나기 전에 답함", "근거와 조건을 같은 것으로 처리"]],
  ["전공 설명과 예시", "전문어 · 청자 고려", "전공 개념 하나를 정의하고 한국과 스페인의 사례를 각각 하나씩 들어 100초 동안 설명하세요.", "시장 세분화를 쉬운 말로 정의한 뒤 두 나라의 소비자 특성을 비교하면 개념과 적용을 함께 보여 줄 수 있습니다.", "어려운 전문 용어를 가능한 한 많이 사용합니다.", "정의, 두 사례와 비교의 목적을 청자가 따라갈 수 있게 말하는 것", ["정의 없이 사례만 나열", "영어 용어만 반복", "두 나라 중 하나만 설명"]],
  ["GKS 모의 면접 완주", "통합 · 대응력", "자기소개, 동기, 실패, 윤리적 상황과 졸업 후 기여를 포함한 4분 모의 면접을 완료하세요.", "각 질문에 먼저 직접 답하고 관련된 근거 하나를 제시한 뒤 다음 질문 전에 짧게 생각하겠습니다.", "모든 질문을 포함한 하나의 외운 연설을 합니다.", "여러 질문에서 명료도와 자연스러운 대응을 끝까지 유지하는 것", ["고급 어휘 수만 늘림", "생각하는 쉼을 모두 제거", "모든 답에 같은 억양 사용"]],
].map(([title, focus, prompt, model, weak, detail, distractors]) => ({ title, focus, prompt, model, weak, detail, distractors } as LevelSeed));

type Raw = RawTestQuestion;

/** Two other stages of the same skill, spread across the path, for realistic distractors. */
function otherSeeds(seeds: readonly LevelSeed[], index: number): [LevelSeed, LevelSeed] {
  const pick = (step: number) => seeds[(index + step) % seeds.length];
  const first = pick(7);
  const second = pick(13) === first ? pick(3) : pick(13);
  return [first, second];
}

/** "Which response answers this task?": the model against good answers to other tasks. */
function relevance(language: TestLanguage, id: string, seed: LevelSeed, others: readonly LevelSeed[]): Raw {
  const isKo = language === "ko";
  return {
    id, skill: isKo ? "과제 적합성" : "Task fit", passage: seed.prompt,
    prompt: isKo ? "이 과제에 직접 답하는 것은 무엇입니까?" : "Which response answers this task directly?",
    options: [seed.model, others[0].model, others[1].model, seed.weak], correctIndex: 0,
    explanation: isKo ? `좋은 답은 다른 과제가 아니라 이 과제의 요구(${seed.detail})에 답합니다.` : `A strong answer meets this task's requirement (${seed.detail}), not another task's.`,
    improvement: isKo ? "쓰거나 말하기 전에 과제의 요구를 한 문장으로 정리하세요." : "Restate the task in one sentence before you write or speak.",
  };
}

/** "Which response is too general?": spotting the weak answer among real ones. */
function weakResponse(language: TestLanguage, id: string, seed: LevelSeed, others: readonly LevelSeed[]): Raw {
  const isKo = language === "ko";
  return {
    id, skill: isKo ? "약한 답 찾기" : "Spot the weak answer", passage: seed.prompt,
    prompt: isKo ? "이 과제의 기준을 충족하지 못하는 답은 무엇입니까?" : "Which response does not meet the task?",
    options: [seed.weak, seed.model, others[0].model, others[1].model], correctIndex: 0,
    explanation: isKo ? `이 답은 일반적인 평가에 그쳐 ${seed.detail}을 보여 주지 못합니다.` : `It stays general and does not show ${seed.detail}.`,
    improvement: isKo ? "일반적인 평가를 행동, 이유 또는 결과로 바꾸세요." : "Replace general evaluation with an action, reason or result.",
  };
}

/** Cumulative review: an earlier stage's model question, asked again. */
function reviewModel(language: TestLanguage, skill: LegacyTestSkill, id: string, earlier: LevelSeed): Raw & { source: LevelSeed } {
  const isKo = language === "ko";
  return {
    source: earlier,
    id, skill: isKo ? "누적 복습" : "Cumulative review",
    passage: skill === "listening" ? undefined : earlier.prompt,
    prompt: skill === "listening" ? (isKo ? `이전 단계(${earlier.title})의 내용을 가장 정확하게 요약한 문장은 무엇입니까?` : `Which sentence best summarises the earlier stage (${earlier.title})?`) : (isKo ? "이 과제에 더 효과적인 답은 무엇입니까?" : "Which response is more effective for this task?"),
    options: [earlier.model, earlier.weak, ...earlier.distractors.slice(0, 2)], correctIndex: 0,
    explanation: isKo ? `핵심은 ${earlier.detail}입니다.` : `It shows ${earlier.detail}.`,
    improvement: isKo ? "이전 단계의 피드백을 이번 답에도 적용하세요." : "Apply the earlier stage's feedback to this answer too.",
  };
}

function questions(language: TestLanguage, skill: LegacyTestSkill, index: number, seeds: readonly LevelSeed[]): TestQuestion[] {
  const level = index + 1;
  const seed = seeds[index];
  const others = otherSeeds(seeds, index);
  const id = `${language}-${skill}-${level}`;
  const isKo = language === "ko";
  const common = { passage: skill === "pronunciation" ? seed.model : undefined, audioText: skill === "listening" && !seed.media ? seed.model : undefined };
  return varyAnswerPositions([
    {
      id: `${id}-main`, skill: isKo ? "핵심 이해" : "Core task", ...common,
      prompt: skill === "listening" ? (isKo ? "영상의 중심 내용으로 가장 알맞은 것은 무엇입니까?" : "Which option best captures the video's main idea?") : (isKo ? "이 과제에서 가장 중요한 것은 무엇입니까?" : "What is the most important requirement in this task?"),
      options: [seed.detail, ...seed.distractors], correctIndex: 0,
      explanation: isKo ? `핵심은 ${seed.detail}입니다.` : `The response must show ${seed.detail}.`,
      improvement: isKo ? "질문의 요구 사항을 한 문장으로 먼저 정리하세요." : "Restate the exact task in one sentence before responding.",
    },
    {
      id: `${id}-model`, skill: isKo ? "좋은 모델" : "Effective model",
      prompt: skill === "listening" ? (isKo ? "영상의 내용을 가장 정확하게 요약한 문장을 고르세요." : "Choose the most accurate summary of the video.") : (isKo ? "더 효과적인 표현을 고르세요." : "Choose the more effective response."),
      passage: skill === "listening" ? undefined : seed.prompt,
      options: [seed.weak, seed.model, others[0].model, others[1].weak], correctIndex: 1,
      explanation: isKo ? "구체적인 내용과 논리 관계가 드러납니다." : "It gives specific content and makes the relationship between ideas clear.",
      improvement: isKo ? "일반적인 평가 대신 행동, 이유 또는 결과를 제시하세요." : "Replace general evaluation with an action, reason or result.",
    },
    // The fourth item becomes a recall of the previous stage (connectPracticeStages).
    weakResponse(language, `${id}-weak`, seed, others),
    skill === "listening" && seed.media ? {
      id: `${id}-official`, skill: isKo ? "시험 인식" : "Assessment awareness",
      prompt: isKo ? "이번 영상에서 집중해야 할 발화 유형은 무엇입니까?" : "Which delivery variety should you focus on in this video?",
      options: [seed.media.variety, isKo ? "무음 자료" : "Silent material", isKo ? "스페인어 공식 연설" : "Formal speech in Spanish", isKo ? "기계음만 사용" : "Synthetic speech only"], correctIndex: 0,
      explanation: isKo ? `이번 자료는 ${seed.media.variety}에 집중합니다.` : `This resource focuses on ${seed.media.variety}.`,
      improvement: isKo ? "발음뿐 아니라 속도, 리듬과 감정도 함께 메모하세요." : "Note pace, rhythm and emotion as well as pronunciation.",
    } : relevance(language, `${id}-relevance`, seed, others),
  ], level, language, seed);
}

function challenges(language: TestLanguage, skill: LegacyTestSkill, index: number, seeds: readonly LevelSeed[]): TestQuestion[] {
  const level = index + 1;
  const seed = seeds[index];
  const others = otherSeeds(seeds, index);
  const id = `${language}-${skill}-${level}`;
  const isKo = language === "ko";
  return varyAnswerPositions([
    {
      id: `${id}-challenge-edit`, skill: isKo ? "정교화" : "Refinement",
      passage: seed.weak,
      prompt: isKo ? "위의 첫 답변을 이 과제에 맞게 가장 잘 고친 것은 무엇입니까?" : "Which revision best improves the first response above for this task?",
      options: [seed.model, seed.weak, others[0].model, others[1].weak], correctIndex: 0,
      explanation: isKo ? `개선된 답은 ${seed.detail}을 보여 줍니다.` : `The revision demonstrates ${seed.detail}.`,
      improvement: isKo ? "추상적인 말을 검증 가능한 내용으로 바꾸세요." : "Turn abstract language into verifiable content.",
    },
    // Retakes reach further back: two stages, or a weak-answer check on the first stages.
    index >= 2 ? reviewModel(language, skill, `${id}-challenge-review`, seeds[index - 2]) : weakResponse(language, `${id}-challenge-weak`, seed, others),
  ], level + 2, language, seed);
}

function buildStages(language: TestLanguage, skill: LegacyTestSkill, seeds: LevelSeed[]): TestStage[] {
  const isKo = language === "ko";
  const icons: Record<LegacyTestSkill, string> = { writing: isKo ? "쓰" : "✎", listening: isKo ? "듣" : "◖", pronunciation: isKo ? "말" : "🎙" };
  const mode: ProductionMode = skill === "writing" ? "writing" : skill === "listening" ? "listening" : "speaking";
  return seeds.map((seed, index) => ({
    id: `${language}-${skill}-${String(index + 1).padStart(2, "0")}`,
    order: index + 1,
    skill,
    icon: icons[skill],
    title: seed.title,
    description: seed.detail,
    focus: seed.focus,
    estimatedMinutes: (skill === "listening" ? 10 : 7) + Math.floor(index / 3),
    passScore: 70,
    media: seed.media ? {
      ...seed.media,
      startSeconds: seed.media.startSeconds ?? 0,
      endSeconds: seed.media.endSeconds ?? 180,
      excerptMinutes: seed.media.excerptMinutes ?? 3,
    } : undefined,
    productionTask: {
      mode,
      prompt: seed.prompt,
      instructions: skill === "listening"
        ? (isKo ? "YouTube 영상을 먼저 한 번 듣고, 어려운 부분만 다시 확인한 뒤 문제로 이동하세요." : "Watch the YouTube resource once, replay only difficult sections, then continue to the questions.")
        : skill === "pronunciation"
          ? (isKo ? "먼저 핵심어를 표시하고 녹음한 뒤 내용, 발음과 속도를 스스로 확인하세요." : "Mark key words, record, then review meaning, pronunciation and pace.")
          : (isKo ? "초안을 작성한 뒤 내용, 구조와 문어체를 차례로 확인하세요." : "Draft first, then review content, structure and academic register."),
      checklist: skill === "listening"
        ? (isKo ? ["숫자와 전환 표현을 메모함", "중심 내용과 세부 정보를 구분함", "답을 고르기 전 전체 의미를 확인함"] : ["Note numbers and contrast signals", "Separate main idea from detail", "Check the whole meaning before choosing"])
        : skill === "pronunciation"
          ? (isKo ? ["핵심어가 들림", "의미 단위로 자연스럽게 쉼", "녹음을 듣고 한 가지를 수정함"] : ["Key words are audible", "Pauses follow meaning units", "One point is revised after playback"])
          : (isKo ? ["모든 요구 사항에 답함", "구체적인 근거나 예시가 있음", "문어체와 연결을 검토함"] : ["Every part of the task is answered", "Evidence or a concrete example is included", "Register and cohesion are reviewed"]),
      minimumCharacters: skill === "writing" ? (isKo ? writingLengthFromPrompt(seed.prompt)?.minimum ?? 80 : 320) : undefined,
      minimumWords: skill === "writing" && !isKo ? writingLengthFromPrompt(seed.prompt)?.minimum ?? 100 : undefined,
      maximumWords: skill === "writing" && !isKo ? writingLengthFromPrompt(seed.prompt)?.maximum ?? 120 : undefined,
      targetSeconds: skill === "pronunciation" ? 45 + Math.min(index * 8, 75) : undefined,
      retakeInstruction: skill === "writing"
        ? (isKo ? "재시도: 같은 주장을 유지하되 반대 관점 한 문장과 구체적인 근거를 추가하세요." : "Retake: preserve your claim, add one counterpoint and one verifiable detail.")
        : skill === "listening"
          ? (isKo ? "재시도: 자막 없이 듣고 근거가 나온 시간을 메모하세요." : "Retake: listen without subtitles and note the timestamp supporting your answer.")
          : (isKo ? "재시도: 첫 녹음보다 천천히 말하고 한 가지 자연스러운 수정 표현을 사용하세요." : "Retake: speak more slowly than before and include one natural self-correction."),
    },
    questions: questions(language, skill, index, seeds),
    challengeQuestions: challenges(language, skill, index, seeds),
  }));
}

function makeTrack(language: TestLanguage): TestTrack {
  const isKo = language === "ko";
  const reading = buildFoundationStages(language, "reading");
  const grammar = buildFoundationStages(language, "grammar");
  const vocabulary = buildFoundationStages(language, "vocabulary");
  const writing = buildStages(language, "writing", isKo ? koreanWriting : englishWriting);
  const listening = buildStages(language, "listening", isKo ? koreanListening : englishListening);
  const pronunciation = buildStages(language, "pronunciation", isKo ? koreanPronunciation : englishPronunciation);
  return {
    language,
    label: isKo ? "TOPIK I → II · 한국어 역량" : "English B1/B2 → C1",
    shortLabel: isKo ? "한" : "EN",
    target: isKo ? "TOPIK I 기반 → TOPIK II 3급" : "B1/B2 foundation → C1 readiness",
    sourceLabel: isKo ? "TOPIK official learning and IBT practice · pronunciation is GKS interview preparation" : "IELTS official Academic test format · adapted as non-official GKS preparation",
    sourceUrl: isKo ? "https://www.topik.go.kr/" : "https://ielts.org/organisations/ielts-for-organisations/test-types/ielts-academic-test/academic-test-format-in-detail",
    // Authored banks are not attached here: they load lazily with the practice screens (exercises/load.ts).
    stages: [reading, grammar, vocabulary, writing, listening, pronunciation].flatMap((stages) =>
      connectPracticeStages(language, [...stages, ...buildExtensionStages(language, stages[0].skill)])),
  };
}

export const practiceTestTracks: Record<TestLanguage, TestTrack> = {
  en: makeTrack("en"),
  ko: makeTrack("ko"),
};

export { TESTS_PER_SKILL, TESTS_PER_LANGUAGE } from "./practice-test-metadata";
