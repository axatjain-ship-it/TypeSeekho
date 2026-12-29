
export type TypingTestDifficulty = 'easy' | 'medium' | 'hard';

export interface TypingTestPassage {
  id: string;
  title: string;
  difficulty: TypingTestDifficulty;
  text: string;
  wordCount: number;
}

function createPassage(
  id: string,
  title: string,
  difficulty: TypingTestDifficulty,
  sections: readonly string[],
): TypingTestPassage {
  const text = sections.join('\n\n').trim();

  return {
    id,
    title,
    difficulty,
    text,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}

// -----------------------------------------------------------------------------
// EASY: Common words, short sentences, simple sentence structure.
// -----------------------------------------------------------------------------

const easySections = {
  dailyLife: `Every morning, Maya wakes up early and opens her window. She likes to feel the cool air and hear the birds outside. The sun slowly rises above the houses, and the street becomes bright. She makes her bed, washes her face, and gets ready for the day. Her mother prepares breakfast in the kitchen. They often eat bread, fruit, and warm milk together. Maya checks her school bag before leaving home. She makes sure that her books, pens, and lunch box are inside. Her brother is usually still asleep, so she walks quietly past his room. At the front door, she puts on her shoes and says goodbye to her family. The walk to school takes about fifteen minutes. She enjoys seeing the shops open and watching people start their day. Sometimes she meets her friend near the park. They walk together and talk about their plans. By the time they reach school, the morning feels full of energy.`,

  family: `A family can make a house feel like a home. Each person has a different role, and everyone helps in small ways. A father may cook dinner, while a mother waters the plants. Children can arrange their books, clean their rooms, or help set the table. These simple tasks teach people to care for one another. On weekends, families often spend more time together. They may visit a park, play a game, or watch a film. Some families enjoy long walks in the evening. Others like to sit together and share stories. A good conversation can make an ordinary day special. People do not always agree, but listening helps them understand each other. When someone has a hard day, a kind word can bring comfort. A family does not need to be perfect. What matters is the time, care, and respect that people share. Small acts of kindness can build strong bonds. Even a simple meal together can become a happy memory that lasts for years.`,

  nature: `The world around us is full of simple wonders. A small garden can have many kinds of plants, flowers, and insects. Green leaves catch the light, while bright flowers bring color to the space. Bees move from one flower to another in search of food. Butterflies rest on leaves before flying away. A tree gives shade on a hot day and offers a home to birds. After rain, the ground smells fresh and clean. Small drops of water sit on the grass like tiny beads. In the morning, the sky may be clear and blue. In the evening, soft clouds can turn orange and pink. People often walk outside to enjoy these changes. Some grow flowers at home, while others plant trees near roads. Taking care of nature does not always need a big effort. Saving water, keeping streets clean, and planting a few seeds are good ways to begin. Every living thing has a place in the natural world, and each small action can help protect it.`,

  hobbies: `People enjoy many hobbies in their free time. Some like to read books, while others enjoy music or sports. A hobby gives the mind a chance to rest after a busy day. It can also help a person learn a new skill. Reading takes people to places they may never visit. Drawing allows them to share ideas through pictures. Playing a sport builds strength and teaches teamwork. Cooking can be both useful and fun. A person may try a new recipe and share the food with friends. Music is another popular hobby. Some people sing, while others learn to play an instrument. Even listening to a favorite song can improve a person's mood. Hobbies do not have to cost a lot of money. Walking, writing, and gardening can all be done with simple tools. The best hobby is one that brings joy and makes good use of free time. Trying something new can also help people discover interests they never knew they had.`,

  travel: `A short trip can make a normal week feel exciting. Before leaving, people pack their clothes, food, and other useful items. They check the weather and plan their route. Some travel by bus, while others take a train or car. During the journey, they may see fields, hills, rivers, and small towns. A window seat gives a good view of the road. People often take photos to remember the places they visit. When they reach their destination, they look for a place to stay and something good to eat. Exploring a new town can be fun. They may visit a market, walk through a garden, or see an old building. Talking to local people can teach visitors about the area. A trip does not need to be long or expensive to be special. Even a visit to a nearby village can bring new memories. After returning home, people often share their stories with friends and family.`,

  school: `School is a place where children learn many useful things. They read stories, solve sums, write notes, and ask questions. Every subject gives them a new way to understand the world. A teacher explains ideas and helps students when they find a topic difficult. Students also learn from one another during group work. They share books, discuss answers, and complete small tasks together. A school day usually has a fixed routine. There are lessons, short breaks, lunch, and time to play. During a break, friends may talk or enjoy a snack. Sports and games help students stay active. Some children enjoy drawing, while others like science or reading. Learning takes time, and making mistakes is a normal part of the process. With practice, hard topics become easier. A good school helps children build knowledge, confidence, and respect. These lessons can help them long after they leave the classroom.`,

  food: `Food gives our bodies the energy they need each day. A balanced meal can include grains, vegetables, fruit, and other healthy items. Drinking enough water is also important. Many people enjoy cooking at home because they can choose fresh food and simple recipes. A bowl of rice, some vegetables, and a cup of curd can make a filling meal. Breakfast helps people begin the day with energy. Lunch gives them strength for the afternoon. Dinner is often a time when family members sit together. Eating slowly can help people enjoy the taste of their food. It is also useful to try different fruits and vegetables. Each one has its own color, taste, and texture. Some foods are sweet, while others are sour or mild. Sharing a meal with friends can make food feel even better. Good eating habits are built through small choices made every day.`,

  friendship: `Friendship makes life more enjoyable. A good friend listens when someone needs to talk and offers help when things become difficult. Friends can study together, play games, and share happy moments. They do not need to like all the same things. One person may enjoy music, while another prefers sports. Different interests can make conversations more interesting. Trust is an important part of friendship. People should be honest and keep their promises. A small mistake does not have to end a friendship if both people are willing to understand each other. Saying sorry can help repair a problem. A kind message or a short visit can show that someone cares. Friends may live close to each other or far away. Even when they cannot meet often, they can stay in touch. Strong friendships grow through time, care, and respect.`,

  exercise: `Moving the body every day is good for health. People can walk, run, cycle, swim, or play a sport. They do not need special equipment to begin. A short walk in the morning can help the body wake up. Stretching can make muscles feel less stiff after sitting for a long time. Children often enjoy outdoor games because they can move and play with friends. Adults may choose a walk after work to clear their minds. Rest is also important. The body needs time to recover after exercise. Drinking water and eating good food help people stay active. It is better to start with a small goal and build a steady habit. A few minutes of movement each day can make a real difference. The most useful activity is one that a person enjoys and can continue regularly.`,

  reading: `Books can teach us about people, places, and ideas. A story may take place in a small village, a busy city, or a faraway land. The reader can meet new characters and follow their journeys. Some books are funny, while others are full of mystery or adventure. Reading also helps people learn new words. When a person reads often, it becomes easier to understand long sentences. A quiet place can make reading more enjoyable. Some people like to read near a window, while others prefer a chair in a library. Children can begin with short stories and slowly move to longer books. Adults can read about history, science, travel, or daily life. A book does not need to be read in one day. A few pages each evening can become a good habit. The ideas in a book may stay with a reader for many years.`,

  community: `A clean and safe neighborhood makes life better for everyone. People can work together to keep their streets tidy. They can place waste in bins, care for public parks, and report broken lights. A small group of neighbors can organize a clean up day. Children can help by picking up litter with safe tools and adult support. Older people may share advice about the area and its history. Local shops provide useful goods and services. Schools and libraries give people places to learn and meet. When neighbors know each other, they can offer help during difficult times. A friendly greeting can make a new person feel welcome. Community work does not always need a large plan. It often begins with one person noticing a problem and taking a small step. When more people join, that small step can lead to a better place for all.`,

  pets: `Pets bring joy and company to many homes. A dog may greet its owner at the door, while a cat may find a warm place to sleep. Some families keep birds, fish, or small animals. Each pet needs food, clean water, and a safe place to live. Dogs need regular walks and time to play. Cats enjoy toys and quiet places where they can rest. Fish need a clean tank and the right care. Children can learn responsibility by helping with simple pet tasks. An adult should always make sure the animal is safe and healthy. Pets also need kindness and patience. They cannot explain what they need with words, so people must watch their behavior. Caring for an animal takes time, but it can also bring many happy moments. A pet becomes part of the family when people treat it with love and respect.`,

  weather: `The weather changes from day to day. Some mornings are cool and bright, while others begin with clouds and rain. In summer, the sun can make the roads very hot. People wear light clothes and drink more water. During winter, warm clothes help them stay comfortable. Rain fills rivers and helps plants grow. Farmers often depend on good rainfall for their crops. A strong storm can make travel difficult, so people should stay safe and follow local advice. After rain, the air may feel fresh. Children sometimes enjoy watching water flow along the road, but they should stay away from deep or fast moving water. Checking the weather can help people plan their day. A simple forecast can tell them whether to carry an umbrella or wear a jacket. Every season has its own beauty and its own needs.`,

  home: `A home is more than a building. It is a place where people rest, eat, and spend time together. Each room has a purpose. The kitchen is used to prepare food, while the bedroom gives people a quiet place to sleep. A living room may have chairs, books, and family photos. Keeping a home clean can make daily life easier. People can put things back after using them and open windows to let fresh air inside. Plants can add color to a room. A small shelf can keep books and other items in order. Families may decorate their homes during festivals or special days. They can make simple changes without spending much money. A clean and friendly home does not need to be large. Care, comfort, and happy memories are what make a place feel special.`,

  work: `Every kind of work needs time, care, and effort. A shop owner helps customers find what they need. A teacher helps students understand new ideas. A driver takes people safely from one place to another. A farmer grows food that many families eat. Each job supports the community in a different way. People often learn their work through practice and guidance. At first, a task may feel difficult, but regular effort can make it easier. Planning the day helps people use their time well. Taking short breaks can also improve focus. It is important to treat other workers with respect. A helpful team can solve problems faster than one person working alone. Good work is not only about finishing a task. It is also about being honest, careful, and willing to learn.`,

  dreams: `Many people have dreams about what they want to do in life. One person may want to become a doctor, while another hopes to build a business. Some dream of visiting new places or learning to play music. A dream gives people something to work toward. Reaching a goal usually takes many small steps. A student may study for an hour each day. An artist may practice drawing every evening. A runner may slowly increase the distance they can cover. Not every plan works the first time. People may face delays or make mistakes. They can learn from these moments and try again. It helps to make a clear plan and ask for support when needed. Progress may be slow, but steady effort can lead to change. A dream becomes more real when a person begins to act on it.`,
};

// Each passage combines three related sections. Every section contains more
// than 100 words, so every resulting passage comfortably exceeds 300 words.
export const easyTypingPassages: TypingTestPassage[] = [
  createPassage('easy-01', 'A Fresh Start', 'easy', [
    easySections.dailyLife,
    easySections.family,
    easySections.home,
  ]),
  createPassage('easy-02', 'The Natural World', 'easy', [
    easySections.nature,
    easySections.weather,
    easySections.community,
  ]),
  createPassage('easy-03', 'Things We Enjoy', 'easy', [
    easySections.hobbies,
    easySections.reading,
    easySections.friendship,
  ]),
  createPassage('easy-04', 'Healthy Days', 'easy', [
    easySections.food,
    easySections.exercise,
    easySections.pets,
  ]),
  createPassage('easy-05', 'Learning and Growing', 'easy', [
    easySections.school,
    easySections.work,
    easySections.dreams,
  ]),
];

// -----------------------------------------------------------------------------
// MEDIUM: Standard prose, capitalization, commas, and natural punctuation.
// -----------------------------------------------------------------------------

const mediumSections = {
  learning: `Learning is not limited to classrooms, textbooks, or formal lessons. It happens whenever people observe something carefully, ask a question, or try a different approach to a familiar problem. A student who builds a small project, for example, may discover that the first design does not work as expected. Instead of giving up, the student can examine the result, identify the problem, and make a change. This process develops patience as well as knowledge. Teachers, friends, and family members can provide useful guidance, but personal effort remains important. A good learner does not need to know every answer immediately. Curiosity, practice, and the willingness to accept feedback often matter more than quick results. Over time, small lessons become useful skills that can be applied in school, at work, and in everyday life.`,

  technology: `Technology has changed the way people communicate, study, shop, and complete everyday tasks. A message that once required several days to arrive can now reach another person in seconds. Students can access digital libraries, attend online classes, and work with classmates who live in different cities. Businesses use software to organize information, manage orders, and support customers. These tools can save time, but they also require thoughtful use. Spending too many hours in front of a screen may affect sleep and concentration. People should protect their passwords, check information before sharing it, and take breaks when necessary. Technology is most useful when it supports a clear purpose. It should help people solve problems and create opportunities, rather than become a distraction from meaningful activities.`,

  environment: `Protecting the environment is a shared responsibility, and meaningful progress often begins with ordinary choices. A household can reduce waste by reusing containers, repairing useful objects, and buying only what it needs. Public transport, cycling, and walking can reduce the number of short car journeys. Cities can improve their green spaces by planting native trees and caring for local parks. Schools can teach students how water, soil, and air support life. Businesses also have a role to play; they can improve packaging, reduce energy use, and manage waste more carefully. No single action will solve every environmental problem, but repeated efforts can create lasting benefits. When communities work together, they can protect natural resources while building healthier places for future generations.`,

  teamwork: `Successful teamwork depends on more than assigning tasks to different people. Every member needs to understand the shared goal, communicate clearly, and take responsibility for their part of the work. At the beginning of a project, a team should agree on priorities, deadlines, and the expected result. Regular updates can reveal delays before they become serious problems. When opinions differ, members should explain their reasons and listen to alternatives. A disagreement can improve a plan if the discussion remains respectful. Leaders should make space for quieter members to contribute, because useful ideas do not always come from the loudest voice. At the end of a project, the team can review what worked and what should change next time. This reflection turns one experience into a foundation for better collaboration.`,

  health: `A healthy routine is built through consistent habits rather than dramatic changes. Regular sleep helps the body recover, while balanced meals provide energy for daily activities. Physical movement supports the heart, muscles, and general well-being. People who spend long periods sitting can benefit from standing up, stretching, or taking a short walk. Mental health deserves equal attention. Talking to someone trusted, spending time outdoors, and making room for enjoyable activities can reduce everyday stress. A routine should also be realistic. A person who has never exercised regularly may find it easier to begin with a ten-minute walk than with an intense training plan. Small habits are easier to repeat, and repeated actions can gradually become part of normal life.`,

  travel: `Travel allows people to experience places beyond their usual surroundings. A journey may introduce them to unfamiliar food, different customs, and new ways of organizing daily life. Before leaving, travelers should consider their budget, transport options, accommodation, and the weather. A flexible plan is useful because delays and unexpected changes can happen. Visitors should respect local rules, avoid damaging natural or historical sites, and ask permission before taking photographs of people. Learning a few local words can make conversations easier and show respect for the community. Travel is not simply about collecting photographs or visiting famous landmarks. It can also help people become more independent, patient, and open to different perspectives. Even a short trip can offer a valuable lesson.`,

  communication: `Clear communication helps people share ideas, solve disagreements, and build trust. In a conversation, listening is just as important as speaking. A person who listens carefully can understand the other speaker's concern before offering an answer. Written communication requires similar care. A useful email should have a clear subject, a direct message, and enough context for the reader to understand the request. Tone also matters. A sentence that seems neutral to one person may sound impatient to another, especially when the message is read without facial expressions or voice. Before sending an important message, it is helpful to check names, dates, facts, and spelling. Good communication does not require complicated language. It requires attention to the reader and a clear purpose.`,

  creativity: `Creativity often begins with noticing possibilities in ordinary things. A designer may see a useful pattern in a street sign, while a musician may find inspiration in the sound of rain. Creative work rarely follows a perfect path from the first idea to the final result. Early drafts can be incomplete, experiments may fail, and feedback can suggest unexpected changes. Keeping notes helps people remember ideas that might otherwise disappear. Setting aside time for practice is equally important. Inspiration may start a project, but steady work helps bring it to completion. Collaboration can add new perspectives, particularly when people have different skills. Creativity is not limited to art; it also supports scientific research, business planning, and practical problem solving.`,

  money: `Managing money becomes easier when people understand where their income goes. A simple budget can separate essential costs, personal spending, savings, and unexpected expenses. Recording purchases for a few weeks may reveal habits that are easy to overlook. For example, several small purchases can add up to a large amount by the end of the month. Planning before buying can help people decide whether an item is necessary or simply attractive at the moment. Saving regularly, even in small amounts, can create a useful financial cushion over time. People should also learn to compare prices, read important terms, and avoid sharing financial details with unknown sources. Good financial habits are based on informed choices, realistic goals, and patience.`,

  cities: `Cities are complex places where people, services, transport systems, and public spaces interact every day. A well-planned street should support pedestrians, cyclists, public transport, and essential vehicles. Parks provide room for exercise and relaxation, while libraries and community centers create opportunities for learning. Reliable water, electricity, sanitation, and waste collection are basic needs that require careful planning. As cities grow, local governments must consider housing, traffic, pollution, and access to public services. Residents can contribute by reporting problems, joining community discussions, and respecting shared spaces. Urban development works best when it considers both present needs and future consequences. A city should not only move people efficiently; it should also offer a safe and comfortable place to live.`,

  careers: `Choosing a career is an important decision, but it does not have to determine every part of a person's future. Interests, abilities, opportunities, and practical needs can all influence the choice. Some people know their preferred field early, while others discover it through internships, projects, or conversations with professionals. Research helps candidates understand what a role actually involves. A job title may sound attractive, but the daily responsibilities, required skills, and working environment matter just as much. Learning does not stop after a person gets hired. New tools, changing expectations, and different projects create reasons to keep improving. A flexible attitude can help workers respond to change without losing sight of their long-term goals.`,

  culture: `Culture is expressed through language, food, music, clothing, stories, celebrations, and everyday customs. It connects people to shared histories while giving communities ways to express their identity. A festival may bring families together, support local artists, and introduce visitors to traditional practices. Cultural traditions are not always fixed; they can change as people move, communicate, and exchange ideas. Learning about another community requires curiosity and respect. It is important to avoid assuming that every person follows the same customs or beliefs. Asking thoughtful questions can create better understanding than relying on stereotypes. Cultural exchange becomes meaningful when people share their experiences while remaining open to learning from others.`,

  problemSolving: `Problem solving is a process of understanding a situation before choosing an action. The first step is to describe the problem clearly and separate known facts from assumptions. Next, a person can consider possible causes and collect information that may help explain what is happening. It is often useful to list several solutions rather than selecting the first idea. Each option can be compared by cost, time, risk, and expected benefit. A small test may reveal whether an approach is practical before more resources are committed. After taking action, the result should be reviewed. If the solution does not work, the process can begin again with better information. This method encourages careful decisions and reduces avoidable mistakes.`,

  reading: `Reading offers more than information; it also gives people a chance to examine different viewpoints. A history book may explain how a society changed, while a novel can show how a character responds to difficult choices. Articles and reports can introduce new research, but readers should consider who created the material and what evidence supports its claims. Comparing more than one reliable source can reveal important differences in interpretation. It is also helpful to pause and summarize the main idea in one's own words. This habit improves understanding and makes information easier to remember. Reading widely does not mean accepting every statement. It means developing the ability to ask questions, recognize evidence, and form thoughtful conclusions.`,

  habits: `Habits influence many parts of daily life, often without requiring much conscious thought. A person who prepares a work area the night before may find it easier to begin the next morning. Someone who keeps a notebook nearby may remember tasks more reliably. Building a new habit is easier when the action is specific and connected to an existing routine. For example, reading two pages after breakfast is more concrete than making a general promise to read more. Progress should be measured over time rather than judged by one difficult day. Missing an activity once does not erase earlier effort. Returning to the routine is more useful than waiting for a perfect moment to begin again.`,
};

// -----------------------------------------------------------------------------
// HARD: Advanced vocabulary, numbers, quotations, and varied punctuation.
// -----------------------------------------------------------------------------

const hardSections = {
  research: `Scientific research requires a disciplined relationship between curiosity and evidence. A compelling hypothesis may provide direction, but it cannot replace careful observation or reproducible methods. Researchers typically define a question, review existing literature, establish a methodology, and identify the limitations of their investigation. Numerical results must be interpreted in context: a correlation between two variables does not automatically demonstrate causation. Consider a study involving 1,250 participants across 18 locations; differences in age, access, and sampling methods could influence the final result. Statistical significance is important, yet practical significance matters too. A result may be mathematically detectable while having little real-world impact. Responsible researchers document their procedures, report uncertainty, and distinguish observed findings from speculation. As one familiar principle suggests, extraordinary claims require extraordinary evidence. The objective is not to defend an attractive conclusion; it is to discover what the available evidence can genuinely support.`,

  finance: `Financial literacy involves understanding how money moves through households, businesses, and larger economic systems. An annual interest rate of 8.5% may appear straightforward, but compounding frequency, fees, inflation, and taxation can change the actual outcome. Suppose an individual invests ₹50,000 and receives a hypothetical annual return of 7%; the final value depends on the investment period and whether earnings are reinvested. Historical performance, however, does not guarantee future results. Investors should distinguish between risk tolerance and risk capacity, because emotional comfort and financial circumstances are not necessarily identical. A diversified portfolio can reduce exposure to a single asset, although diversification cannot eliminate every possible loss. Before signing an agreement, readers should examine the terms, penalties, withdrawal conditions, and relevant disclosures. A useful question is: "Do I understand both the potential reward and the possibility of losing money?" Informed decisions require patience, comparison, and realistic expectations.`,

  digitalSecurity: `Digital security is no longer a concern reserved for specialists; it affects anyone who uses connected devices, online accounts, or electronic payments. A password such as "welcome123" is easy to remember, but it is also easy to guess. Strong authentication combines unique passwords with additional verification, preferably through an authenticator application or a hardware security key. Phishing messages frequently create urgency: "Your account will be suspended in 24 hours unless you verify your details!" Such language should encourage caution, not immediate action. Users should inspect the sender's address, verify website domains, and avoid opening unexpected attachments. Software updates address known vulnerabilities, while encrypted backups can help recover important files after device failure or ransomware. Organizations should establish access controls, monitor unusual activity, and rehearse incident-response procedures. Security is not achieved by purchasing one product; it is maintained through layered safeguards, informed behavior, and regular review.`,

  literature: `Literary interpretation becomes more interesting when readers examine the relationship between language, structure, and historical context. A narrator may appear reliable while quietly withholding important information; a repeated image may represent memory, isolation, or political authority. Consider the sentence, "The city remembered what its citizens had forgotten." Its meaning depends on the surrounding narrative, the author's choices, and the reader's interpretation. Punctuation contributes to rhythm as well: a semicolon can connect related independent clauses, whereas an em dash may interrupt a sentence to emphasize a sudden qualification. Complex vocabulary is not automatically evidence of profound thinking. Effective writing selects precise words and arranges them to produce a deliberate effect. A careful reader considers not only what a passage states, but also what it implies, what it leaves uncertain, and why its particular form matters.`,

  data: `Modern organizations collect enormous quantities of information, yet volume alone does not create useful knowledge. A dataset containing 250,000 records may still be misleading if its entries are incomplete, duplicated, outdated, or collected through an unrepresentative process. Analysts should examine missing values, inconsistent formats, unusual observations, and the definitions attached to each field. A conversion rate of 4.2% is meaningful only when the numerator, denominator, measurement period, and qualifying events are clearly specified. Visualizations can reveal patterns, but poorly chosen scales may exaggerate small differences. Predictive models introduce further concerns: overfitting can produce impressive training results while performing poorly on unseen examples. Validation data, transparent assumptions, and documented limitations help make analysis more reliable. Ultimately, the purpose of data analysis is not to produce the most complicated chart or algorithm; it is to support a decision with evidence that can be examined and questioned.`,

  history: `Historical events rarely have a single cause, and explanations become weaker when they ignore economic, political, technological, and social conditions. A major reform may emerge after years of debate rather than from one dramatic announcement. Historians compare letters, government records, newspapers, photographs, and oral accounts, while considering the circumstances in which each source was produced. A document dated 14 March 1947, for instance, may reveal the concerns of its author without representing the views of an entire population. Quotations must be interpreted carefully; removing a statement from its context can change its apparent meaning. Historical analysis also distinguishes between contemporary evidence and later interpretation. The past cannot be reconstructed with perfect certainty, but disciplined research can produce explanations that are transparent about their evidence, disagreements, and limitations. Understanding complexity is more valuable than memorizing a simplified sequence of dates.`,

  engineering: `Engineering transforms scientific principles into systems that must operate under real constraints. A bridge, for example, is not designed solely to withstand an expected load; engineers also consider material fatigue, wind, temperature, maintenance, and unusual events. A component rated for 2,000 cycles may behave differently under repeated stress, especially when manufacturing tolerances vary. Design decisions therefore involve trade-offs between safety, cost, performance, and environmental impact. Computer simulations can help evaluate possible outcomes, but their predictions depend on assumptions and input data. Physical testing remains important, particularly when failure could threaten human life. Engineers document specifications, review calculations, and examine unexpected results rather than dismissing them. The most effective solution is not always the most sophisticated one. It is the solution that satisfies the requirements reliably, can be maintained responsibly, and remains understandable to the people who depend on it.`,

  climate: `Climate science examines long-term patterns rather than treating every unusual weather event as proof of a particular trend. Global average temperature, ocean heat content, atmospheric composition, and regional rainfall patterns provide different forms of evidence. A rise of 1.5°C in a global temperature benchmark does not mean every location experiences the same increase. Local conditions vary with geography, season, and natural climate processes. Researchers use observations, historical records, and numerical models to estimate possible future outcomes under different emissions scenarios. These projections are not precise predictions of every individual storm; they describe ranges of plausible conditions. Public discussion should therefore distinguish measured observations from model assumptions and political interpretations. Effective adaptation may include improved drainage, heat-response plans, resilient agriculture, and better early-warning systems. Reducing emissions and preparing communities are complementary responsibilities, not competing objectives.`,

  entrepreneurship: `Entrepreneurship requires more than a promising product idea; it demands a clear understanding of customers, costs, distribution, and the problem being solved. Before investing substantial resources, a founder can interview potential users and test a simple prototype. Suppose a service costs ₹180 per customer to deliver and earns ₹300 in revenue; the apparent ₹120 difference is not necessarily profit, because marketing, salaries, taxes, and overhead remain. Market size estimates should be supported by credible evidence rather than optimistic assumptions. A business plan should identify measurable milestones, financial risks, and conditions that would justify changing direction. Feedback can challenge a founder's original beliefs, which is often useful. As one practical observation puts it, "A product is only valuable when someone has a reason to use it." Sustainable growth depends on solving a genuine problem consistently.`,

  ethics: `Ethical decision-making becomes difficult when legitimate interests conflict. A technology company may want to collect additional user information to improve personalization, while customers may expect privacy and meaningful control. Legal compliance is essential, but legality alone does not settle every ethical question. Decision-makers should consider consent, transparency, proportionality, foreseeable harm, and the distribution of benefits. An algorithm that achieves 92% overall accuracy could still perform poorly for a smaller subgroup, creating unequal consequences. Aggregate metrics may conceal these differences unless results are examined carefully. Organizations should provide clear explanations, establish accountability, and create ways for affected individuals to challenge important decisions. When uncertainty remains, a cautious approach may be preferable to an irreversible action. Ethical responsibility is not a decorative statement in a policy document; it must influence everyday design, evaluation, and operational choices.`,

  language: `Language evolves as communities interact, migrate, create new technologies, and respond to cultural change. A word that once described a specialized activity may eventually become part of ordinary conversation. Digital communication has accelerated the spread of abbreviations, borrowed expressions, and informal punctuation, although formal writing continues to require attention to clarity and audience. Consider the difference between "Let's eat, everyone!" and "Let's eat everyone!" A single comma changes the meaning dramatically. Context also influences interpretation: irony, humor, and indirect requests may be misunderstood when tone is absent. Multilingual speakers often move between languages depending on the setting, relationship, or subject. Rather than treating linguistic variation as a defect, researchers examine how people use language to express identity, negotiate meaning, and build social connections. Precision and flexibility can coexist.`,

  mathematics: `Mathematical reasoning is valuable because it makes assumptions explicit and allows conclusions to be tested logically. Consider a simple expression: 18 × 24 = 432. The arithmetic is straightforward, but a real-world problem may require deciding whether the numbers represent units, prices, distances, or probabilities. Percentages also require careful interpretation. If a price increases by 20% and then decreases by 20%, it does not return to its original value; the second percentage is calculated from a different base. In statistics, a sample average may conceal substantial variation among observations. A chart showing values from 0 to 100 can look very different from one that begins at 85, even when both represent the same dataset. Good quantitative reasoning requires checking units, identifying assumptions, and explaining what a result does—and does not—demonstrate.`,

  space: `Space exploration combines physics, engineering, computation, and international cooperation. A spacecraft travelling at approximately 28,000 kilometres per hour must maintain a carefully calculated trajectory, while accounting for gravity, orbital mechanics, and communication delays. Instruments aboard a scientific mission may collect measurements for years before researchers can interpret the full dataset. Signals from distant objects take time to reach Earth, meaning astronomers observe many celestial bodies as they existed in the past. Mission planners must consider radiation exposure, limited energy, equipment failure, and the difficulty of repairing hardware beyond Earth's atmosphere. A successful landing is not simply a matter of reaching the correct destination; velocity, orientation, terrain, and timing all matter. Space science also produces practical benefits on Earth, including improvements in materials, communications, navigation, and environmental monitoring.`,

  journalism: `Responsible journalism requires verification, context, and a clear separation between established facts and unconfirmed claims. When a report describes an incident, journalists should identify reliable sources, check dates and locations, and seek responses from relevant parties. A headline such as "New Study Proves Everything Has Changed!" may attract attention, but it tells readers little about the actual research. Better reporting explains the study's sample size, methods, limitations, and significance. Direct quotations should preserve the speaker's intended meaning, and corrections should be visible when errors occur. Speed matters in breaking news, yet publishing inaccurate information can cause lasting harm. Readers also have responsibilities: they should examine publication dates, compare independent accounts, and avoid sharing material simply because it confirms an existing belief. Trust develops through consistent accuracy and transparency.`,

  decisionMaking: `Complex decisions often involve incomplete information, competing priorities, and consequences that cannot be reversed easily. A manager considering a new system might compare its initial price, maintenance requirements, training needs, security risks, and expected long-term benefits. A low-cost option may become expensive if it requires frequent repairs; a premium option may provide features the organization never uses. Decision matrices can help compare alternatives, but the weights assigned to each criterion still reflect human judgment. Probability estimates should be treated carefully, especially when the available evidence is limited. It is useful to ask, "What would make this decision fail, and how would we notice?" Monitoring results after implementation can reveal whether the original assumptions were reasonable. Strong decisions combine structured analysis with accountability and a willingness to revise the plan when new evidence appears.`,
};

// -----------------------------------------------------------------------------
// HARD passages: each combines three advanced sections.
// -----------------------------------------------------------------------------

export const mediumTypingPassages: TypingTestPassage[] = [
  createPassage('medium-01', 'The Value of Learning', 'medium', [
    mediumSections.learning,
    mediumSections.reading,
    mediumSections.habits,
  ]),
  createPassage('medium-02', 'Technology and Society', 'medium', [
    mediumSections.technology,
    mediumSections.communication,
    mediumSections.careers,
  ]),
  createPassage('medium-03', 'A Sustainable Future', 'medium', [
    mediumSections.environment,
    mediumSections.cities,
    mediumSections.travel,
  ]),
  createPassage('medium-04', 'Working Together', 'medium', [
    mediumSections.teamwork,
    mediumSections.problemSolving,
    mediumSections.creativity,
  ]),
  createPassage('medium-05', 'A Balanced Life', 'medium', [
    mediumSections.health,
    mediumSections.money,
    mediumSections.culture,
  ]),
];

export const hardTypingPassages: TypingTestPassage[] = [
  createPassage('hard-01', 'Evidence and Discovery', 'hard', [
    hardSections.research,
    hardSections.data,
    hardSections.mathematics,
  ]),
  createPassage('hard-02', 'The Digital Responsibility Challenge', 'hard', [
    hardSections.digitalSecurity,
    hardSections.ethics,
    hardSections.journalism,
  ]),
  createPassage('hard-03', 'Markets and Innovation', 'hard', [
    hardSections.finance,
    hardSections.entrepreneurship,
    hardSections.decisionMaking,
  ]),
  createPassage('hard-04', 'Human Knowledge and History', 'hard', [
    hardSections.literature,
    hardSections.history,
    hardSections.language,
  ]),
  createPassage('hard-05', 'Science Beyond Boundaries', 'hard', [
    hardSections.engineering,
    hardSections.climate,
    hardSections.space,
  ]),
];

// -----------------------------------------------------------------------------
// Public catalog and helper functions.
// -----------------------------------------------------------------------------

export const typingTestTexts: Record<
  TypingTestDifficulty,
  TypingTestPassage[]
> = {
  easy: easyTypingPassages,
  medium: mediumTypingPassages,
  hard: hardTypingPassages,
};

export const allTypingTestPassages: TypingTestPassage[] = [
  ...easyTypingPassages,
  ...mediumTypingPassages,
  ...hardTypingPassages,
];

export function getTypingPassages(
  difficulty: TypingTestDifficulty,
): TypingTestPassage[] {
  return typingTestTexts[difficulty];
}

export function getTypingPassageById(
  id: string,
): TypingTestPassage | undefined {
  return allTypingTestPassages.find((passage) => passage.id === id);
}

// -----------------------------------------------------------------------------
// Development verification.
// -----------------------------------------------------------------------------

export function validateTypingTestCatalog(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const tiers: TypingTestDifficulty[] = ['easy', 'medium', 'hard'];

  for (const tier of tiers) {
    const passages = typingTestTexts[tier];

    if (passages.length < 5) {
      errors.push(
        `${tier}: expected at least 5 passages, found ${passages.length}.`,
      );
    }

    for (const passage of passages) {
      const actualWordCount = passage.text
        .split(/\s+/)
        .filter(Boolean).length;

      if (actualWordCount < 300) {
        errors.push(
          `${passage.id}: expected at least 300 words, found ${actualWordCount}.`,
        );
      }

      if (actualWordCount !== passage.wordCount) {
        errors.push(
          `${passage.id}: stored word count does not match actual word count.`,
        );
      }

      if (!passage.text.trim()) {
        errors.push(`${passage.id}: passage text is empty.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
