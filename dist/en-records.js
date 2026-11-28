// English editorial text. Load after the record files and before the application.
(() => {
  const records = {};
  function entry(id, title, story, ...sourceLabels) {
    records[id] = { title, story, sourceLabels };
  }
  function debut(qid, title, story, ...sourceLabels) {
    entry('debut-' + qid, title, story, ...sourceLabels, 'Wikidata · Birth date and biographical references');
  }

  entry('austen', 'Published her first novel, Sense and Sensibility',
    'At 35, Austen finally saw one of her novels in print. With her brother Henry’s help, she found a London publisher and took on the financial risk herself. On the title page of the first edition, the author was identified simply as “A Lady.”',
    'Jane Austen’s House · Publication history', 'The Jane Austen Society UK · Biography');
  entry('berners-lee', 'Built the world’s first web browser',
    'At CERN, Berners-Lee turned the hypertext proposal he had written a year earlier into working software. By Christmas he could use WorldWideWeb on a NeXT computer to open and edit a page, then follow a link to another document.',
    'CERN · The birth of the Web', 'Queen Elizabeth Prize for Engineering · Biography');
  entry('armstrong', 'Flew into space for the first time and docked two spacecraft',
    'On his first spaceflight, Armstrong commanded Gemini VIII. With David Scott beside him, he brought the capsule into position against an Agena target vehicle. When they joined in Earth orbit, the crew had completed the first docking in space.',
    'NASA · Gemini VIII mission', 'NASA · Astronaut biography');
  entry('roy', 'Published her first novel, The God of Small Things',
    'Set in Kerala, India, Roy’s novel follows a family through the eyes of a pair of twins. It was her first published novel and won the Booker Prize later that year.',
    'The Booker Prizes · The God of Small Things', 'The Booker Prizes · Author biography');
  entry('jackson', 'Released his first solo album, Got to Be There',
    'Jackson was still singing with the Jackson 5. Motown released his solo single “Got to Be There” first, followed the next January by an album of the same name. This time Michael’s own name appeared on the cover.',
    'Classic Motown · Michael Jackson', 'The MJDb · Album release record');
  entry('shelley', 'Published the first edition of Frankenstein anonymously',
    'In the summer of 1816, Shelley began imagining a young scientist who could bring a creature to life. The finished novel appeared in three volumes. The first edition carried no author’s name.',
    'US National Library of Medicine · Frankenstein exhibition timeline');
  entry('jobs', 'Co-founded Apple with two partners',
    'Jobs, Steve Wozniak and Ronald Wayne signed a partnership agreement to sell the Apple I to personal computer enthusiasts. Wozniak had designed it as a circuit board that the buyer could connect to a keyboard and display.',
    'Computer History Museum · Apple timeline', 'Centre for Computing History · Steve Jobs');
  entry('torvalds', 'Released the first version of the Linux kernel',
    'While studying in Helsinki, Torvalds wrote an operating-system kernel on his own computer. In September 1991 he made version 0.01 available to download, so other programmers could read the source code.',
    'Linus Torvalds · The early history of Linux', 'University of Helsinki · Linux system history');
  entry('saint-laurent', 'Presented the first couture collection from his own house',
    'After leaving Dior, Saint Laurent founded a fashion house with Pierre Bergé. In January 1962, guests gathered at its salon on Paris’s rue Spontini to see the first collection under his own label.',
    'Musée Yves Saint Laurent Marrakech · Designer biography');
  entry('kahlo', 'Opened her first solo exhibition in New York',
    'The New York dealer Julien Levy invited Kahlo to bring her paintings to the United States. Her first solo exhibition opened that November, and the Mexican painter sold several works during its run.',
    'Museo Frida Kahlo · Biographical timeline');
  entry('ray', 'Premiered his first film, Pather Panchali, in New York',
    'Ray began making the Bengali-language film while working at an advertising agency. The day after his 34th birthday, audiences at New York’s Museum of Modern Art saw his portrait of village life and the young Apu for the first time.',
    'Museum of Modern Art · Premiere record', 'Satyajit Ray archive · Biography');
  entry('lu-xun', 'First used the name Lu Xun to publish A Madman’s Diary',
    'Zhou Shuren submitted this short story, written as a diary in vernacular Chinese, to the journal New Youth. He signed it Lu Xun for the first time. It appeared in the fifth issue of volume four and was later collected in Call to Arms.',
    'China Writers Association · Publication centenary', 'National Museum of China · Lu Xun');
  entry('curie', 'Became the first woman to win a Nobel Prize',
    'Marie and Pierre Curie received the Nobel Prize in Physics for their investigations of radiation. They shared the year’s prize with Henri Becquerel. Eight years later, Marie Curie received the Nobel Prize in Chemistry.',
    'Nobel Prize Outreach · Marie Curie');
  entry('lee', 'Released his first feature film, Pushing Hands, in Taiwan',
    'Lee wrote the screenplay and shot the film in New York. It follows a tai chi master who moves in with his son’s family. This first feature as director also opened what became known as his Father Knows Best trilogy.',
    'National Award for Arts · Ang Lee’s career', 'IMDb · Pushing Hands release dates');
  entry('maathai', 'Started Kenya’s Green Belt Movement',
    'Rural women told Maathai how much harder it was becoming to find water and firewood. She began planting trees with them. On World Environment Day in 1977, participants planted the first seedlings in Nairobi. The movement later spread to communities across Kenya.',
    'Green Belt Movement · Founder biography', 'Social Problems · The first tree planting');
  entry('miyazaki', 'Made his feature directing debut with The Castle of Cagliostro',
    'Miyazaki had drawn key animation, planned scenes and storyboards, and directed animation for television. For his first feature as director, he gave Lupin III a castle, a clock tower and a car chase.',
    'Academy of Motion Picture Arts and Sciences · Hayao Miyazaki', 'TMS Entertainment · Film record');
  entry('morrison', 'Published her first novel, The Bluest Eye',
    'Morrison was working as a book editor and raising two sons. Over several years, a short story she had started in a writing group grew into a novel about a Black girl who longs for blue eyes.',
    'Princeton University Library · Toni Morrison Papers', 'Nobel Prize Outreach · Biography');
  entry('tu', 'Found a promising antimalarial extract from sweet wormwood',
    'After a series of inconsistent results, Tu and her research team saw a breakthrough with sample 191 in a rodent malaria study. The next year they continued to isolate the active ingredient, the compound that became known as artemisinin.',
    'Nobel Prize Outreach · Tu Youyou’s autobiographical account');
  entry('dior', 'Presented the House of Dior’s first couture collection',
    'One February day in Paris, models walked through the salons on Avenue Montaigne wearing the first designs from Dior’s own house. The collection’s narrow waists and full skirts gave it the silhouette that came to be called the New Look.',
    'La Galerie Dior · History of the house');
  entry('fleming', 'Discovered penicillin’s antibacterial effect',
    'At St Mary’s Hospital in London, Fleming noticed a clear area around a patch of mould on a culture plate. Bacteria had failed to grow there. He investigated and published his findings the following year, naming the antibacterial substance penicillin.',
    'Nobel Prize Outreach · Alexander Fleming', 'Alexander Fleming · Nobel lecture on penicillin');
  entry('roentgen', 'Discovered X-rays',
    'In his Würzburg laboratory, Röntgen noticed that a fluorescent screen nearby continued to glow even when he covered the discharge tube. He tested the rays’ ability to pass through objects and named them X-rays, using X for an unknown quantity.',
    'University of Würzburg Archives · Wilhelm Röntgen', 'International Union of Crystallography · The discovery');
  entry('wilder', 'Published the first Little House book',
    'Wilder drew on her childhood in the Wisconsin woods for Little House in the Big Woods. She continued the series with her younger self, Laura, at its centre, telling of the family’s moves, farm work and long winters.',
    'Library of Congress · The Little House series');
  entry('mccourt', 'Published his first memoir, Angela’s Ashes',
    'McCourt taught in New York public schools for thirty years. After retirement he wrote about his childhood in Limerick, Ireland. The memoir was published when he was 66 and won the Pulitzer Prize the following year.',
    'Los Angeles Times · Frank McCourt’s life and publishing career');
  entry('moses', 'Opened her first solo exhibition in New York',
    'Anna Mary Robertson Moses began painting in earnest in her seventies. She painted farm work, holidays and snow-covered fields. When she was 80, the dealer Otto Kallir put on her first solo exhibition in New York.',
    'Smithsonian American Art Museum · Grandma Moses retrospective');

  debut('Q4745214', 'Founded TSMC to manufacture chips for other companies',
    'In Hsinchu, Chang set up a company devoted to making chips to its customers’ designs. A customer could design its own circuits and send them to TSMC for fabrication.',
    'TSMC · Twentieth-anniversary timeline', 'TSMC · Founder Morris Chang');
  debut('Q44870909', 'Founded Saasbee, the company that became Zoom',
    'After years in web conferencing, Yuan left his team to design a new video meeting service. The company was incorporated as Saasbee and later renamed Zoom Video Communications.',
    'Zoom · Corporate registration filing', 'US Securities and Exchange Commission · Founder profile');
  debut('Q211098', 'Launched LinkedIn with his co-founders',
    'Hoffman and several colleagues built a website around work history and professional relationships. LinkedIn opened to the public on May 5, giving members a way to connect online with people they knew through work.',
    'LinkedIn founder · Ten years after the launch');
  debut('Q241735', 'Co-founded Intel with Gordon Moore',
    'After leaving Fairchild Semiconductor, Noyce and Moore incorporated a new semiconductor company. They set out to build semiconductor memory, with Noyce as Intel’s first chief executive.',
    'Intel corporate archives · The company’s founding');
  debut('Q243969', 'Co-founded Intel with Robert Noyce',
    'A few years after stating what became known as Moore’s law, Moore went into business with Noyce, a colleague from Fairchild Semiconductor. Their new company set out to make computer memory from semiconductor chips.',
    'Intel corporate archives · The company’s founding');
  debut('Q313304', 'Founded Honda Motor in Hamamatsu',
    'After the war, Honda had begun experimenting with small engines mounted on bicycles. He established Honda Motor Co. with capital of one million yen and a manufacturing base in Hamamatsu.',
    'Honda · The company’s early years');
  debut('Q352496', 'Co-founded the company that became Sony',
    'Ibuka assembled a group of engineers in postwar Tokyo to repair radios. With Akio Morita, he went on to found Tokyo Tsushin Kogyo, a small electronics research and manufacturing company that later took the name Sony.',
    'Sony corporate history · Founding Tokyo Tsushin Kogyo');
  debut('Q310845', 'Co-founded Tokyo Tsushin Kogyo with Masaru Ibuka',
    'The business began with about twenty employees. Morita and Ibuka brought together the funding and engineers for Tokyo Tsushin Kogyo, the company later renamed Sony.',
    'Sony corporate history · Founding Tokyo Tsushin Kogyo');
  debut('Q317858', 'Launched Chicken Ramen, the first instant noodles',
    'In a shed at his home in Ikeda, Osaka Prefecture, Ando experimented with ways to dry cooked noodles so they would soften quickly in hot water. Chicken Ramen went on sale in August.',
    'Nissin Foods · Company history', 'Nissin Foods · Momofuku Ando’s invention');
  debut('Q9000717', 'Co-founded Xiaomi',
    'After stepping down from his management role at Kingsoft, Lei assembled another founding team. Xiaomi started with software for mobile phones and released its MIUI operating system in its first year.',
    'Xiaomi · Founder biography', 'Xiaomi · Company milestones');
  debut('Q305177', 'Co-founded NVIDIA with two engineers',
    'Huang founded NVIDIA with Chris Malachowsky and Curtis Priem. The three founders chose three-dimensional graphics for personal computers as their first technical focus.',
    'NVIDIA · Company timeline');
  debut('Q982623', 'Founded the company that became Kyocera',
    'With backing from people he knew, Inamori established Kyoto Ceramic Co. to make precision ceramic components. The company started with capital of three million yen.',
    'Kazuo Inamori memorial site · Founding the company');
  debut('Q1398708', 'Co-founded Infosys with fellow engineers in India',
    'Murthy and his colleagues registered Infosys Consultants Private Limited in Pune and began selling software services. The company later moved its headquarters to Bengaluru.',
    'Infosys · Founder profile', 'Infosys · Date and place of incorporation');
  debut('Q312556', 'Opened Amazon’s online bookshop to the public',
    'A year after starting the company, Bezos and his team began taking book orders over the internet. The early service offered an online catalogue and delivered the books by mail.',
    'Amazon · Fifth-anniversary timeline');
  debut('Q157054', 'Founded his own fashion company in Milan',
    'Armani had worked for other fashion houses and as a freelance designer. With Sergio Galeotti, he founded the company that bore his name and began releasing ready-to-wear collections under his own label.',
    'Armani · Brand history', 'Italian securities regulator · Incorporation date');
  debut('Q318149', 'Announced the launch of his own TOM FORD label',
    'After leaving the Gucci Group, Ford announced a new company with Domenico De Sole. The label began with partnerships in eyewear and beauty and later expanded into menswear.',
    'Council of Fashion Designers of America · Tom Ford');
  debut('Q158067', 'Staged her first runway show with the Pirate collection',
    'Westwood was already running a London clothes shop. Pirate, made with Malcolm McLaren, was their first formal runway collection. Its loose shapes drew on historical clothing.',
    'Vivienne Westwood · Recollections of March 1981', 'Vivienne Westwood · Brand timeline');
  debut('Q45661', 'Released N°5, Chanel’s first perfume',
    'Chanel asked perfumer Ernest Beaux to create a fragrance with her. She chose the fifth formula from the samples he presented and kept its number as the name of her first perfume.',
    'Chanel · House archives', 'History · Release date');
  debut('Q235063', 'Won the national competition for the Vietnam Veterans Memorial',
    'As an architecture student, Lin drew two walls of black granite inscribed with names. She submitted the design anonymously. The winning proposal became the Vietnam Veterans Memorial in Washington, DC.',
    'US National Park Service · Design competition');
  debut('Q47780', 'Completed her first permanent building, the Vitra Fire Station',
    'Hadid already had a portfolio of competition entries and architectural drawings. At Weil am Rhein in Germany, their sharp angles took shape as the walls and roof of a real fire station. Architecture magazine reported from the completed building in September 1993, while she was still 42.',
    'Vitra · Fire Station archive', 'Architecture · September 1993 report');
  debut('Q3299073', 'Screened her first feature, Atlantics, at Cannes',
    'In Senegal’s capital, Dakar, Diop filmed the lives of young women waiting for men who had gone to sea. After a series of short films, her first feature was selected for the main competition at Cannes.',
    'Festival de Cannes · Feature debut and film background');
  debut('Q314966', 'Released his first feature film, Black Girl',
    'The Senegalese novelist had already made short films. Black Girl follows a young domestic worker who travels from Dakar to France, telling the story through her observations of the life she finds there.',
    'The Criterion Collection · Black Girl restoration');
  debut('Q55215', 'Premiered his first feature, Amores perros, at Cannes',
    'Iñárritu filmed three stories in Mexico City and linked them through a car crash. The film screened at Cannes Critics’ Week, marking the start of his career as a feature director.',
    'Festival de Cannes · The 2000 premiere');
  debut('Q56005', 'Showed his first feature, The Duellists, at Cannes',
    'After directing television commercials, Scott made a feature about two officers who repeatedly duel during the Napoleonic era. It played in the main competition at Cannes and received the jury prize for a first film.',
    'Festival de Cannes · The Duellists');
  debut('Q299140', 'Took her first feature, Sam & Me, to Cannes',
    'Born in India and later based in Canada, Mehta built her first feature around the meeting of a young Indian immigrant and an elderly Jewish man. The film was selected for Cannes Critics’ Week.',
    'Festival de Cannes · Debut film record', 'Zeitgeist Films · Director biography');
  debut('Q466320', 'Showed her first fiction feature, Salaam Bombay!, at Cannes',
    'Nair had worked mainly in documentary. For her first fiction feature she brought the lives of street children to the screen. It played in the Directors’ Fortnight and won the Caméra d’Or.',
    'Festival de Cannes · Salaam Bombay!');
  debut('Q440423', 'Took her first theatrical feature, Sugar Cane Alley, to Venice',
    'Palcy returned to her native Martinique to adapt Joseph Zobel’s novel. The film shows the family lives of sugarcane workers through the eyes of a child.',
    'Euzhan Palcy · Film archive', 'Euzhan Palcy · Biography');
  debut('Q8006', 'Released his directorial debut, Sanshiro Sugata, in Japan',
    'After working as an assistant director at Toho, Kurosawa adapted Tsuneo Tomita’s novel for his first feature as director. The story follows a young judoka as he grows up through his training.',
    'Japanese Film Database · Release record', 'The Criterion Collection · Early Kurosawa films');
  debut('Q55431', 'Released his first film as director, As Tears Go By, in Hong Kong',
    'Moving from screenwriting into directing, Wong filmed the story of Wah and Fly on the streets of Hong Kong with cinematographer Andrew Lau. The cast included Andy Lau, Jacky Cheung and Maggie Cheung.',
    'Hong Kong Film Archive · As Tears Go By', '1905 Movie Network · Release information');
  debut('Q193628', 'Premiered her first feature, The Virgin Suicides, at Cannes',
    'After making short films, Coppola adapted Jeffrey Eugenides’s novel for the screen. The film had its world premiere at the Cannes Directors’ Fortnight, just five days from her 28th birthday.',
    'American Film Institute · World premiere record', 'Festival de Cannes · Director biography');
  debut('Q182658', 'Published her first novel, To Kill a Mockingbird',
    'In a small Southern town, children watch their father defend a Black man in court. The jacket of an advance copy held by the Morgan Library gives the publication date as July 11.',
    'Morgan Library & Museum · Advance copy');
  debut('Q131333', 'Published her first novel, Adam Bede, under a pen name',
    'Marian Evans had already published stories as George Eliot. For her first novel, the Edinburgh publisher Blackwood issued all three volumes together. The story centres on a carpenter in rural England.',
    'Cambridge University Press · Author chronology', 'University of London · Eliot’s first novel');
  debut('Q180377', 'Published his first detective novel, The Big Sleep',
    'After publishing crime stories in magazines, Chandler brought private detective Philip Marlowe into his first novel. A blackmail case leads Marlowe through Los Angeles.',
    'Library of America · The first novel', 'Open Library · 1939 edition');
  debut('Q12807', 'Published his first novel, The Name of the Rose',
    'Eco had written on semiotics and taught at university before he turned to a murder mystery set in a medieval abbey. Bompiani of Milan published the first Italian edition.',
    'First Italian edition · Publication imprint', 'Publication history · Eco’s first novel');
  debut('Q83566', 'Published her first novel, The House of the Spirits, in Barcelona',
    'A letter Allende began for her ailing grandfather grew into the story of a family across several generations. In an interview, she recalled that she was already 40 when the novel appeared.',
    'Isabel Allende · Publication history', 'Author interview · Age at publication');
  debut('Q892', 'Published The Hobbit for the first time',
    'Alongside his research into medieval languages and literature, Tolkien told stories to his children. Bilbo’s journey became The Hobbit, published in London by George Allen & Unwin.',
    'Tolkien Estate · Biographical timeline', 'Tolkien Estate · Origins of the book');
  debut('Q230141', 'Published her first novel, Purple Hibiscus',
    'Adichie began the novel while studying in the United States. Its teenage narrator, Kambili, describes faith, discipline and love in a Nigerian family. Algonquin Books published the first English edition.',
    'Oxford Dictionary of African Biography · Author profile', 'Kirkus Reviews · First publication');
  debut('Q214477', 'Published her first cookbook with two co-authors',
    'Child, Simone Beck and Louisette Bertholle broke down and tested the steps of French cookery for American home cooks. Knopf published the first volume of Mastering the Art of French Cooking.',
    'Smithsonian Institution · Child’s first cookbook', 'National Endowment for the Humanities · Publication history');
  debut('Q495980', 'Released his first feature, Barking Dogs Never Bite, in South Korea',
    'Bong set his camera in an ordinary apartment complex. A missing dog draws its residents’ lives together in this dark comedy, his first feature after directing shorts.',
    'Korean Film Council · Film record and release date');

  const awards = {
    '诺贝尔物理学奖': 'Nobel Prize in Physics',
    '诺贝尔化学奖': 'Nobel Prize in Chemistry',
    '诺贝尔生理学或医学奖': 'Nobel Prize in Physiology or Medicine',
    '诺贝尔文学奖': 'Nobel Prize in Literature',
    '诺贝尔和平奖': 'Nobel Peace Prize',
    '瑞典央行纪念诺贝尔经济学奖': 'Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel'
  };
  const awardStories = {
    'nobel-13': ['Won his first Nobel Prize for work on wireless telegraphy',
      'Marconi shared the Nobel Prize in Physics with Karl Ferdinand Braun. Their work helped make it possible to transmit telegraph signals by radio.'],
    'nobel-33': ['Won his first Nobel Prize for discovering the Compton effect',
      'Compton measured how the wavelength of X-rays changes when they scatter from electrons. The phenomenon came to bear his name. In 1927 he received the Nobel Prize in Physics for the discovery.'],
    'nobel-193': ['Won the Nobel Prize for synthesising new radioactive elements',
      'Frédéric and Irène Joliot-Curie shared the Nobel Prize in Chemistry. Their experiments showed that new radioactive isotopes could be produced in the laboratory from stable material.'],
    'nobel-68': ['Won his first Nobel Prize for work on parity',
      'Yang and Tsung-Dao Lee proposed that mirror symmetry might fail in weak interactions between elementary particles. Experiments tested their idea, and in 1957 the two physicists shared the Nobel Prize in Physics.'],
    'nobel-524': ['Won the Nobel Peace Prize for his civil rights work',
      'King used nonviolent action to press for the civil rights of Black Americans. In 1964 that work earned him the Nobel Peace Prize.']
  };
  for (const person of window.nobelRecords) {
    const category = awards[person.officialCategory];
    const shortCategory = person.officialCategory === '瑞典央行纪念诺贝尔经济学奖' ? 'prize in Economic Sciences' : category;
    // A few prizes were awarded in a later year than the prize year.
    const prizeYear = person.sources[0].url.match(/\/(\d{4})\//)?.[1] || person.year;
    const reason = person.motivation.trim().replace(/[.!?]$/, '');
    const [title, story] = awardStories[person.id] || [
      'Received the ' + shortCategory,
      person.en + ' received the ' + prizeYear + ' ' + category + '. The official citation reads, “' + reason + '.”'
    ];
    records[person.id] = {
      title, story,
      summary: awardStories[person.id]?.[1] || ('“' + reason + '”'),
      sourceLabels: person.sources.map((source, i) => i === 0
        ? 'Nobel Prize Outreach · Official laureate record'
        : 'Chinese Wikipedia contributors · Award background (CC BY-SA 4.0)')
    };
  }
  window.englishRecords = Object.assign(window.englishRecords || {}, records);
})();
