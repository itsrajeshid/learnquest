/* ============================================================================
 * LearnQuest · World Languages (Spanish, French, Mandarin, Tamil)
 * Daily 5-word illustrated flashcard deck + cumulative spaced review quiz.
 *
 * Rules:
 *  - Every card teaches ONE clear everyday word or polite phrase (never mixed
 *    pairs like "Yes / No" — Yes and No always have their own separate cards).
 *  - Every card includes a storybook watercolor image, spelling breakdown,
 *    easy pronunciation guide, and "Say the word" audio (normal & slow).
 *  - Each day unlocks EXACTLY 5 new everyday words per language.
 *  - Quizzes test ONLY today's words PLUS words learned on previous days
 *    (never words the child hasn't unlocked/learned yet).
 *  - XP and coins scale with the number of questions right (plus a perfect
 *    bonus), saved inside S.lang (auto-synced to Supabase profiles.progress).
 * ============================================================================ */
(function (window) {
  'use strict';

  const WORDS_PER_DAY = 5;
  const XP_PER_RIGHT = 10;
  const COINS_PER_RIGHT = 3;
  const PERFECT_XP = 15;
  const PERFECT_COINS = 5;

  // Format: [id, cat, emoji, img, target, spelling, pron, english, exTarget, exEnglish]
  // Note:
  //  - For Spanish & French: `spelling` is shown as letter chips (derived from `target` if blank)
  //  - For Mandarin: `target` is Hanzi, `spelling` is tone-marked Pinyin, `pron` is kid-friendly sound guide
  const LANGS = {
    es: {
      code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', speech: 'es-ES',
      accent: '#d97757', soft: '#fdf0ea', tagline: 'Spoken by 500M+ people across Spain and the Americas!',
      words: [
        // Day 1 · Everyday Greetings (Yes and No are separate cards!)
        ['es-01','Greetings','👋','assets/lang/hello.webp','Hola','H-o-l-a','OH-lah','Hello','¡Hola, amigo!','Hello, friend!'],
        ['es-02','Greetings','🙏','assets/lang/thankyou.webp','Gracias','G-r-a-c-i-a-s','GRAH-see-ahs','Thank you','Muchas gracias.','Thank you very much.'],
        ['es-03','Greetings','😊','assets/lang/please.webp','Por favor','P-o-r  f-a-v-o-r','por fah-VOR','Please','Agua, por favor.','Water, please.'],
        ['es-05','Greetings','👍','assets/lang/yes.webp','Sí','S-í','see','Yes','Sí, me gusta.','Yes, I like it.'],
        ['es-41','Greetings','✋','assets/lang/no.webp','No','N-o','noh','No','No, gracias.','No, thank you.'],
        // Day 2 · Family & Friends
        ['es-06','Family','👩','assets/lang/mom.webp','Mamá','M-a-m-á','mah-MAH','Mom','Mi mamá es amable.','My mom is kind.'],
        ['es-07','Family','👨','assets/lang/dad.webp','Papá','P-a-p-á','pah-PAH','Dad','Mi papá cocina bien.','My dad cooks well.'],
        ['es-08','Family','🤝','assets/lang/friend.webp','Amigo','A-m-i-g-o','ah-MEE-goh','Friend','Es mi mejor amigo.','He is my best friend.'],
        ['es-09','Family','👦','assets/lang/brother.webp','Hermano','H-e-r-m-a-n-o','ehr-MAH-noh','Brother','Mi hermano juega fútbol.','My brother plays soccer.'],
        ['es-10','Family','👧','assets/lang/sister.webp','Hermana','H-e-r-m-a-n-a','ehr-MAH-nah','Sister','Mi hermana lee libros.','My sister reads books.'],
        // Day 3 · Polite Words & Nature
        ['es-04','Greetings','👋','assets/lang/goodbye.webp','Adiós','A-d-i-ó-s','ah-dee-OHS','Goodbye','¡Adiós, hasta mañana!','Goodbye, see you tomorrow!'],
        ['es-42','Greetings','🧸','assets/lang/sorry.webp','Perdón','P-e-r-d-ó-n','pehr-DOHN','Sorry','Perdón, fue un accidente.','Sorry, it was an accident.'],
        ['es-43','Nature','⭐','assets/lang/star.webp','Estrella','E-s-t-r-e-l-l-a','ehs-TREH-yah','Star','Una estrella brillante.','A bright star.'],
        ['es-44','Nature','🌧️','assets/lang/rain.webp','Lluvia','L-l-u-v-i-a','YOO-bee-ah','Rain','Me gusta la lluvia.','I like the rain.'],
        ['es-45','Nature','🌸','assets/items/rose.webp','Flor','F-l-o-r','flohr','Flower','La flor es bonita.','The flower is pretty.'],
        // Day 4 · Everyday Food & Drink
        ['es-11','Food','💧','assets/lang/water.webp','Agua','A-g-u-a','AH-gwah','Water','Quiero agua fría.','I want cold water.'],
        ['es-12','Food','🥛','assets/lang/milk.webp','Leche','L-e-c-h-e','LEH-cheh','Milk','Bebo leche en el desayuno.','I drink milk at breakfast.'],
        ['es-13','Food','🍞','assets/lang/bread.webp','Pan','P-a-n','pahn','Bread','El pan está rico.','The bread is tasty.'],
        ['es-14','Food','🍎','assets/lang/apple.webp','Manzana','M-a-n-z-a-n-a','mahn-SAH-nah','Apple','Una manzana roja.','A red apple.'],
        ['es-15','Food','🍌','assets/lang/banana.webp','Plátano','P-l-á-t-a-n-o','PLAH-tah-noh','Banana','Me gusta el plátano.','I like bananas.'],
        // Day 5 · Numbers 1–5
        ['es-16','Numbers','1️⃣','assets/lang/one.webp','Uno','U-n-o','OO-noh','One','Tengo un perro.','I have one dog.'],
        ['es-17','Numbers','2️⃣','assets/lang/two.webp','Dos','D-o-s','dohs','Two','Dos ojos brillantes.','Two bright eyes.'],
        ['es-18','Numbers','3️⃣','assets/lang/three.webp','Tres','T-r-e-s','trehs','Three','Tres gatos pequeños.','Three small cats.'],
        ['es-19','Numbers','4️⃣','assets/lang/four.webp','Cuatro','C-u-a-t-r-o','KWAH-troh','Four','Cuatro estaciones.','Four seasons.'],
        ['es-20','Numbers','5️⃣','assets/lang/five.webp','Cinco','C-i-n-c-o','SEEN-koh','Five','Cinco dedos en mi mano.','Five fingers on my hand.'],
        // Day 6 · Colors
        ['es-21','Colors','🔴','assets/lang/red.webp','Rojo','R-o-j-o','ROH-hoh','Red','La flor es roja.','The flower is red.'],
        ['es-22','Colors','🔵','assets/lang/blue.webp','Azul','A-z-u-l','ah-SOOL','Blue','El cielo es azul.','The sky is blue.'],
        ['es-23','Colors','🟢','assets/lang/green.webp','Verde','V-e-r-d-e','BEHR-deh','Green','La rana es verde.','The frog is green.'],
        ['es-24','Colors','🟡','assets/lang/yellow.webp','Amarillo','A-m-a-r-i-l-l-o','ah-mah-REE-yoh','Yellow','El sol es amarillo.','The sun is yellow.'],
        ['es-25','Colors','⚪','assets/lang/white.webp','Blanco','B-l-a-n-c-o','BLAHN-koh','White','La nieve es blanca.','The snow is white.'],
        // Day 7 · Home & Day-to-Day
        ['es-26','Home','🏠','assets/items/cottage.webp','Casa','C-a-s-a','KAH-sah','House','Mi casa es acogedora.','My house is cozy.'],
        ['es-27','Home','🚪','assets/lang/door.webp','Puerta','P-u-e-r-t-a','PWEHR-tah','Door','Abre la puerta.','Open the door.'],
        ['es-28','Home','🪟','assets/items/window.webp','Ventana','V-e-n-t-a-n-a','behn-TAH-nah','Window','Mira por la ventana.','Look out the window.'],
        ['es-29','Home','🪑','assets/items/chair.webp','Silla','S-i-l-l-a','SEE-yah','Chair','Siéntate en la silla.','Sit on the chair.'],
        ['es-30','Home','🛏️','assets/items/bed.webp','Cama','C-a-m-a','KAH-mah','Bed','Hora de ir a la cama.','Time to go to bed.'],
        // Day 8 · School & Learning
        ['es-31','School','📖','assets/items/books.webp','Libro','L-i-b-r-o','LEE-broh','Book','Este libro es divertido.','This book is fun.'],
        ['es-32','School','✏️','assets/lang/pencil.webp','Lápiz','L-á-p-i-z','LAH-pees','Pencil','Necesito un lápiz.','I need a pencil.'],
        ['es-33','School','🏫','assets/lang/school.webp','Escuela','E-s-c-u-e-l-a','ehs-KWEH-lah','School','Voy a la escuela.','I go to school.'],
        ['es-34','School','👩‍🏫','assets/lang/teacher.webp','Maestra','M-a-e-s-t-r-a','mah-EHS-trah','Teacher','La maestra explica bien.','The teacher explains well.'],
        ['es-35','School','🎒','assets/lang/backpack.webp','Mochila','M-o-c-h-i-l-a','moh-CHEE-lah','Backpack','Mi mochila es azul.','My backpack is blue.'],
        // Day 9 · Animals & Sky
        ['es-36','Animals','🐶','assets/items/puppy.webp','Perro','P-e-r-r-o','PEH-rroh','Dog','El perro corre rápido.','The dog runs fast.'],
        ['es-37','Animals','🐱','assets/items/kitten.webp','Gato','G-a-t-o','GAH-toh','Cat','El gato duerme mucho.','The cat sleeps a lot.'],
        ['es-38','Animals','🐦','assets/lang/bird.webp','Pájaro','P-á-j-a-r-o','PAH-hah-roh','Bird','El pájaro canta.','The bird sings.'],
        ['es-39','Nature','☀️','assets/lang/sun.webp','Sol','S-o-l','sohl','Sun','Hoy brilla el sol.','Today the sun shines.'],
        ['es-40','Nature','🌙','assets/items/moon.webp','Luna','L-u-n-a','LOO-nah','Moon','La luna es redonda.','The moon is round.']
      ]
    },
    fr: {
      code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', speech: 'fr-FR',
      accent: '#5c7cd6', soft: '#eef2fc', tagline: 'A cheerful language spoken on five continents!',
      words: [
        // Day 1 · Everyday Greetings (Yes and No are separate cards!)
        ['fr-01','Greetings','👋','assets/lang/hello.webp','Bonjour','B-o-n-j-o-u-r','bohn-ZHOOR','Hello','Bonjour, comment vas-tu ?','Hello, how are you?'],
        ['fr-02','Greetings','🙏','assets/lang/thankyou.webp','Merci','M-e-r-c-i','mehr-SEE','Thank you','Merci beaucoup !','Thank you very much!'],
        ['fr-03','Greetings','😊','assets/lang/please.webp',"S'il te plaît","S'il  te  plaît",'seel tuh PLEH','Please',"Un jus, s'il te plaît.",'A juice, please.'],
        ['fr-05','Greetings','👍','assets/lang/yes.webp','Oui','O-u-i','wee','Yes',"Oui, c'est super !",'Yes, that is great!'],
        ['fr-41','Greetings','✋','assets/lang/no.webp','Non','N-o-n','nohn','No','Non, merci.','No, thank you.'],
        // Day 2 · Family & Friends
        ['fr-06','Family','👩','assets/lang/mom.webp','Maman','M-a-m-a-n','mah-MAHN','Mom','Maman lit une histoire.','Mom reads a story.'],
        ['fr-07','Family','👨','assets/lang/dad.webp','Papa','P-a-p-a','pah-PAH','Dad','Papa prépare le dîner.','Dad makes dinner.'],
        ['fr-08','Family','🤝','assets/lang/friend.webp','Ami','A-m-i','ah-MEE','Friend','C’est mon bon ami.','That is my good friend.'],
        ['fr-09','Family','👦','assets/lang/brother.webp','Frère','F-r-è-r-e','frehr','Brother','Mon frère aime dessiner.','My brother likes to draw.'],
        ['fr-10','Family','👧','assets/lang/sister.webp','Sœur','S-œ-u-r','sur','Sister','Ma sœur chante bien.','My sister sings well.'],
        // Day 3 · Polite Words & Nature
        ['fr-04','Greetings','👋','assets/lang/goodbye.webp','Au revoir','A-u  r-e-v-o-i-r','oh ruh-VWAHR','Goodbye','Au revoir, à demain !','Goodbye, see you tomorrow!'],
        ['fr-42','Greetings','🧸','assets/lang/sorry.webp','Pardon','P-a-r-d-o-n','par-DOHN','Sorry','Pardon, mon ami.','Sorry, my friend.'],
        ['fr-43','Nature','⭐','assets/lang/star.webp','Étoile','É-t-o-i-l-e','eh-TWAHL','Star','Une étoile brillante.','A bright star.'],
        ['fr-44','Nature','🌧️','assets/lang/rain.webp','Pluie','P-l-u-i-e','plwee','Rain','Il tombe de la pluie.','Rain is falling.'],
        ['fr-45','Nature','🌸','assets/items/rose.webp','Fleur','F-l-e-u-r','flur','Flower','La fleur est jolie.','The flower is pretty.'],
        // Day 4 · Everyday Food & Drink
        ['fr-11','Food','💧','assets/lang/water.webp','Eau','E-a-u','oh','Water',"Je voudrais de l'eau.",'I would like some water.'],
        ['fr-12','Food','🥛','assets/lang/milk.webp','Lait','L-a-i-t','leh','Milk','Un verre de lait.','A glass of milk.'],
        ['fr-13','Food','🍞','assets/lang/bread.webp','Pain','P-a-i-n','pahn','Bread','Le pain est chaud.','The bread is warm.'],
        ['fr-14','Food','🍎','assets/lang/apple.webp','Pomme','P-o-m-m-e','pohm','Apple','Une pomme croquante.','A crunchy apple.'],
        ['fr-15','Food','🧀','assets/lang/cheese.webp','Fromage','F-r-o-m-a-g-e','froh-MAHZH','Cheese',"J'aime le fromage.",'I like cheese.'],
        // Day 5 · Numbers 1–5
        ['fr-16','Numbers','1️⃣','assets/lang/one.webp','Un','U-n','uhn','One','Un petit oiseau.','One little bird.'],
        ['fr-17','Numbers','2️⃣','assets/lang/two.webp','Deux','D-e-u-x','duh','Two','Deux mains.','Two hands.'],
        ['fr-18','Numbers','3️⃣','assets/lang/three.webp','Trois','T-r-o-i-s','trwah','Three','Trois étoiles.','Three stars.'],
        ['fr-19','Numbers','4️⃣','assets/lang/four.webp','Quatre','Q-u-a-t-r-e','KAH-truh','Four','Quatre saisons.','Four seasons.'],
        ['fr-20','Numbers','5️⃣','assets/lang/five.webp','Cinq','C-i-n-q','sank','Five','Cinq minutes !','Five minutes!'],
        // Day 6 · Colors
        ['fr-21','Colors','🔴','assets/lang/red.webp','Rouge','R-o-u-g-e','roozh','Red','Un vélo rouge.','A red bicycle.'],
        ['fr-22','Colors','🔵','assets/lang/blue.webp','Bleu','B-l-e-u','bluh','Blue','La mer est bleue.','The sea is blue.'],
        ['fr-23','Colors','🟢','assets/lang/green.webp','Vert','V-e-r-t','vehr','Green',"L'herbe est verte.",'The grass is green.'],
        ['fr-24','Colors','🟡','assets/lang/yellow.webp','Jaune','J-a-u-n-e','zhohn','Yellow','Un canard jaune.','A yellow duck.'],
        ['fr-25','Colors','⚪','assets/lang/white.webp','Blanc','B-l-a-n-c','blahn','White','Un nuage blanc.','A white cloud.'],
        // Day 7 · Home & Day-to-Day
        ['fr-26','Home','🏠','assets/items/cottage.webp','Maison','M-a-i-s-o-n','meh-ZOHN','House','Voici ma maison.','Here is my house.'],
        ['fr-27','Home','🚪','assets/lang/door.webp','Porte','P-o-r-t-e','port','Door','Ferme la porte.','Close the door.'],
        ['fr-28','Home','🪟','assets/items/window.webp','Fenêtre','F-e-n-ê-t-r-e','fuh-NEH-truh','Window','Ouvre la fenêtre.','Open the window.'],
        ['fr-29','Home','🪑','assets/items/chair.webp','Chaise','C-h-a-i-s-e','shehz','Chair','Une grande chaise.','A big chair.'],
        ['fr-30','Home','🛏️','assets/items/bed.webp','Lit','L-i-t','lee','Bed','Mon lit est doux.','My bed is soft.'],
        // Day 8 · School & Learning
        ['fr-31','School','📖','assets/items/books.webp','Livre','L-i-v-r-e','LEE-vruh','Book','Un livre amusant.','A fun book.'],
        ['fr-32','School','✏️','assets/lang/pencil.webp','Crayon','C-r-a-y-o-n','kreh-YOHN','Pencil','Mon crayon est jaune.','My pencil is yellow.'],
        ['fr-33','School','🏫','assets/lang/school.webp','École','É-c-o-l-e','eh-KOHL','School',"J'adore mon école.",'I love my school.'],
        ['fr-34','School','👩‍🏫','assets/lang/teacher.webp','Professeur','P-r-o-f-e-s-s-e-u-r','proh-feh-SUR','Teacher','Merci au professeur.','Thank you to the teacher.'],
        ['fr-35','School','🎒','assets/lang/backpack.webp','Sac','S-a-c','sak','Backpack','Mon sac est prêt.','My backpack is ready.'],
        // Day 9 · Animals & Sky
        ['fr-36','Animals','🐶','assets/items/puppy.webp','Chien','C-h-i-e-n','shee-AHN','Dog','Le chien est joyeux.','The dog is happy.'],
        ['fr-37','Animals','🐱','assets/items/kitten.webp','Chat','C-h-a-t','shah','Cat','Le chat ronronne.','The cat purrs.'],
        ['fr-38','Animals','🐦','assets/lang/bird.webp','Oiseau','O-i-s-e-a-u','wah-ZOH','Bird',"L'oiseau vole haut.",'The bird flies high.'],
        ['fr-39','Nature','☀️','assets/lang/sun.webp','Soleil','S-o-l-e-i-l','soh-LAY','Sun','Il y a du soleil.','It is sunny.'],
        ['fr-40','Nature','🌙','assets/items/moon.webp','Lune','L-u-n-e','loon','Moon','La lune brille.','The moon shines.']
      ]
    },
    zh: {
      code: 'zh', name: 'Mandarin', native: '中文', flag: '🇨🇳', speech: 'zh-CN',
      accent: '#3f9d8f', soft: '#ebf6f4', tagline: 'Discover everyday Mandarin with Hanzi & easy Pinyin!',
      words: [
        // Day 1 · Everyday Greetings (Yes and No are separate cards!)
        ['zh-01','Greetings','👋','assets/lang/hello.webp','你好','nǐ hǎo','nee HOW','Hello','你好，朋友！','Hello, friend!'],
        ['zh-02','Greetings','🙏','assets/lang/thankyou.webp','谢谢','xiè xie','shyeh-shyeh','Thank you','非常谢谢你！','Thank you very much!'],
        ['zh-03','Greetings','😊','assets/lang/please.webp','请','qǐng','cheeng','Please','请进！','Please come in!'],
        ['zh-41','Greetings','👍','assets/lang/yes.webp','是','shì','shur','Yes','是，我喜欢。','Yes, I like it.'],
        ['zh-42','Greetings','✋','assets/lang/no.webp','不','bù','boo','No','不，谢谢。','No, thank you.'],
        // Day 2 · Family & Friends
        ['zh-06','Family','👩','assets/lang/mom.webp','妈妈','mā ma','MAH-mah','Mom','我爱我的妈妈。','I love my mom.'],
        ['zh-07','Family','👨','assets/lang/dad.webp','爸爸','bà ba','BAH-bah','Dad','爸爸在看书。','Dad is reading a book.'],
        ['zh-08','Family','🤝','assets/lang/friend.webp','朋友','péng you','PUNG-yoh','Friend','你是我的好朋友。','You are my good friend.'],
        ['zh-09','Family','👦','assets/lang/brother.webp','哥哥','gē ge','GUH-guh','Older brother','哥哥会下棋。','Older brother plays chess.'],
        ['zh-10','Family','👧','assets/lang/sister.webp','妹妹','mèi mei','MAY-may','Little sister','妹妹在画画。','Little sister is drawing.'],
        // Day 3 · Polite Words & Nature
        ['zh-04','Greetings','👋','assets/lang/goodbye.webp','再见','zài jiàn','zeye jyen','Goodbye','再见，明天见！','Goodbye, see you tomorrow!'],
        ['zh-05','Greetings','🧸','assets/lang/sorry.webp','对不起','duì bù qǐ','dway boo chee','Sorry','对不起，没关系。','Sorry, no problem.'],
        ['zh-43','Nature','⭐','assets/lang/star.webp','星星','xīng xing','sheeng-sheeng','Star','一颗亮星星。','A bright star.'],
        ['zh-44','Nature','🌧️','assets/lang/rain.webp','雨','yǔ','ywee','Rain','下雨了！','It is raining!'],
        ['zh-45','Nature','🌸','assets/items/rose.webp','花','huā','hwah','Flower','这朵花很美。','This flower is pretty.'],
        // Day 4 · Everyday Food & Drink
        ['zh-11','Food','💧','assets/lang/water.webp','水','shuǐ','shway','Water','请给我一杯水。','Please give me a cup of water.'],
        ['zh-12','Food','🥛','assets/lang/milk.webp','牛奶','niú nǎi','nyoh NYE','Milk','早上喝牛奶。','Drink milk in the morning.'],
        ['zh-13','Food','🍚','assets/lang/rice.webp','米饭','mǐ fàn','mee FAHN','Rice','我喜欢吃米饭。','I like eating rice.'],
        ['zh-14','Food','🍎','assets/lang/apple.webp','苹果','píng guǒ','peeng GWOH','Apple','一个红苹果。','One red apple.'],
        ['zh-15','Food','🍵','assets/lang/tea.webp','茶','chá','chah','Tea','爷爷喜欢喝茶。','Grandpa likes drinking tea.'],
        // Day 5 · Numbers 1–5
        ['zh-16','Numbers','1️⃣','assets/lang/one.webp','一','yī','ee','One','一颗星星。','One star.'],
        ['zh-17','Numbers','2️⃣','assets/lang/two.webp','二','èr','ar','Two','两个苹果。','Two apples.'],
        ['zh-18','Numbers','3️⃣','assets/lang/three.webp','三','sān','sahn','Three','三只小猫。','Three kittens.'],
        ['zh-19','Numbers','4️⃣','assets/lang/four.webp','四','sì','suh','Four','四个季节。','Four seasons.'],
        ['zh-20','Numbers','5️⃣','assets/lang/five.webp','五','wǔ','woo','Five','五个手指。','Five fingers.'],
        // Day 6 · Colors
        ['zh-21','Colors','🔴','assets/lang/red.webp','红色','hóng sè','hohng suh','Red','花是红色的。','The flower is red.'],
        ['zh-22','Colors','🔵','assets/lang/blue.webp','蓝色','lán sè','lahn suh','Blue','天空是蓝色的。','The sky is blue.'],
        ['zh-23','Colors','🟢','assets/lang/green.webp','绿色','lǜ sè','lwee suh','Green','青蛙是绿色的。','The frog is green.'],
        ['zh-24','Colors','🟡','assets/lang/yellow.webp','黄色','huáng sè','hwahng suh','Yellow','香蕉是黄色的。','The banana is yellow.'],
        ['zh-25','Colors','⚪','assets/lang/white.webp','白色','bái sè','bye suh','White','云朵是白色的。','The cloud is white.'],
        // Day 7 · Home & Day-to-Day
        ['zh-26','Home','🏠','assets/items/cottage.webp','家','jiā','jyah','Home','我爱我的家。','I love my home.'],
        ['zh-27','Home','🚪','assets/lang/door.webp','门','mén','men','Door','请关门。','Please close the door.'],
        ['zh-28','Home','🪟','assets/items/window.webp','窗户','chuāng hu','chwahng hoo','Window','打开窗户。','Open the window.'],
        ['zh-29','Home','🪑','assets/items/chair.webp','椅子','yǐ zi','yee dzuh','Chair','请坐椅子。','Please sit on the chair.'],
        ['zh-30','Home','🛏️','assets/items/bed.webp','床','chuáng','chwahng','Bed','该上床睡觉了。','Time to go to bed.'],
        // Day 8 · School & Learning
        ['zh-31','School','📖','assets/items/books.webp','书','shū','shoo','Book','我喜欢读这本书。','I like reading this book.'],
        ['zh-32','School','✏️','assets/lang/pencil.webp','铅笔','qiān bǐ','chyen bee','Pencil','这是我的铅笔。','This is my pencil.'],
        ['zh-33','School','🏫','assets/lang/school.webp','学校','xué xiào','shweh shyow','School','我去学校学习。','I go to school to learn.'],
        ['zh-34','School','👩‍🏫','assets/lang/teacher.webp','老师','lǎo shī','low shur','Teacher','老师早安！','Good morning, teacher!'],
        ['zh-35','School','🎒','assets/lang/backpack.webp','书包','shū bāo','shoo bow','Backpack','我的书包很轻。','My backpack is light.'],
        // Day 9 · Animals & Sky
        ['zh-36','Animals','🐶','assets/items/puppy.webp','狗','gǒu','goh','Dog','小狗在跑。','The puppy is running.'],
        ['zh-37','Animals','🐱','assets/items/kitten.webp','猫','māo','mow','Cat','小猫很可爱。','The kitten is cute.'],
        ['zh-38','Animals','🐼','assets/lang/panda.webp','熊猫','xióng māo','shyong mow','Panda','熊猫喜欢吃竹子。','Pandas like eating bamboo.'],
        ['zh-39','Nature','☀️','assets/lang/sun.webp','太阳','tài yáng','tye yahng','Sun','太阳出来了。','The sun came out.'],
        ['zh-40','Nature','🌙','assets/items/moon.webp','月亮','yuè liang','yweh lyahng','Moon','今晚的月亮很圆。','The moon is round tonight.']
      ]
    },
    ta: {
      code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', speech: 'ta-IN',
      accent: '#9b5c9e', soft: '#f7eef8', tagline: 'Learn classic everyday Tamil with Tamil script & easy sounds!',
      words: [
        // Day 1 · Everyday Greetings (Yes and No are separate cards!)
        ['ta-01','Greetings','👋','assets/lang/hello.webp','வணக்கம்','Vanakkam','vah-NAHK-kahm','Hello','வணக்கம், நண்பா!','Hello, friend!'],
        ['ta-02','Greetings','🙏','assets/lang/thankyou.webp','நன்றி','Nandri','NAHN-dree','Thank you','மிக்க நன்றி!','Thank you very much!'],
        ['ta-03','Greetings','😊','assets/lang/please.webp','தயவுசெய்து','Thayavu seithu','thah-YAH-voo SAY-thoo','Please','தயவுசெய்து வாருங்கள்.','Please come in.'],
        ['ta-04','Greetings','👍','assets/lang/yes.webp','ஆமாம்','Aamaam','AH-maam','Yes','ஆமாம், எனக்குப் பிடிக்கும்!','Yes, I like it!'],
        ['ta-05','Greetings','✋','assets/lang/no.webp','இல்லை','Illai','EEL-lay','No','இல்லை, நன்றி.','No, thank you.'],
        // Day 2 · Family & Friends
        ['ta-06','Family','👩','assets/lang/mom.webp','அம்மா','Ammaa','AHM-maa','Mom','என் அம்மா அன்பானவர்.','My mom is kind.'],
        ['ta-07','Family','👨','assets/lang/dad.webp','அப்பா','Appaa','AHP-paa','Dad','அப்பா புத்தகம் படிக்கிறார்.','Dad is reading a book.'],
        ['ta-08','Family','🤝','assets/lang/friend.webp','நண்பன்','Nanban','NAHN-bahn','Friend','நீ என் நல்ல நண்பன்.','You are my good friend.'],
        ['ta-09','Family','👦','assets/lang/brother.webp','அண்ணன்','Annan','AHN-nahn','Older brother','அண்ணன் சதுரங்கம் விளையாடுகிறார்.','Older brother plays chess.'],
        ['ta-10','Family','👧','assets/lang/sister.webp','தங்கை','Thangai','THAHN-gay','Little sister','தங்கை படம் வரைகிறாள்.','Little sister is drawing.'],
        // Day 3 · Polite Words & Nature
        ['ta-11','Greetings','👋','assets/lang/goodbye.webp','போய் வருகிறேன்','Poy varugiren','poy vah-roo-gee-REHN','Goodbye','போய் வருகிறேன், நாளை பார்க்கலாம்!','Goodbye, see you tomorrow!'],
        ['ta-12','Greetings','🧸','assets/lang/sorry.webp','மன்னிக்கவும்','Mannikkavum','mahn-NEEK-kah-voom','Sorry','மன்னிக்கவும், பரவாயில்லை.','Sorry, it is okay.'],
        ['ta-13','Nature','⭐','assets/lang/star.webp','நட்சத்திரம்','Natchathiram','naht-CHAH-thee-rahm','Star','ஒரு பிரகாசமான நட்சத்திரம்.','A bright star.'],
        ['ta-14','Nature','🌧️','assets/lang/rain.webp','மழை','Mazhai','MAH-zhay','Rain','மழை பெய்கிறது!','It is raining!'],
        ['ta-15','Nature','🌸','assets/items/rose.webp','பூ','Poo','poo','Flower','இந்தப் பூ அழகாக உள்ளது.','This flower is pretty.'],
        // Day 4 · Everyday Food & Drink
        ['ta-16','Food','💧','assets/lang/water.webp','தண்ணீர்','Thanneer','THAHN-neer','Water','குளிர்ந்த தண்ணீர் வேண்டும்.','I want cold water.'],
        ['ta-17','Food','🥛','assets/lang/milk.webp','பால்','Paal','paal','Milk','காலையில் பால் குடிக்கிறேன்.','I drink milk in the morning.'],
        ['ta-18','Food','🍚','assets/lang/rice.webp','சோறு','Soru','SOH-roo','Rice','எனக்குச் சோறு பிடிக்கும்.','I like eating rice.'],
        ['ta-19','Food','🍎','assets/lang/apple.webp','ஆப்பிள்','Aappil','AHP-peel','Apple','ஒரு சிவப்பு ஆப்பிள்.','One red apple.'],
        ['ta-20','Food','🍌','assets/lang/banana.webp','வாழைப்பழம்','Vaazhaippazham','VAA-zhay-pah-zhahm','Banana','வாழைப்பழம் இனிப்பாக உள்ளது.','The banana is sweet.'],
        // Day 5 · Numbers 1–5
        ['ta-21','Numbers','1️⃣','assets/lang/one.webp','ஒன்று','Ondru','OHN-droo','One','ஒரு நட்சத்திரம்.','One star.'],
        ['ta-22','Numbers','2️⃣','assets/lang/two.webp','இரண்டு','Irandu','ee-RAHN-doo','Two','இரண்டு வாத்துகள்.','Two ducks.'],
        ['ta-23','Numbers','3️⃣','assets/lang/three.webp','மூன்று','Moondru','MOON-droo','Three','மூன்று பழங்கள்.','Three fruits.'],
        ['ta-24','Numbers','4️⃣','assets/lang/four.webp','நான்கு','Naangu','NAHN-goo','Four','நான்கு பருவங்கள்.','Four seasons.'],
        ['ta-25','Numbers','5️⃣','assets/lang/five.webp','ஐந்து','Ainthu','EYE-nthoo','Five','கையில் ஐந்து விரல்கள்.','Five fingers on a hand.'],
        // Day 6 · Colors
        ['ta-26','Colors','🔴','assets/lang/red.webp','சிவப்பு','Sivappu','see-VAHP-poo','Red','பூ சிவப்பாக உள்ளது.','The flower is red.'],
        ['ta-27','Colors','🔵','assets/lang/blue.webp','நீலம்','Neelam','NEE-lahm','Blue','வானம் நீலமாக உள்ளது.','The sky is blue.'],
        ['ta-28','Colors','🟢','assets/lang/green.webp','பச்சை','Pachai','PAH-chay','Green','இலை பச்சையாக உள்ளது.','The leaf is green.'],
        ['ta-29','Colors','🟡','assets/lang/yellow.webp','மஞ்சள்','Manjal','MAHN-jahl','Yellow','சூரியன் மஞ்சளாக உள்ளது.','The sun is yellow.'],
        ['ta-30','Colors','⚪','assets/lang/white.webp','வெள்ளை','Vellai','VEHL-lay','White','மேகம் வெள்ளையாக உள்ளது.','The cloud is white.'],
        // Day 7 · Home & Day-to-Day
        ['ta-31','Home','🏠','assets/items/cottage.webp','வீடு','Veedu','VEE-doo','House','என் வீடு அழகானது.','My house is lovely.'],
        ['ta-32','Home','🚪','assets/lang/door.webp','கதவு','Kathavu','KAH-thah-voo','Door','கதவைத் திறக்கவும்.','Open the door.'],
        ['ta-33','Home','🪟','assets/items/window.webp','ஜன்னல்','Jannal','JAHN-nahl','Window','ஜன்னலைத் திற.','Open the window.'],
        ['ta-34','Home','🪑','assets/items/chair.webp','நாற்காலி','Naarkaali','NAAR-kaa-lee','Chair','நாற்காலியில் உட்கார்.','Sit on the chair.'],
        ['ta-35','Home','🛏️','assets/items/bed.webp','படுக்கை','Padukkai','PAH-dook-kay','Bed','தூங்கும் நேரம் வந்தது.','Time to go to bed.'],
        // Day 8 · School & Learning
        ['ta-36','School','📖','assets/items/books.webp','புத்தகம்','Puththagam','POOT-thah-gahm','Book','இந்தப் புத்தகம் அருமை.','This book is fun.'],
        ['ta-37','School','✏️','assets/lang/pencil.webp','பென்சில்','Pensil','PEHN-seel','Pencil','எனக்கு ஒரு பென்சில் வேண்டும்.','I need a pencil.'],
        ['ta-38','School','🏫','assets/lang/school.webp','பள்ளி','Palli','PAHL-lee','School','நான் பள்ளிக்குச் செல்கிறேன்.','I go to school.'],
        ['ta-39','School','👩‍🏫','assets/lang/teacher.webp','ஆசிரியர்','Aasiriyar','AH-see-ree-yahr','Teacher','ஆசிரியர் நன்றாகக் கற்பிக்கிறார்.','The teacher teaches well.'],
        ['ta-40','School','🎒','assets/lang/backpack.webp','பள்ளிப் பை','Pallip pai','PAHL-leep pay','Backpack','என் பள்ளிப் பை தயாராக உள்ளது.','My backpack is ready.'],
        // Day 9 · Animals & Sky
        ['ta-41','Animals','🐶','assets/items/puppy.webp','நாய்','Naai','naaye','Dog','நாய்க்குட்டி ஓடுகிறது.','The puppy is running.'],
        ['ta-42','Animals','🐱','assets/items/kitten.webp','பூனை','Poonai','POO-nay','Cat','பூனை மெதுவாகத் தூங்குகிறது.','The cat is sleeping softly.'],
        ['ta-43','Animals','🐦','assets/lang/bird.webp','பறவை','Paravai','PAH-rah-vay','Bird','பறவை பாடுகிறது.','The bird sings.'],
        ['ta-44','Nature','☀️','assets/lang/sun.webp','சூரியன்','Sooriyan','SOO-ree-yahn','Sun','இன்று சூரியன் ஒளிர்கிறது.','Today the sun shines.'],
        ['ta-45','Nature','🌙','assets/items/moon.webp','நிலா','Nilaa','nee-LAA','Moon','இரவில் நிலா வட்டமாக உள்ளது.','The moon is round at night.']
      ]
    }
  };

  // Word field helpers
  const W_ID = 0, W_CAT = 1, W_EM = 2, W_IMG = 3, W_TG = 4, W_SP = 5, W_PR = 6, W_EN = 7, W_EXT = 8, W_EXE = 9;

  let L_UI = { code: null, view: 'hub', idx: 0, hideEn: false, quiz: null, deck: null };

  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const _jsq = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const _shuf = a => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  function todayKey(dateObj) {
    const d = dateObj || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function ensureStore(code) {
    if (typeof S === 'undefined' || !S) return { days: {}, learned: {}, streak: 0, lastQuizDay: null, quizzes: 0, totPts: 0 };
    S.lang = S.lang && typeof S.lang === 'object' ? S.lang : {};
    if (!code) return S.lang;
    const st = S.lang[code] = S.lang[code] && typeof S.lang[code] === 'object' ? S.lang[code] : {};
    st.days = st.days && typeof st.days === 'object' ? st.days : {};
    st.learned = st.learned && typeof st.learned === 'object' ? st.learned : {};
    st.streak = Number(st.streak) || 0;
    st.lastQuizDay = st.lastQuizDay || null;
    st.quizzes = Number(st.quizzes) || 0;
    st.totPts = Number(st.totPts) || 0;
    return st;
  }

  function wordById(code, id) {
    const L = LANGS[code];
    if (!L) return null;
    return L.words.find(w => w[W_ID] === id) || null;
  }

  function unlockedIds(code) {
    const st = ensureStore(code);
    const set = new Set();
    Object.values(st.days).forEach(arr => {
      if (Array.isArray(arr)) arr.forEach(id => set.add(id));
    });
    return [...set];
  }

  function ensureTodayBatch(code, dayKeyOverride) {
    const L = LANGS[code];
    if (!L) return [];
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    if (Array.isArray(st.days[today]) && st.days[today].length) {
      return st.days[today].filter(id => wordById(code, id));
    }
    const already = new Set(unlockedIds(code));
    const nextBatch = L.words.filter(w => !already.has(w[W_ID])).slice(0, WORDS_PER_DAY).map(w => w[W_ID]);
    if (nextBatch.length) {
      st.days[today] = nextBatch;
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
    }
    return nextBatch;
  }

  function getCumulativePool(code, dayKeyOverride) {
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    const todayIds = ensureTodayBatch(code, today);
    const poolSet = new Set();
    Object.keys(st.learned).forEach(id => {
      if (wordById(code, id)) poolSet.add(id);
    });
    Object.entries(st.days).forEach(([day, arr]) => {
      if (day <= today && Array.isArray(arr)) arr.forEach(id => { if (wordById(code, id)) poolSet.add(id); });
    });
    todayIds.forEach(id => poolSet.add(id));
    return {
      today,
      todayIds,
      priorIds: [...poolSet].filter(id => !todayIds.includes(id)),
      allIds: [...poolSet],
      lockedCount: Math.max(0, LANGS[code].words.length - poolSet.size)
    };
  }

  function markWordLearned(code, id, dayKeyOverride) {
    const st = ensureStore(code);
    const today = dayKeyOverride || todayKey();
    if (!wordById(code, id)) return;
    if (!st.learned[id]) {
      st.learned[id] = { first: today, last: today, right: 0, wrong: 0 };
    } else {
      st.learned[id].last = today;
    }
    if (typeof save === 'function') save();
  }

  function imgHtml(w, cls) {
    const src = w[W_IMG];
    const em = w[W_EM];
    if (!src) return `<span class="lang-em-fb">${em}</span>`;
    return `<img class="${cls || 'lang-pic'}" src="${_esc(src)}" alt="${_esc(w[W_EN])}" loading="eager" onerror="this.outerHTML='<span class=&quot;lang-em-fb&quot;>${em}</span>'">`;
  }

  function splitGraphemes(text, locale) {
    const s = String(text || '');
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      try {
        return Array.from(new Intl.Segmenter(locale || 'en', { granularity: 'grapheme' }).segment(s), seg => seg.segment);
      } catch (e) {}
    }
    return s.match(/[\u0B80-\u0BFF][\u0BBE-\u0BCD\u0BD7]*|./gu) || Array.from(s);
  }

  function spellingHtml(code, w) {
    const target = w[W_TG];
    const sp = w[W_SP];
    if (code === 'zh') {
      const chars = Array.from(target).map(ch => `<span class="lang-ch hanzi">${_esc(ch)}</span>`).join('');
      return `<div class="lang-spell-label">Characters &amp; Pinyin</div>
        <div class="lang-spell-chips">${chars}</div>
        <div class="lang-pinyin">${_esc(sp)}</div>`;
    }
    if (code === 'ta') {
      const groups = String(target).split(/\s+/).filter(Boolean);
      const tiles = groups.map(grp => `<span class="lang-word-grp">${splitGraphemes(grp, 'ta').map(ch => `<span class="lang-ch tamil">${_esc(ch)}</span>`).join('')}</span>`).join('<span class="lang-sp-gap"></span>');
      return `<div class="lang-spell-label">Tamil Letters &amp; Spelling</div>
        <div class="lang-spell-chips">${tiles}</div>
        <div class="lang-translit">${_esc(sp)}</div>`;
    }
    const groups = String(target).split(/\s+/).filter(Boolean);
    const tiles = groups.map(grp => `<span class="lang-word-grp">${Array.from(grp).map(ch => `<span class="lang-ch">${_esc(ch)}</span>`).join('')}</span>`).join('<span class="lang-sp-gap"></span>');
    return `<div class="lang-spell-label">Spelling</div><div class="lang-spell-chips">${tiles}</div>`;
  }

  function buildQuizQuestions(code, mode, dayKeyOverride) {
    const L = LANGS[code];
    const poolInfo = getCumulativePool(code, dayKeyOverride);
    // Strict cumulative rule: NEVER pull locked future words!
    const sourceIds = mode === 'today' ? poolInfo.todayIds : poolInfo.allIds;
    const words = _shuf(sourceIds.map(id => wordById(code, id)).filter(Boolean));
    if (!words.length) return [];

    let chosen = words;
    if (chosen.length > 15) {
      const st = ensureStore(code);
      const todayW = words.filter(w => poolInfo.todayIds.includes(w[W_ID]));
      const olderW = words.filter(w => !poolInfo.todayIds.includes(w[W_ID])).sort((a, b) => {
        const ma = st.learned[a[W_ID]] || { right: 0, wrong: 0 };
        const mb = st.learned[b[W_ID]] || { right: 0, wrong: 0 };
        return (ma.right - ma.wrong) - (mb.right - mb.wrong);
      });
      chosen = _shuf([...todayW, ...olderW.slice(0, Math.max(0, 15 - todayW.length))]);
    }

    const allDistractorWords = L.words;
    return chosen.map((w, idx) => {
      const [id, cat, em, img, target, sp, pron, eng, exT, exE] = w;
      const qType = idx % 3; // 0: Target->Eng, 1: Eng->Target, 2: Listen/Clue->Eng
      const peers = _shuf(allDistractorWords.filter(x => x[W_ID] !== id && x[W_EN] !== eng && x[W_TG] !== target)).slice(0, 3);
      const spLabel = (code === 'zh' || code === 'ta') ? `${sp} · ${pron}` : pron;
      const pic = imgHtml(w, 'lang-qpic');
      const lesson = `<div class="lang-lesson-row">${imgHtml(w, 'lang-lpic')}<div><b>${_esc(target)}</b> <small class="lang-pron">(${_esc(spLabel)})</small> = <b>${_esc(eng)}</b><br><small>Example: "${_esc(exT)}" (${_esc(exE)})</small></div></div>`;
      if (qType === 1) {
        const opts = _shuf([target, ...peers.map(x => x[W_TG])]);
        return { id, type: 'en2tg', cat, img, prompt: `How do you say "${eng}" in ${L.name}?`, vis: `<div class="lang-qimg-wrap">${pic}</div><b>${_esc(eng)}</b>`, speak: target, ans: target, opts, lesson };
      }
      if (qType === 2) {
        const opts = _shuf([eng, ...peers.map(x => x[W_EN])]);
        return { id, type: 'listen', cat, img, prompt: `Listen carefully — what does this word mean?`, vis: `<div class="row center" style="gap:8px"><button class="btn teal" onclick="langSpeak('${code}','${_jsq(target)}',0.85,this)">🔊 Say the word</button><button class="btn ghost" onclick="langSpeak('${code}','${_jsq(target)}',0.55,this)">🐢 Slow</button></div><div class="lang-hint-word">${_esc(target)} <small class="lang-pron">(${_esc(spLabel)})</small></div>`, speak: target, ans: eng, opts, lesson };
      }
      const opts = _shuf([eng, ...peers.map(x => x[W_EN])]);
      return { id, type: 'tg2en', cat, img, prompt: `What does "${target}" mean in English?`, vis: `<div class="lang-qimg-wrap">${pic}</div><div class="lang-bigword" style="font-size:1.9rem">${_esc(target)}</div><small class="lang-pron">${_esc(spLabel)}</small>`, speak: target, ans: eng, opts, lesson };
    });
  }

  function langSpeak(code, text, rate, btnEl) {
    const L = LANGS[code];
    if (btnEl && btnEl.classList) {
      btnEl.classList.add('is-speaking');
      setTimeout(() => btnEl.classList.remove('is-speaking'), 900);
    }
    if (!L || !window.speechSynthesis) {
      if (typeof toast === 'function') toast('Voice pronunciation is not available on this browser.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = L.speech;
      u.rate = Number(rate) > 0 ? Number(rate) : 0.85;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const match = voices.find(v => (v.lang || '').toLowerCase().startsWith(L.speech.slice(0, 2).toLowerCase()));
      if (match) u.voice = match;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function masteryStars(rec) {
    if (!rec) return '☆';
    const net = (rec.right || 0) - (rec.wrong || 0);
    if (net >= 3) return '⭐⭐⭐';
    if (net >= 2) return '⭐⭐';
    return '⭐';
  }

  function langStats(code) {
    if (!code) {
      return Object.keys(LANGS).reduce((acc, c) => { acc[c] = langStats(c); return acc; }, {});
    }
    const st = ensureStore(code);
    const info = getCumulativePool(code);
    const learnedCount = Object.keys(st.learned).length;
    return {
      code,
      totalWords: LANGS[code].words.length,
      learnedCount,
      todayCount: info.todayIds.length,
      priorCount: info.priorIds.length,
      quizPoolCount: info.allIds.length,
      lockedCount: info.lockedCount,
      streak: st.streak,
      totPts: st.totPts
    };
  }

  /* ---------- Views ---------- */
  function renderHub() {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    const cards = Object.values(LANGS).map(L => {
      const s = langStats(L.code);
      const pct = Math.round((s.learnedCount / s.totalWords) * 100);
      return `<article class="card lang-card" style="--la:${L.accent};--lsoft:${L.soft}">
        <div class="row between">
          <div class="lang-head"><span class="lang-flag">${L.flag}</span><div><h3>${_esc(L.name)}</h3><small>${_esc(L.native)}</small></div></div>
          <span class="pill">${s.learnedCount}/${s.totalWords} learned</span>
        </div>
        <p style="margin:8px 0">${_esc(L.tagline)}</p>
        <div class="lang-bar"><span style="width:${pct}%"></span></div>
        <div class="row between" style="margin-top:10px;font-size:.86rem;color:#5a5a55">
          <span>🔥 ${s.streak} day streak · ⭐ ${s.totPts} XP</span>
          <span>🔒 ${s.lockedCount} coming later</span>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn alt" onclick="langOpen('${L.code}')">📖 Today's 5 flashcards</button>
          <button class="btn ghost" onclick="langStartQuiz('${L.code}','all')">🎯 Quiz (${s.quizPoolCount})</button>
        </div>
      </article>`;
    }).join('');

    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="back()">← Back</button><h2>🌍 World Languages</h2><span></span></div>
      <p class="lead">Learn <b>5 new illustrated flashcards</b> each day! Every card shows one clear word with its picture, spelling, pronunciation, and audio. Yesterday's words stay in your deck so quizzes build on what you learned.</p>
      <div class="lang-grid">${cards}</div>`;
  }

  function renderLangHome(code) {
    const appEl = document.getElementById('app');
    const L = LANGS[code];
    if (!appEl || !L) return renderHub();
    const st = ensureStore(code);
    const info = getCumulativePool(code);
    const todayWords = info.todayIds.map(id => wordById(code, id)).filter(Boolean);
    const priorWords = info.priorIds.map(id => wordById(code, id)).filter(Boolean);
    const todayDone = todayWords.filter(w => !!st.learned[w[W_ID]]).length;
    const quizPts = info.allIds.length * XP_PER_RIGHT;
    const quizCoins = info.allIds.length * COINS_PER_RIGHT;

    const flashTile = (w, idx, deckType, isToday) => {
      const rec = st.learned[w[W_ID]];
      const badge = rec
        ? `<span class="lang-fc-badge is-ok" title="Learned ${rec.first}">${masteryStars(rec)}</span>`
        : `<span class="lang-fc-badge is-new">New</span>`;
      const spKey = code === 'zh' ? 'Pinyin' : code === 'ta' ? 'Letters' : 'Spell';
      return `<article class="lang-fc${isToday ? ' is-today' : ''}" style="--la:${L.accent}" onclick="langStartLearn('${code}',${idx},'${deckType}')" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();langStartLearn('${code}',${idx},'${deckType}')}">
        <div class="lang-fc-top"><span class="lang-fc-cat">${_esc(w[W_CAT])}</span>${badge}</div>
        <div class="lang-fc-img">${imgHtml(w, 'lang-fc-pic')}</div>
        <div class="lang-fc-word">${_esc(w[W_TG])}</div>
        <div class="lang-fc-spell"><span class="lang-fc-k">${spKey}</span>${_esc(w[W_SP])}</div>
        <div class="lang-fc-pron"><span class="lang-fc-k">Say</span><b>${_esc(w[W_PR])}</b></div>
        <div class="lang-fc-en">${_esc(w[W_EN])}</div>
        <button class="lang-fc-say" onclick="event.stopPropagation();langSpeak('${code}','${_jsq(w[W_TG])}',0.85,this)" aria-label="Say ${_esc(w[W_TG])}">🔊 Say it</button>
      </article>`;
    };

    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="languages()">← Languages</button><span class="pill">🔥 ${st.streak} day streak · ⭐ ${st.totPts} XP</span></div>
      <div class="card" style="background:${L.soft};border-color:${L.accent}">
        <div class="row between">
          <div class="lang-head"><span class="lang-flag">${L.flag}</span><div><h2 style="margin:0">${_esc(L.name)} <small style="font-weight:500">${_esc(L.native)}</small></h2><small>${_esc(info.today)} · ${todayDone}/${todayWords.length} of today's flashcards learned</small></div></div>
          <span class="tag">${info.allIds.length}/${L.words.length} unlocked</span>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn alt" onclick="langStartLearn('${code}',0,'today')">📖 ${todayDone === todayWords.length ? 'Review Today\'s 5 Flashcards' : 'Start Today\'s 5 Flashcards'}</button>
          <button class="btn" onclick="langStartQuiz('${code}','all')">🎯 Cumulative Quiz (${info.allIds.length} words · up to ${quizPts} XP, 🪙 ${quizCoins})</button>
        </div>
        <p style="margin-top:8px"><small>Tap any flashcard below to flip into full view! Quiz includes <b>only</b> today's words${priorWords.length ? ` + <b>${priorWords.length}</b> words you learned earlier` : ''}. 🔒 <b>${info.lockedCount}</b> future words stay locked until coming days!</small></p>
      </div>
      <section class="card"><h3>✨ Today's 5 Flashcards</h3><div class="lang-fc-grid">${todayWords.map((w, i) => flashTile(w, i, 'today', true)).join('')}</div></section>
      ${priorWords.length ? `<section class="card"><h3>🧠 Your Remembered Flashcards (Previous Days)</h3><div class="lang-fc-grid">${priorWords.map((w, i) => flashTile(w, i, 'prior', false)).join('')}</div></section>` : `<section class="card"><h3>🧠 Flashcard Notebook</h3><p><small>After today, every flashcard you learn stays remembered here and joins tomorrow's review quiz! Come back tomorrow to unlock 5 more words.</small></p></section>`}`;
  }

  function currentDeckWords(code) {
    const info = getCumulativePool(code);
    const ids = L_UI.deck === 'prior' ? info.priorIds : info.todayIds;
    return { info, words: ids.map(id => wordById(code, id)).filter(Boolean) };
  }

  function renderLearnCard() {
    const appEl = document.getElementById('app');
    const code = L_UI.code, L = LANGS[code];
    if (!appEl || !L) return renderHub();
    const { info, words } = currentDeckWords(code);
    if (!words.length) return renderLangHome(code);
    const i = Math.max(0, Math.min(words.length - 1, L_UI.idx));
    L_UI.idx = i;
    const w = words[i];
    markWordLearned(code, w[W_ID]);
    const isLast = i === words.length - 1;
    const dots = words.map((_, k) => `<button type="button" class="lang-dot${k <= i ? ' on' : ''}${k === i ? ' cur' : ''}" onclick="langJumpLearn(${k})" aria-label="Word ${k + 1}"></button>`).join('');
    const hideEn = !!L_UI.hideEn;
    const deckLabel = L_UI.deck === 'prior' ? 'Remembered Deck' : "Today's Flashcards";

    appEl.innerHTML = `<div class="row between">
        <button class="btn ghost" onclick="langOpen('${code}')">← ${_esc(L.name)}</button>
        <span class="pill">${deckLabel} · ${i + 1} of ${words.length}</span>
        <button class="btn ghost" style="padding:7px 12px;font-size:.86rem" onclick="langToggleEn()">${hideEn ? '👁 Show English' : '🙈 Hide English'}</button>
      </div>
      <div class="lang-dots">${dots}</div>
      <div class="card lang-flash" style="--la:${L.accent};--lsoft:${L.soft}">
        <div class="lang-flash-head">
          <span class="tag">${_esc(w[W_CAT])}</span>
          <span class="lang-flash-num">Card ${i + 1} / ${words.length}</span>
        </div>
        <div class="lang-fimg-wrap" onclick="langSpeak('${code}','${_jsq(w[W_TG])}',0.85,this)" title="Tap picture to hear word">
          ${imgHtml(w, 'lang-fimg')}
        </div>
        <div class="lang-bigword">${_esc(w[W_TG])}</div>
        <div class="lang-spell-box">${spellingHtml(code, w)}</div>
        <div class="lang-pron-box">
          <span class="lang-pron-lbl">Pronunciation</span>
          <span class="lang-pron-val">${_esc(w[W_PR])}</span>
        </div>
        <div class="lang-audio-row">
          <button class="btn teal lang-say-main" onclick="langSpeak('${code}','${_jsq(w[W_TG])}',0.85,this)">🔊 Say the word</button>
          <button class="btn ghost lang-say-slow" onclick="langSpeak('${code}','${_jsq(w[W_TG])}',0.55,this)">🐢 Slow</button>
        </div>
        <div class="lang-meaning${hideEn ? ' is-hidden' : ''}" onclick="if(this.classList.contains('is-hidden')){langToggleEn()}">
          ${hideEn
            ? `<div class="lang-cover">Tap to reveal English meaning</div>`
            : `<div class="lang-eng">${_esc(w[W_EN])}</div>
               <div class="lang-ex">
                 <div class="lang-ex-line"><b>Example:</b> ${_esc(w[W_EXT])} <button class="lang-ex-btn" onclick="event.stopPropagation();langSpeak('${code}','${_jsq(w[W_EXT])}',0.82,this)" aria-label="Hear example sentence">🔊</button></div>
                 <small>${_esc(w[W_EXE])}</small>
               </div>`}
        </div>
      </div>
      <div class="row between" style="margin-top:14px">
        <button class="btn ghost" ${i === 0 ? 'disabled' : ''} onclick="langStepLearn(-1)">← Previous</button>
        ${isLast
          ? `<button class="btn alt" onclick="langStartQuiz('${code}','all')">🎯 Ready! Start Quiz (${info.allIds.length} words)</button>`
          : `<button class="btn alt" onclick="langStepLearn(1)">Next flashcard →</button>`}
      </div>`;
  }

  function renderQuiz() {
    const appEl = document.getElementById('app');
    const qz = L_UI.quiz;
    if (!appEl || !qz) return renderHub();
    const L = LANGS[qz.code];
    if (qz.i >= qz.qs.length) return renderQuizSummary();
    const q = qz.qs[qz.i];
    appEl.innerHTML = `<div class="row between"><button class="btn ghost" onclick="langOpen('${qz.code}')">← Stop</button><span class="pill">${L.flag} ${_esc(L.name)} · ${_esc(q.cat)}</span><span class="pill">${qz.i + 1}/${qz.qs.length}</span></div>
      <div class="card q">
        <div class="vis" style="flex-direction:column;gap:8px">${q.vis}</div>
        <h2 class="qt">${_esc(q.prompt)}</h2>
        <div class="opts">${q.opts.map((o, idx) => `<button class="opt" onclick="langPick(${idx})">${_esc(o)}</button>`).join('')}</div>
        <div id="lfb" aria-live="polite" style="margin-top:12px"></div>
      </div>`;
  }

  function langPick(idx) {
    const qz = L_UI.quiz;
    if (!qz || qz.locked) return;
    const q = qz.qs[qz.i];
    const btns = document.querySelectorAll('.opt');
    const btn = btns[idx];
    if (!btn) return;
    const st = ensureStore(qz.code);
    const today = todayKey();
    const rec = st.learned[q.id] = st.learned[q.id] || { first: today, last: today, right: 0, wrong: 0 };
    rec.last = today;

    if (q.opts[idx] === q.ans) {
      qz.locked = true;
      btns.forEach(b => b.disabled = true);
      btn.classList.add('good');
      btn.textContent = '✓ ' + btn.textContent;
      if (qz.tries === 0) {
        qz.right++;
        rec.right = (rec.right || 0) + 1;
      }
      if (typeof beep === 'function') beep(1);
      const fb = document.getElementById('lfb');
      if (fb) fb.innerHTML = `<div class="lang-fb good">🎉 Awesome! ${q.lesson}</div>`;
      if (typeof save === 'function') save();
      setTimeout(() => { qz.i++; qz.tries = 0; qz.locked = false; renderQuiz(); }, 1200);
    } else {
      btn.classList.add('no');
      btn.disabled = true;
      btn.textContent = '✗ ' + btn.textContent;
      if (qz.tries === 0) rec.wrong = (rec.wrong || 0) + 1;
      qz.tries++;
      if (typeof beep === 'function') beep(0);
      const fb = document.getElementById('lfb');
      if (fb) fb.innerHTML = `<div class="lesson"><h3>Nice try! 💡</h3>${q.lesson}<p style="margin:6px 0 0"><b>Pick the right answer to keep going!</b></p></div>`;
      if (typeof save === 'function') save();
    }
  }

  function renderQuizSummary() {
    const appEl = document.getElementById('app');
    const qz = L_UI.quiz;
    const L = LANGS[qz.code];
    const st = ensureStore(qz.code);
    const total = qz.qs.length;
    const right = qz.right;
    const isPerfect = right === total && total > 0;
    const xpEarned = right * XP_PER_RIGHT + (isPerfect ? PERFECT_XP : 0);
    const coinsEarned = right * COINS_PER_RIGHT + (isPerfect ? PERFECT_COINS : 0);

    if (!qz.awarded) {
      qz.awarded = true;
      const today = todayKey();
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yKey = todayKey(y);
      if (st.lastQuizDay !== today) {
        st.streak = st.lastQuizDay === yKey ? st.streak + 1 : 1;
        st.lastQuizDay = today;
      }
      st.quizzes = (st.quizzes || 0) + 1;
      st.totPts = (st.totPts || 0) + xpEarned;
      if (typeof S !== 'undefined' && S) {
        S.xp = (S.xp || 0) + xpEarned;
        S.coins = (S.coins || 0) + coinsEarned;
      }
      if (typeof bankLog === 'function' && coinsEarned > 0) {
        bankLog(coinsEarned, 'lang', `${L.name} quiz (${right}/${total})`);
      }
      if (typeof logResult === 'function') logResult('lang-' + qz.code, right, total);
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
      if (typeof beep === 'function') beep(2);
    }

    const info = getCumulativePool(qz.code);
    appEl.innerHTML = `<div class="card center" style="padding:26px">
      <div style="font-size:3rem">${isPerfect ? '🏆' : '🌟'}</div>
      <h2>${isPerfect ? 'Perfect Score!' : 'Great Practice!'}</h2>
      <p class="lead">You got <b>${right} out of ${total}</b> ${_esc(L.name)} questions right on the first try!</p>
      <div class="row center" style="gap:10px;margin:14px 0">
        <span class="pill" style="font-size:1.05rem">⭐ +${xpEarned} XP</span>
        <span class="pill" style="font-size:1.05rem">🪙 +${coinsEarned} coins</span>
        <span class="pill" style="font-size:1.05rem">🔥 ${st.streak} day streak</span>
      </div>
      <p><small>Remembered flashcards: <b>${Object.keys(st.learned).length}/${L.words.length}</b> · ${info.lockedCount ? `Come back tomorrow to unlock <b>5</b> more new flashcards!` : `You unlocked every word in ${L.name}! Keep reviewing!`}</small></p>
      <div class="row center" style="margin-top:16px">
        <button class="btn alt" onclick="langOpen('${qz.code}')">📖 Back to Flashcards</button>
        <button class="btn ghost" onclick="langStartQuiz('${qz.code}','all')">🔁 Quiz Again</button>
      </div>
    </div>`;
  }

  /* ---------- Public API ---------- */
  function languages(code) {
    L_UI.quiz = null;
    if (code && LANGS[code]) { L_UI.code = code; L_UI.view = 'lang'; return renderLangHome(code); }
    L_UI.code = null; L_UI.view = 'hub';
    renderHub();
  }
  function langOpen(code) { L_UI.code = code; L_UI.view = 'lang'; L_UI.quiz = null; renderLangHome(code); }
  function langStartLearn(code, idx, deckType) {
    ensureTodayBatch(code);
    L_UI.code = code; L_UI.view = 'learn'; L_UI.deck = deckType === 'prior' ? 'prior' : 'today';
    L_UI.idx = idx || 0;
    renderLearnCard();
  }
  function langStepLearn(delta) {
    L_UI.idx = (L_UI.idx || 0) + delta;
    renderLearnCard();
  }
  function langJumpLearn(idx) {
    L_UI.idx = idx;
    renderLearnCard();
  }
  function langToggleEn() {
    L_UI.hideEn = !L_UI.hideEn;
    renderLearnCard();
  }
  function langStartQuiz(code, mode) {
    const qs = buildQuizQuestions(code, mode || 'all');
    if (!qs.length) return langOpen(code);
    L_UI.code = code; L_UI.view = 'quiz';
    L_UI.quiz = { code, mode: mode || 'all', qs, i: 0, right: 0, tries: 0, locked: false, awarded: false };
    renderQuiz();
  }

  // Keyboard shortcuts while viewing a flashcard (Left/Right arrows & Space to hear word)
  document.addEventListener('keydown', e => {
    if (L_UI.view !== 'learn' || !L_UI.code) return;
    if (!document.querySelector('.lang-flash')) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') { langStepLearn(1); }
    else if (e.key === 'ArrowLeft') { langStepLearn(-1); }
    else if (e.key === ' ' && tag !== 'BUTTON') {
      e.preventDefault();
      const { words } = currentDeckWords(L_UI.code);
      const w = words[L_UI.idx];
      if (w) langSpeak(L_UI.code, w[W_TG], 0.85, document.querySelector('.lang-say-main'));
    }
  });

  window.LANGS = LANGS;
  window.languages = languages;
  window.langOpen = langOpen;
  window.langStartLearn = langStartLearn;
  window.langStepLearn = langStepLearn;
  window.langJumpLearn = langJumpLearn;
  window.langToggleEn = langToggleEn;
  window.langStartQuiz = langStartQuiz;
  window.langPick = langPick;
  window.langSpeak = langSpeak;
  window.langStats = langStats;
  window._langTest = { ensureTodayBatch, getCumulativePool, markWordLearned, buildQuizQuestions, todayKey, wordById };
})(window);
