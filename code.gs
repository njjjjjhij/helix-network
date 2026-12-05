/**
 * Helix Network v2 — server side
 * ---------------------------------------------------------------------------
 * Two files make this app: code.gs (this file) and index.html.
 *
 * Deploy
 *   1. script.google.com  ->  New project
 *   2. Paste this file into Code.gs, then add an HTML file named "index"
 *      and paste index.html into it.
 *   3. Deploy -> New deployment -> Web app
 *        Execute as: Me          Who has access: as you need
 *   4. Open the /exec URL.
 *
 * Notes
 *   - The catalog below is the real gn-math zones catalog: 876 playable titles
 *     with their exact bundle paths. Every card shows that game's own gn-math
 *     cover art (covers repo, keyed by catalog id), and both the covers and the
 *     game bundles are served from the jsDelivr mirror in CONFIG.
 *   - Void AI talks to OpenRouter. PROXY_ONLY = true keeps the key on the
 *     server and gives up token-by-token streaming; false lets the browser
 *     stream directly (faster, key is visible to the page).
 *   - Helix Browser loads pages through browse() with UrlFetchApp, rewrites
 *     them for srcdoc and bridges link clicks back to the app. Search engines
 *     that refuse server-side requests get an "open in a new tab" fallback.
 */

var CONFIG = {
  APP: 'Helix Network',
  VERSION: 'v3.0',
  BUILD: '2026-12-05',
  /* Read from Project Settings → Script properties, key OPENROUTER_API_KEY.
     Never commit a key: this file is public. */
  OPENROUTER_KEY: PropertiesService.getScriptProperties().getProperty('OPENROUTER_API_KEY') || '',
  MODEL: 'nvidia/nemotron-3.5-super-vl:free',
  FALLBACK_MODELS: ['openrouter/free', 'google/gemma-4-31b-it:free'],
  PROXY_ONLY: false,
  ENDPOINT: 'https://openrouter.ai/api/v1/chat/completions',
  GAME_BASE: 'https://cdn.jsdelivr.net/gh/freebuisness/html@main/',
  COVER_BASE: 'https://cdn.jsdelivr.net/gh/freebuisness/covers@main/',
  SYSTEM_PROMPT: 'You are Void AI, the assistant built into Helix Network v3. Be precise, warm and concise. ' +
    'Use Markdown for structure and fenced code blocks for code. When the user sends an image, answer about what ' +
    'is actually in it. If you are unsure or the information is not in front of you, say so plainly instead of guessing.'
};

/**
 * Catalog rows: [id, name, author, tags, featured, path]
 *   tags      space separated: port | flash | fnf | emulator | tools (+ platform)
 *   path      game bundle, relative to CONFIG.GAME_BASE
 *   cover     built on the client as CONFIG.COVER_BASE + id + '.png'
 */
var CATALOG = [[816,"-3","Mauzer2137","port",0,"816.html"],[817,"-b","bermud","port",0,"817-f.html"],[653,"1 Date Danger","Knives","",0,"653-fix2.html"],[883,"10 Bullets","Michel Gerard","flash",0,"883.html"],[430,"10 Minutes Till Dawn","flanne","",0,"430-fix2.html"],[893,"115 in 1","Super Vision","emulator nes",0,"893.html"],[295,"12 Mini Battles","Shared Dreams Studio","",0,"295-fix.html"],[58,"1v1.LoL","JustPlay.LOL","",0,"58-fix2.html"],[819,"20 Minutes Till Dawn","Flanne, Rah, Bog","port",0,"819-fix2.html"],[114,"2048","Gabriele Cirulli","",0,"114-fix2.html"],[375,"2048 Merge Run","Yandex","",0,"375-fix2.html"],[663,"3D Bolt Master","Joymaster Puzzle Game Studio","",0,"663-fix2.html"],[320,"3D Bowling","Italic Games","",0,"320-fix2.html"],[858,"60 Seconds! Reatomized","Robot Gentleman","port",1,"858.html"],[732,"64 in 1 NES","idk","emulator nes",0,"732-fix2.html"],[146,"8 Ball Classic","Famobi","",0,"146-fix2.html"],[115,"8 Ball Pool","Miniclip.com","",0,"115-fix.html"],[431,"99 Balls","Diamond Games","",0,"431-fix2.html"],[258,"A Bite at Freddy's","Garrett McKay","port",0,"258-fix.html"],[59,"A Dance of Fire and Ice","fizzd","",0,"59-fix2.html"],[672,"A Difficult Game About Climbing","Pontypants","port",0,"672-fix2.html"],[719,"A Game About Feeding A Black Hole","Aarimous, Thornityco","",0,"719-fix2.html"],[435,"A Small World Cup","rujogames","",0,"435-fix.html"],[432,"Abandoned","krutovig","",0,"432-fix.html"],[823,"Ace Attorney Investigations - Miles Edgeworth","Capcom","emulator nds",0,"823-fix2.html"],[60,"Achievement Unlocked","jmtb02","flash",0,"60-fix.html"],[61,"Achievement Unlocked 2","jmtb02","flash",0,"61-fix.html"],[62,"Achievement Unlocked 3","jmtb02","flash",0,"62-fix.html"],[354,"Adventure Capatalist","Hyper Hippo Games","",0,"354-fix2.html"],[443,"Adventure Drivers","Domas Kazragis","",0,"443-fix2.html"],[444,"Ages of Conflict","JoySpark Games","",0,"444-fix.html"],[304,"Alien Hominid","Tom Fulp, Dan Paladin","flash",0,"304-fix.html"],[450,"Amanda the Adventurer","MANGLEDmaw Games, DreadXP","port",0,"450-fix2.html"],[26,"Amaze","CrazyLabs","",0,"26-fix2.html"],[426,"Andy's Apple Farm","M36games","port",0,"426-fix2.html"],[63,"Angry Birds","Rovio Entertainment","",0,"63-fix2.html"],[316,"Angry Birds Chrome","Rovio","",0,"316-fix.html"],[147,"Angry Birds Showdown","Rovio Entertainment","",0,"147-fix2.html"],[828,"Animal Crossing (GAMECUBE)","Nintendo, turtlekiosk","port",0,"828.html"],[711,"Antonblast","Summitsphere","port",1,"711-fix.html"],[899,"Ape Escape","Japan Studio","emulator PS1",0,"899.html"],[783,"Apes vs Helium","mdtowerz","port",0,"783-fix.html"],[821,"Apollo Justice - Ace Attorney","Capcom","emulator nds",0,"821-fix2.html"],[448,"Aquapark.io","Voodoo","",0,"448-fix2.html"],[148,"Archery World Tour","Famobi","",0,"148-fix2.html"],[645,"Arthur's Nightmare","Varun R.","port",0,"645-fix2.html"],[13,"Attack Hole","Homa Games","",0,"13-fix2.html"],[552,"Aviamasters","BGaming","",0,"552-fix2.html"],[436,"Awesome Tanks","coolmathgames","",0,"436-fix.html"],[438,"Awesome Tanks 2","coolmathgames","",0,"438-fix.html"],[849,"Azahar (Emulator)","Azahar Contributors, Sexyplankton","emulator tools",0,"849.html"],[64,"Backrooms","Esyverse","",0,"64-fix4.html"],[268,"Bacon May Die","SnoutUp","",0,"268-fix2.html"],[269,"Bad Ice Cream","Nitrome","",0,"269-fix2.html"],[270,"Bad Ice Cream 2","Nitrome","",0,"270-fix2.html"],[271,"Bad Ice Cream 3","Nitrome","",0,"271-fix2.html"],[522,"Bad Monday Simulator","Lumpy, Spasco","",0,"522-fix2.html"],[166,"Bad Parenting 1","98corbins","port",1,"166-fix2.html"],[752,"Bad Piggies","Rovio Entertainment, EDURocks","port",0,"752-fix.html"],[472,"Bad Time Simulator","jcw87","",0,"472-fix2.html"],[65,"Baldi's Basics","Basically Games","",0,"65-fix2.html"],[466,"Baldi's Basics Classic Remastered","Basically Games","port",0,"466-fix2.html"],[467,"Baldi's Basics Plus","Basically Games","port",1,"467-fix2.html"],[815,"Baldi's Basics The Ultra Decompile","SeenWonderAlex","",0,"815.html"],[149,"Ball Blast","Voodoo","",0,"149-fix2.html"],[697,"Bank Robbery","justaliendev","",0,"697-fix2.html"],[439,"Bank Robbery 2","justaliendev","",0,"439-fix.html"],[698,"Bank Robbery 3","justaliendev","",0,"698-fix2.html"],[775,"Bart Bash","TeleSTOP","",0,"775-fix.html"],[740,"Bart Blast","epickface","",0,"740-fix2.html"],[547,"Baseball Bros","Blue Wizard","",0,"547-fix.html"],[25,"Basket Battle","Supersonic Studios LTD","",0,"25-fix2.html"],[285,"Basket Bros","Blue Wizard Digital","",0,"285-fix2.html"],[66,"Basket Random","RHM Interactive OÜ","",0,"66-fix2.html"],[28,"Basketball Frvr","FRVR","",0,"28-fix2.html"],[272,"Basketball Stars","MadPuffers","",0,"272-ff.html"],[29,"Bazooka Boy","Supersonic Studios LTD","",0,"29-fix2.html"],[787,"BeatBlock","BubbleTabby, sunsuke","port",0,"787-fix.html"],[215,"Bendy and the Ink Machine","Joey Drew Studios","port",1,"215-fix2.html"],[803,"Bendy and the Ink Machine: ALL CHAPTERS","Joey Drew Studios","port",0,"803-fix2.html"],[455,"BERGENTRUCK 201x","Paledoptera","port",0,"455-fix2.html"],[637,"BFDIA 5b","Cary Huang","flash",0,"637-fix3.html"],[638,"BFDIA 5b: 5*30","Mawilite, Cary Huang","flash",0,"638-fix2.html"],[69,"Big ICE Tower Tiny Square","EvilObjective","",0,"69-fix.html"],[68,"Big NEON Tower Tiny Square","EvilObjective","",0,"68-fix2.html"],[67,"Big Tower Tiny Square","EvilObjective","",0,"67-fix2.html"],[170,"Big Tower Tiny Square 2","EO Interactive","flash",0,"170-fix2.html"],[350,"Binding of Issac: Wrath of the Lamb","Edmund McMillen","flash",0,"350-fix.html"],[561,"BitGun.io","Hazmob","",0,"561-fix2.html"],[70,"BitLife","Candywriter","",0,"70-fix2.html"],[330,"BitPlanes","Anton Medvedev","",0,"330-fix2.html"],[312,"BlackJack","Synic-dx","",0,"312-fix.html"],[167,"Blade Ball","??","",0,"167-fix.html"],[6,"Block Blast","reunbozdo","",0,"6-fix3.html"],[273,"BlockPost","SkullCap Studios","",0,"273-fix.html"],[168,"Blocky Snakes","Beedo Games","",0,"168-fix2.html"],[454,"BLOODMONEY!","SHROOMYCHRIST-STUDIOS","port",0,"454-fix2.html"],[71,"Bloons TD","Ninja Kiwi","flash",0,"71-fix2.html"],[72,"Bloons TD 2","Ninja Kiwi","flash",0,"72-fix.html"],[73,"Bloons TD 3","Ninja Kiwi","flash",0,"73-fix2.html"],[74,"Bloons TD 4","Ninja Kiwi","flash",0,"74-fix.html"],[75,"Bloons TD 5","Ninja Kiwi","flash",0,"75-fix3.html"],[169,"Bloxorz","Damien Clarke","",0,"169-fix.html"],[353,"Blumgi Rocket","Blumgi","",0,"353-fix2.html"],[76,"Bob The Robber 2","Meow Beast","",0,"76-fix3.html"],[562,"Boom Slingers: Reboom","Boom Corp","",0,"562-fix2.html"],[30,"Bottle Jump 3D","CASUAL AZUR GAMES","",0,"30-fix2.html"],[437,"Bouncemasters","Azur Games, Playgendary","",0,"437-fix2.html"],[0,"Bowmasters","Azur Games, Playgendary","",0,"0-fix2.html"],[77,"Boxing Random","RHM Interactive","",0,"77-fix2.html"],[121,"Brawl Guys.io","Lagged","",0,"121-fix.html"],[755,"Brawl Simulator 3D","Fire Games, Supercell","",0,"755-fix2.html"],[753,"Breaklock","Print More India","",0,"753-fix.html"],[726,"Breath of the Wild NDS","unknown","emulator nds",0,"726-fix2.html"],[14,"Bridge Race","QubicGames","",0,"14-fix2.html"],[723,"Brotato","Blobfish, Individual/Stinkalistic","port",0,"723-fix.html"],[205,"Buckshot Roulette","Mike Klubnika","port",1,"205-fix2.html"],[376,"Build a Big Army","Yandex","",0,"376-fix.html"],[377,"Build a Plane","Yandex","",0,"377-fix.html"],[319,"Build a Queen","Supersonic Studios LTD","",0,"319-fix2.html"],[581,"BuildNow.gg","CrazyGames","",0,"581-fix2.html"],[78,"Burrito Bison: Launcha Libre","Juicy Beast","flash",0,"78-fix2.html"],[521,"Bust a Loop","PeachTreeOath","",0,"521-fix2.html"],[646,"Buster Jam","TALL GLASS","port",0,"646-fix2.html"],[378,"Camouflage and Sniper","Yandex","",0,"378-fix.html"],[171,"Candy Crush","King.com","",0,"171-fix.html"],[150,"Cannon Balls 3D","Famobi","",0,"150-fix2.html"],[79,"Cannon Basketball","Oleh \"qzix13\" Kuzyk","flash",0,"79-fix.html"],[80,"Cannon Basketball 2","Oleh \"qzix13\" Kuzyk","flash",0,"80-fix.html"],[379,"Car Survival 3D","Yandex","",0,"379-fix.html"],[202,"Carrom Clash","GameSnacks","",0,"202-fix2.html"],[758,"CaseOh's Basics in Eating and Fast Food","Ronezkj15","port",0,"758-fix2.html"],[880,"Castle Crashers","The Behemoth","port",0,"880.html"],[536,"Cat Connection","MOSTLY MAD PRODUCTIONS","",0,"536-fix.html"],[537,"Cat Gunner: Super Zombie Shoot","Poki","",0,"537-fix.html"],[632,"Cave Story","Daisuke 'Pixel' Amaya","",0,"632-fix2.html"],[623,"Celeste","MaddyMakesGames, Mercury Workshop","port",1,"623-fix2.html"],[440,"Celeste PICO","Matt Thorson and Noel Berry","",0,"440-fix.html"],[730,"Cell Machine","Sam Hogan","",0,"730-fix2.html"],[563,"CG FC 25","Finz Games","",0,"563-fix2.html"],[873,"Chain-Chillas","frogtoad","port",0,"873.html"],[253,"Chat Bot AI (A.I GPT)","gn-math","tools",1,"253-update2.html"],[165,"Cheese Chompers 3D","NavaNoid","",0,"165-fix2.html"],[762,"Cheese Rolling","The Interviewed, wasm.com","port",0,"762-fix.html"],[151,"Chess Classic","Famobi","",0,"151-fix2.html"],[539,"Chiikawa Puzzle","emptygamer","",0,"539-fix.html"],[464,"Choppy Orc","eddynardo","",0,"464-fix.html"],[734,"Christmas Massacre","Puppet Combo","port",0,"734-fix.html"],[274,"CircloO","Florian van Strien","",0,"274-fix2.html"],[275,"CircloO 2","Florian van Strien","",0,"275-fix.html"],[380,"City Defense","Yandex","",0,"380-fix.html"],[449,"City Smash","Paradyme Games","",0,"449-fix2.html"],[545,"Clash Of Vikings","unknown","",0,"545-fix.html"],[259,"Class of '09","sbn3","port",0,"259-fix2.html"],[381,"Clothing Shop 3D","Yandex","",0,"381-fix2.html"],[716,"Clover Pit","Panik Arcade","port",1,"716-fix3.html"],[81,"Cluster Rush","Landfall","",0,"81-fix.html"],[848,"ClusterTruck","Landfall, NotRexed","port",0,"848.html"],[429,"Code Editor","gn-math","tools",0,"429-ff.html"],[31,"Color Match","Supersonic Studios LTD","",0,"31-fix2.html"],[15,"Color Water Sort 3D","Tapnation","",0,"15-fix2.html"],[773,"Command & Conquer","Westwood Studios","dos",0,"773-fix.html"],[82,"Cookie Clicker","Orteil","",0,"82-a.html"],[681,"Cooking Mama","Office Create","emulator",0,"681-fix2.html"],[682,"Cooking Mama 2","Office Create","emulator",0,"682-fix2.html"],[683,"Cooking Mama 3","Office Create","emulator",0,"683-fix2.html"],[382,"Cool Cars Run 3D","Yandex","",0,"382-fix.html"],[83,"Coreball","Ben Vinegar","",0,"83-fix2.html"],[564,"Count Masters: Stickman Games","FreePlay LLC","",0,"564-fix2.html"],[331,"Crazy Cars","No Pressure Studios","",0,"331-fix.html"],[164,"Crazy Cattle 3D","4nn4t4t","port",0,"164-fix3.html"],[255,"Crazy Chicken 3D","Teasle","",0,"255-fix2.html"],[256,"Crazy Kitty 3D","Teasle","",0,"256-fix.html"],[24,"Crossy Road","Hipster Whale","",0,"24-fix2.html"],[825,"Cruelty Squad","Consumer Softproducts, dizzy","port",0,"825.html"],[383,"Crush Cars 3D","Yandex","",0,"383-fix.html"],[84,"Cubefield","Max Abernethy","flash",0,"84-fix.html"],[465,"Cuphead","Studio MDHR Entertainment Inc","port",1,"465-fix2.html"],[85,"Cut the Rope","ZeptoLab","",0,"85-fix2.html"],[212,"Cut the Rope","ZeptoLab","",0,"212-fix2.html"],[214,"Cut the Rope: Holiday Gift","ZeptoLab","",0,"214-fix2.html"],[213,"Cut the Rope: Time Travel","ZeptoLab","",0,"213-fix2.html"],[357,"Dadish","Thomas K. Young","",0,"357-fix.html"],[355,"Dadish 2","Thomas K. Young","",0,"355-fix.html"],[356,"Dadish 3","Thomas K. Young","",0,"356-fix.html"],[358,"Dadish 3D","Thomas K. Young","",0,"358-fix.html"],[359,"Daily Dadish","Thomas K. Young","",0,"359-fix.html"],[565,"Dalgona Candy Honeycomb Cookie","CrazyGames","",0,"565-fix2.html"],[520,"Dan The Man","Halfbrick Studios","",0,"520-fix4.html"],[462,"DEAD PLATE","racheldrawsthis","port",0,"462-fix2.html"],[211,"Death Run 3D","kevin.wang","",0,"211-fix3.html"],[560,"Deltatraveler","VyletBunni","port",0,"560-fix2.html"],[384,"Destiny Run 3D","Yandex","",0,"384-fix.html"],[385,"Destroy The Car 3D","Yandex","",0,"385-fix2.html"],[386,"Diamond Seeker","Yandex","",0,"386-fix.html"],[759,"Dice a Million","countlessnights, 2 Left Thumbs, NotRexed","port",0,"759-fix.html"],[32,"Dig Deep","CrazyLabs LTD","",0,"32-fix2.html"],[727,"Dimension Incident","biznesbear","",0,"727-fix.html"],[193,"Do NOT Take This Cat Home","Pixelliminal","port",0,"193-fix2.html"],[511,"Doge Miner","rkn","",0,"511-fix.html"],[352,"DON'T YOU LECTURE ME","GD Colon","tools",0,"352-fix.html"],[470,"Doodle Jump","Marko Pusenjak","",0,"470-fix.html"],[203,"DOOM","Id Software","",0,"203-fix2.html"],[602,"Doom 2","id Software","emulator",0,"602-fix.html"],[626,"Doom 3","id Software, 98corbins","port",0,"626-fix2.html"],[210,"Dragon vs Bricks","Voodoo","",0,"210-fix2.html"],[86,"Draw Climber","VOODOO","",0,"86-fix3.html"],[387,"Draw Joust","Yandex","",0,"387-fix2.html"],[209,"Draw the Hill","Stelennnn","",0,"209-fix3.html"],[152,"Draw the Line","Supersonic Studios LTD","",0,"152-fix2.html"],[310,"Dreadhead Parkour","GameTornado","",0,"310-fix.html"],[276,"Drift Boss","marketjs","",0,"276-fix2.html"],[173,"Drift Hunters","Illia Kaminetskyi","",0,"173-fix2.html"],[43,"Driven Wild","KilledByAPixel","",0,"43-fix2.html"],[234,"Duck Life","Mad.com","flash",0,"234-fix2.html"],[235,"Duck Life 2","Mad.com","flash",0,"235-fix2.html"],[236,"Duck Life 3","Mad.com","flash",0,"236-fix2.html"],[237,"Duck Life 4","Mad.com","flash",0,"237-fix2.html"],[238,"Duck Life 5","Mad.com","flash",0,"238-fix.html"],[695,"Duck Life 8","Wix Games","port",0,"695-fix.html"],[738,"Dumb Ways to Die","PlaySide Studios Ltd, Metro Trains","",0,"738-fix3.html"],[898,"Earthbound","HAL Laboratory","emulator snes",0,"898.html"],[197,"Elastic Man","David Li","",0,"197-fix.html"],[87,"Emulator.JS","Ethan O'Brien","emulator",0,"87-fix2.html"],[860,"Endacopia","andyl4nd","",0,"860.html"],[286,"Endoparasitic","Deep Root Interactive","port",0,"286-fix.html"],[724,"Endoparasitic 2","Miziziziz, Deep Root Interactive, Individual/Stinkalistic","port",0,"724-fix.html"],[631,"Endroll","Segawa","",0,"631-fix2.html"],[264,"Escape Road","AzGames","",0,"264-fix.html"],[265,"Escape Road 2","AzGames","",0,"265-fix4.html"],[792,"Escape Road 3","AzGames","",0,"792-fix2.html"],[744,"Escape Road City 2","AZ Games","",0,"744-fix2.html"],[277,"Evil Glitch","agar3s","",0,"277-fix2.html"],[388,"Evolving Bombs 3D","Yandex","",0,"388-fix2.html"],[360,"EvoWars.io","Night Steed S.C.","",0,"360-fix.html"],[892,"F-Zero X","Nintendo","emulator n64",0,"892.html"],[585,"Fallout","Bethesda Softworks","port",0,"585-fix.html"],[735,"Famidash","Zephyrside","emulator nes",0,"735-fix2.html"],[333,"Fancy Pants Adventure","Brad Borne","flash",0,"333-fix2.html"],[334,"Fancy Pants Adventure 2","Brad Borne","flash",0,"334-fix.html"],[335,"Fancy Pants Adventure 3","Brad Borne","flash",0,"335-fix.html"],[336,"Fancy Pants Adventure 4 Part 1","Brad Borne","flash",0,"336-fix2.html"],[337,"Fancy Pants Adventure 4 Part 2","Brad Borne","flash",0,"337-fix.html"],[127,"Fashion Battle","Apps Mobile Games","",0,"127-fix2.html"],[706,"Fear & Hunger","Miro Haverinen, Happy Paintings","port",0,"706-fix2.html"],[794,"Fear & Hunger 2: Termina","Miro Haverinen, Happy Paintings","port",0,"794-fix2.html"],[728,"Fear Assessment","Alexander Wiseman","",0,"728-fix.html"],[460,"Fears to Fathom: Home Alone","Rayll","port",0,"460-fix2.html"],[881,"Feed and Grow Fish","Old B1ood","port",0,"881.html"],[686,"FIFA 10","EA Sports","emulator",0,"686-fix2.html"],[685,"FIFA 11","EA Sports","emulator",0,"685-fix2.html"],[797,"Fih","starrymari","port",0,"797-fix.html"],[512,"Final Earth 2","flori9","",0,"512-fix.html"],[654,"Final Fantasy VII","Square Enix","",0,"654-fix3.html"],[323,"Find the Alien","MOONEE PUBLISHING LTD","",0,"323-fix2.html"],[389,"Fire and Frost Master","Yandex","",0,"389-fix2.html"],[88,"Fireboy and Watergirl 2","Oslo Albet","flash",0,"88-fix.html"],[89,"Fireboy and Watergirl 3","Oslo Albet","flash",0,"89-fix.html"],[761,"FISH","dmcaguy","port",0,"761-fix.html"],[390,"Fitness Empire","Yandex","",0,"390-fix2.html"],[764,"Five Night's at Shrek's Hotel","rend-pii","",0,"764-fix.html"],[503,"Five Nights at Candy's","Emil \"Ace\" Macko","port",0,"503-fix.html"],[504,"Five Nights at Candy's 2","Emil \"Ace\" Macko","port",0,"504-fix.html"],[710,"Five Nights at Epstein's","EvanProductions","port",0,"710-fix2.html"],[38,"Five Nights at Freddy's","Scott Cawthon","port",0,"38-fix2.html"],[39,"Five Nights at Freddy's 2","Scott Cawthon","port",0,"39-fix2.html"],[40,"Five Nights at Freddy's 3","Scott Cawthon","port",0,"40-fix2.html"],[41,"Five Nights at Freddy's 4","Scott Cawthon","port",0,"41-fix2.html"],[428,"Five Nights at Freddy's 4: Halloween","Scott Cawthon","port",0,"428-fix2.html"],[869,"Five Nights at Freddy's: Into The Pit","Scott Cawthon, Mega Cat Studios, iam8bit","port",1,"869.html"],[191,"Five Nights at Freddy's: Pizza Simulator","Scott Cawthon","port",1,"191-fix2.html"],[185,"Five Nights at Freddy's: Sister Location","Scott Cawthon","port",1,"185-fix2.html"],[192,"Five Nights at Freddy's: Ultimate Custom Night","Scott Cawthon","port",0,"192-fix2.html"],[190,"Five Nights at Freddy's: World","Scott Cawthon","port",0,"190-fix2.html"],[704,"Five Nights at Freddy's: World Refreshed","Pyturret, Willowy (squall.cc)","port",0,"704-fix2.html"],[813,"Five Nights at Frickbear's 3","SpookyRick, Reeyuki","port",0,"813-f3.html"],[750,"Five Nights at Last Breath","Free_Breath","port",0,"750-fix2.html"],[204,"Five Nights at Winston's","lax1dude","",0,"204-fix2.html"],[129,"Flappy Bird","Dong Nguyen","",0,"129-fix.html"],[153,"Flappy Dunk","Voodoo","",0,"153-fix2.html"],[391,"Flick Goal","Yandex","",0,"391-fix.html"],[392,"Flip Master","Yandex","",0,"392-fix.html"],[763,"Flying Gorilla 3D","Pinbit LLC","port",0,"763-fix.html"],[618,"FNF vs Bob v2.0 (Bob’s Onslaught)","bob v2.0 team","fnf",0,"618-fix.html"],[700,"FNF vs Pibby Corrupted","Pibby Corrupted team","fnf",0,"700-fix.html"],[600,"FNF Vs. Hypno's Lullaby v2","Hypno's Lullaby Team","fnf",0,"600-fix.html"],[601,"FNF Vs. Sonic.EXE 3.0/4.0","FNF Vs. Sonic.EXE Team","fnf",0,"601-fix.html"],[548,"Football Bros","Blue Wizard","",0,"548-fix.html"],[154,"Fork n Sausage","SayGames","",0,"154-fix2.html"],[120,"Fortzone Battle Royale","Mirra Games","",0,"120-fix2.html"],[8,"Friday Night Funkin","ninja-muffin24","",0,"8-fix2.html"],[610,"Friday Night Funkin vs Carol V2","Carol V2 team","fnf",0,"610-fix.html"],[608,"Friday Night Funkin VS Impostor v4","Imposter v4 team","fnf",0,"608-fix.html"],[644,"Friday Night Funkin vs Nonsense","NonsenseNH","fnf",0,"644-fix.html"],[559,"Friday Night Funkin vs Shaggy","srPerez etc","",0,"559-fix.html"],[836,"Friday Night Funkin vs Shucks v2","CurtisDev","fnf",0,"836.html"],[609,"Friday Night Funkin vs Sunday Remastered HD","Sunday Remastered team","fnf",0,"609-fix2.html"],[714,"Friday Night Funkin vs Tabi","SangMareZG","fnf",0,"714-fix.html"],[657,"Friday Night Funkin vs Undertale","vs undertale team","",0,"657-fix.html"],[715,"Friday Night Funkin vs Zardy","SwankyBox","fnf",0,"715-fix.html"],[558,"Friday Night Funkin Vs. Cyber Sensation","Taeyai","",0,"558-fix.html"],[615,"Friday Night Funkin Vs. Dave and Bambi v3","Dave and Bambi team","fnf",0,"615.html-a"],[555,"Friday Night Funkin VS. KAPI","paperkitty etc","",0,"555-fix.html"],[556,"Friday Night Funkin VS. Sky","Alexander0110 etc","",0,"556-fix.html"],[636,"Friday Night Funkin' D-Sides","d-sides team","fnf",0,"636-fix.html"],[613,"Friday Night Funkin' Drop and Roll, but Playable","Drop and roll team","fnf",0,"613-fix.html"],[642,"Friday Night Funkin' Sunday Night Suicide: Rookies Edition","Rookies team","fnf",0,"642-fix.html"],[583,"Friday Night Funkin' vs Hypno Lullaby","Hypno Lullaby Team","",0,"583-fix.html"],[639,"Friday Night Funkin' VS Impostor B-Sides","Imposter b-sides team","fnf",0,"639-fix.html"],[498,"Friday Night Funkin': 17 Bucks: Floor 1","Peacocok6k","",0,"498-fix.html"],[690,"Friday Night Funkin': AKAGE","owoskitty etc","fnf",0,"690-fix.html"],[475,"Friday Night Funkin': B-Sides","Rozebud","",0,"475-fix.html"],[634,"Friday Night Funkin': Chaos Nightmare - Sonic Vs. Fleetway","Fleetway team","fnf",0,"634-fix.html"],[484,"Friday Night Funkin': Creepypasta JP","CPJP Team","",0,"484-fix.html"],[525,"Friday Night Funkin': Darkness Takeover","MiniSymba","",0,"525-fix.html"],[499,"Friday Night Funkin': FIRE IN THE HOLE: Lobotomy Dash Funkin'","CoolDudeCrafter","",0,"499-fix.html"],[621,"Friday Night Funkin': Gumballs","Gumballs team","fnf",0,"621-fix.html"],[691,"Friday Night Funkin': Heartbreak Havoc [Vs. Sky: REDUX]","REDUX Team","fnf",0,"691-fix.html"],[483,"Friday Night Funkin': Hit Single Real","Sturm/Churgney Gurgney etc","",0,"483-fix.html"],[489,"Friday Night Funkin': Indie Cross","MORØ etc","",0,"489-fix.html"],[496,"Friday Night Funkin': Jeffy's Endless Aethos","jeffyfansml99 etc","",0,"496-fix.html"],[582,"Friday Night Funkin': Mario's Madness","Dewott2501 etc","",0,"582-fix.html"],[488,"Friday Night Funkin': Mistful Crimson Morning Reboot","Stonesteve etc","",0,"488-fix.html"],[478,"Friday Night Funkin': Neo","JellyFishedm etc","",0,"478-fix.html"],[541,"Friday Night Funkin': Pibby: Apocalypse","BAUDASlel etc.","",0,"541-fix.html"],[619,"Friday Night Funkin': Rev-Mixed","Rev-Mixed team","fnf",0,"619-fix.html"],[480,"Friday Night Funkin': Sarvente's Mid-Fight Masses","Dokki.doodlez etc","",0,"480-fix.html"],[486,"Friday Night Funkin': Sonic Legacy","JoeDoughBoi etc","",0,"486-fix.html"],[500,"Friday Night Funkin': TWIDDLEFINGER","MAXPROLOVER998","",0,"500-fix.html"],[474,"Friday Night Funkin': V.S. Whitty","Nate Anim8","",0,"474-fix.html"],[497,"Friday Night Funkin': vs. BOPCITY","Daniel Hummus","",0,"497-fix.html"],[485,"Friday Night Funkin': vs. Garcello","atsuover etc","",0,"485-fix.html"],[477,"Friday Night Funkin': Vs. Hatsune Miku","evidal etc","",0,"477-fix.html"],[862,"Friday Night Funkin': VS. Henry Stickmin V4","SpiderThiago","fnf",0,"862.html"],[476,"Friday Night Funkin': Vs. Hex","YingYang48 etc","",0,"476-fix.html"],[633,"Friday Night Funkin': VS. Impostor: Alternated","Alternated team","fnf",0,"633-fix.html"],[861,"Friday Night Funkin': VS. Mario Ultra Rebooted","Crappy Productions","fnf",0,"861.html"],[487,"Friday Night Funkin': vs. QT","Hazardous24 etc","",0,"487-fix.html"],[864,"Friday Night Funkin': VS. Seek's Cool Deltarune","seeksstuff","fnf",0,"864-fix.html"],[863,"Friday Night Funkin': VS. Super Mario Bros. Funk Mix DX","Traveler_Snak","fnf",0,"863.html"],[481,"Friday Night Funkin': vs. Tricky","Banbuds etc","",0,"481-fix.html"],[509,"Friday Night Funkin’ Soft","ShiniTrexx etc","",0,"509-fix.html"],[616,"Friday Night Funkin’ Wednesday's Infidelity","Wednesday's Infidelity team","fnf",0,"616-fix.html"],[261,"Fruit Ninja","Halfbrick Studios","",0,"261-fix.html"],[746,"Fundamental Paper Novel","yakubell","port",0,"746-fix.html"],[722,"Fused 240","Mike Klubnika, shxyder","port",0,"722-fix2.html"],[784,"Gabriel's Awesome Schoolhouse (GASH)","Gabriel115GJ","port",0,"784-fix.html"],[871,"Gamble With Friends","TEAM GWYF, TENSTACK","port",0,"871.html"],[729,"game inside a game inside a game inside a game inside a game inside a game","Sam Hogan","",0,"729-fix.html"],[867,"Gang Beasts","Boneloaf, Rocket Science","port",0,"867.html"],[878,"Garten of Banban 1","Euphoric Brothers","port",0,"878-f.html"],[519,"Generic Fighter Maybe","Astrobard Games, Khao Mortadios","",0,"519-fix2.html"],[868,"Geometry Dash","RobTop Games","port",1,"868-F3.html"],[27,"Geometry Dash Lite (REMAKE)","RobTop Games","",0,"27-fix2.html"],[625,"Get Yoked","gregs games","",0,"625-fix.html"],[338,"Getaway Shootout","New Eich Games","",0,"338-fix2.html"],[557,"Getting Over It with Bennett Foddy","Bennett Foddy","port",0,"557-fix2.html"],[393,"Giant Wanted","Yandex","",0,"393-fix.html"],[4,"Gladihoppers","Dreamon Studios","",0,"4-fix3.html"],[37,"Gobble","Fancade","",0,"37-fix3.html"],[655,"Goblin Goopmaxxing","BugfightStudio","",0,"655-fix.html"],[434,"God's Flesh","Glompyy","",0,"434-fix.html"],[641,"Godzilla Daikaiju Battle Royale","AWM Studio Productions LLC","flash",0,"641-fix.html"],[662,"Going Balls","Supersonic Studios LTD","",0,"662-fix2.html"],[257,"Google Baseball","Google","",0,"257-fix2.html"],[361,"Google Feud","Justin Hook","",0,"361-fix.html"],[668,"Gorilla Tag","Another Axiom Inc, Boolonx","port",0,"668-fix3.html"],[851,"Grand Theft Auto 3","Rockstar Games, shxyder","port",0,"851.html"],[90,"Granny","DVloper","port",0,"90-fix3.html"],[125,"Granny 2","DVloper","",0,"125-fix2.html"],[852,"Granny 3","DVLoper, crax","port",0,"852.html"],[495,"groon groon, babey!","tanner bananer","",0,"495-fix.html"],[603,"Growden.io","growden.io","",0,"603-fix2.html"],[155,"Guess Their Answer","TapNation","",0,"155-fix2.html"],[394,"Gun Clone","Yandex","",0,"394-fix.html"],[395,"Gun Runner","Yandex","",0,"395-fix2.html"],[91,"Gunspin","minijuegos.com","flash",0,"91-fix2.html"],[262,"Half Life","Valve","port",1,"262-fix.html"],[693,"Half Life: Opposing Force","Valve","port",0,"693-fix.html"],[844,"Hammer 2: Reloaded","RewindApp","",0,"844-f.html"],[351,"Happy Sheepies","Berker Games","",0,"351-fix.html"],[624,"Happy Wheels","Jim Bonacci","",0,"624-fix.html"],[156,"Harvest.io","CASUAL AZUR GAMES","",0,"156-fix2.html"],[790,"Helltaker","Vanripper, wasm.rip","port",0,"790-fix.html"],[16,"Hide N Seek","Supersonic Studios LTD","",0,"16-fix2.html"],[422,"High Heels","Yandex","",0,"422-fix2.html"],[567,"Highway Racer","CrazyGames","",0,"567-fix2.html"],[92,"Highway Racer 2","Bone Cracker Games","",0,"92-fix.html"],[568,"Highway Racer 2 REMASTERED","CrazyGames","",0,"568-fix2.html"],[157,"Hill Climb Racing Lite","Fingersoft","",0,"157-fix2.html"],[673,"Hobo 1","SeethingSwarm","flash",0,"673-fix.html"],[674,"Hobo 2","SeethingSwarm","flash",0,"674-fix.html"],[675,"Hobo 3","SeethingSwarm","flash",0,"675-fix.html"],[676,"Hobo 4","SeethingSwarm","flash",0,"676-fix.html"],[677,"Hobo 5","SeethingSwarm","flash",0,"677-fix.html"],[678,"Hobo 6","SeethingSwarm","flash",0,"678-fix.html"],[679,"Hobo 7","SeethingSwarm","flash",0,"679-fix.html"],[468,"Hollow Knight","Team Cherry","port",1,"468-fix2.html"],[771,"Hollow Knight: Silksong","Team Cherry, Edurocks","port",1,"771-fix2.html"],[217,"Hotline Miami","Dennaton Games","port",0,"217-fix2.html"],[339,"House of Hazards","New Eich Games","",0,"339-fix2.html"],[569,"Hula Hoop Race","CrazyGames","",0,"569-fix2.html"],[482,"Human Expenditure Program","SHROOMYCHRIST-STUDIOS","port",0,"482-fix2.html"],[798,"Hungry Lamu","kulurc / kulu","",0,"798-fix2.html"],[799,"Hungry Lamu 2","kulurc / kulu","",0,"799-fix3.html"],[551,"Hypper Sandbox","VobbyGames, weirdnessworld","",0,"551-fix.html"],[779,"I Have No Mouth, and I Must Scream","Cyberdreams","dos",0,"779-fix.html"],[834,"I Wanna Be The Guy","Michael \"Kayin\" O'Reilly","port",0,"834.html"],[491,"I woke up next to you again.","angela he","",0,"491-fix.html"],[5,"Ice Dodo","Onionfist Studio","",0,"5-fix2.html"],[362,"Idle Breakout","Kodiqi","",0,"362-fix.html"],[294,"Idle Dice","Lutz Schönfelder","",0,"294-fix.html"],[363,"Idle Lumber Inc","NoPowerUp","",0,"363-fix.html"],[364,"Idle Mining Empire","marketjs","",0,"364-fix.html"],[667,"In Stars and Time","insertdisc5","port",0,"667-fix2.html"],[442,"Infinimoes","Werxzy","",0,"442-fix.html"],[857,"Inscryption","Daniel Mullins, Reeyuki","port",0,"857.html"],[837,"Into Space 2","Armor Games","flash",0,"837-fix2.html"],[705,"Iron Lung","David Szymanski, 98corbins","port",1,"705-fix2.html"],[702,"JavascriptPS1","Alex Ashnov","",0,"702-fix.html"],[751,"Jeffrey Epstein Basics In Education And Kidnapping","Zakaria_ALZ","port",0,"751-fix.html"],[543,"Jelly Drift","DaniDev","port",0,"543-fix2.html"],[315,"Jelly Mario","Schteppe","",0,"315-fix.html"],[570,"Jelly Restaurant","CrazyGames","",0,"570-fix2.html"],[7,"Jetpack Joyride","Halfbrick Studios","",0,"7-fix3.html"],[93,"Johnny Trigger","SayGames","",0,"93-fix2.html"],[859,"JoJo's Bizarre Adventure: Heritage for the Future","Capcom","emulator psx",0,"859-f.html"],[94,"Journey Downhill","Megagon Industries","",0,"94-fix2.html"],[712,"Jumbo Mario","wik","port",0,"712-fix2.html"],[826,"Just Shapes & Beats","Berzerk Studio","port",1,"826-f.html"],[365,"JustFall.lol","JustPlay.LOL","",0,"365-fix.html"],[396,"Kaji Run","Yandex","",0,"396-fix2.html"],[542,"Karlson","DaniDev","port",1,"542-fix2.html"],[445,"Kindergarten","Con Man Games, SmashGames and Sean Young","port",1,"445-fix2.html"],[446,"Kindergarten 2","Con Man Games, SmashGames and Sean Young","port",0,"446-fix2.html"],[501,"Kindergarten 3","Con Man Games, SmashGames and Sean Young","port",0,"501-fix.html"],[684,"Kirby Squeak Squad","Nintendo","emulator",0,"684-fix3.html"],[680,"Kirby Super Star Ultra","Nintendo","emulator",0,"680-fix3.html"],[692,"Kirby ~ Soft & Wet","Strimp's Kitchen","port",0,"692-fix.html"],[325,"Kitchen Bazar","Gameloft","",0,"325-fix2.html"],[441,"Kitty Toy","Rakqoi","",0,"441-fix.html"],[843,"La Madriguera (Lazy Bear Game)","camiloh488","port",0,"843.html"],[463,"Lacey's Flash Games","ghosttundra, Euroclipse, Brand New Groove","port",0,"463-fix2.html"],[571,"Layers Roll","CrazyGames","",0,"571-fix2.html"],[572,"Lazy Jumper","CrazyGames","",0,"572-fix2.html"],[340,"Learn to Fly","Light Bringer Games","flash",0,"340-fix.html"],[341,"Learn to Fly 2","Light Bringer Games","flash",0,"341-fix2.html"],[342,"Learn to Fly 3","Light Bringer Games","flash",0,"342-fix.html"],[343,"Learn to Fly Idle","Light Bringer Games","flash",0,"343-fix.html"],[793,"Lethal Ape","StellaDev","port",0,"793-fix.html"],[865,"Lethal Company","Zeekerss","port",0,"865.html"],[95,"Line Rider","Boštjan Čadež","flash",0,"95-fix.html"],[302,"Little Runmo","juhosprite, gooseworx","",0,"302-fix.html"],[850,"Lobotomy Corporation","Project Moon, reeyuki","port",1,"850.html"],[649,"Look Outside","Francis Coulombe","port",0,"649-fix.html"],[538,"Love Letters","Nozomu Games","",0,"538-fix.html"],[278,"Madalin Stunt Cars 2","Madalin Games","",0,"278-fix.html"],[279,"Madalin Stunt Cars 3","Madalin Games","",0,"279-fix.html"],[471,"Madness Combat: Project Nexus (classic)","Krinkels, The-Swain, cheshyre, Luis, Rebel666","flash",0,"471-fix.html"],[17,"Magic Tiles 3","AmaNotes","",0,"17-fix2.html"],[397,"Make a SuperBoat","Yandex","",0,"397-fix.html"],[398,"Makeover Run","Yandex","",0,"398-fix.html"],[573,"Man Runner 2048","CrazyGames","",0,"573-fix2.html"],[886,"Mario B3313","B3313 Team","emulator n64",0,"886.html"],[894,"Mario Kart DS CTGP Nitro","Nintendo/CTGP Nitro Team","emulator nds",0,"894.html"],[902,"Marvel vs Capcom Clash of Super Heroes","Capcom","emulator Arcade",0,"902.html"],[665,"Match Triple 3D","LIHUHU PTE. LTD.","",0,"665-fix2.html"],[324,"Maze Speedrun","Raval Matic","",0,"324-fix2.html"],[689,"Meatboy","Jonathan McEntee","flash",0,"689-fix.html"],[399,"Mega Car Jumps","Yandex","",0,"399-fix.html"],[172,"Melon Playground","playducky.com","",0,"172-fix2.html"],[366,"Merge Harvest","idfk","",0,"366-fix.html"],[599,"Metal Gear Solid","Konami Computer Entertainment Japan","emulator",0,"599-fix3.html"],[658,"Midnight Shift","Phantom GD","port",0,"658-fix.html"],[650,"Milk Inside a Bag of Milk Inside a Bag of Milk","Nikita Kryukov","port",0,"650-fix2.html"],[651,"Milk Outside A Bag Of Milk Outside A Bag Of Milk","Nikita Kryukov","port",0,"651-fix.html"],[648,"Mindwave","HoloHammer","port",0,"648-fix2.html"],[182,"Minecraft 1.12.2","lax1dude","",1,"182-f.html"],[183,"Minecraft 1.21.4","zardoy","",0,"183.html"],[297,"Minecraft 1.5.2","lax1dude","",0,"297-f.html"],[181,"Minecraft 1.8.8","lax1dude","",0,"181-fix.html"],[298,"Minecraft Alpha 1.2.6","lax1dude","",0,"298-fix.html"],[299,"Minecraft Beta 1.3","lax1dude","",0,"299-fix.html"],[300,"Minecraft Beta 1.7.3","lax1dude","",0,"300-fix.html"],[301,"Minecraft Indev","lax1dude","",0,"301-fix.html"],[754,"Minecraft Pocket Edition","Mojang","port",0,"754-fix2.html"],[882,"Minecraft: Story Mode","Telltale Games","port",0,"882.html"],[313,"Minesweeper Mania","gamesnacks","",0,"313-fix.html"],[604,"Minesweeper Plus","Jorel Simpson","port",0,"604-fix2.html"],[814,"MiSide","AIHASTO","port",0,"814.html"],[22,"Mob Control HTML5","Voodoo","",0,"22-fix2.html"],[400,"Money Rush","Yandex","",0,"400-fix3.html"],[401,"Monster Box 3D","Yandex","",0,"401-fix.html"],[36,"Monster Tracks","Fancade","",0,"36-fix3.html"],[96,"Moto X3M","MadPuffers","",0,"96-fix.html"],[97,"Moto X3M 2","MadPuffers","",0,"97-fix2.html"],[98,"Moto X3M 3","MadPuffers","",0,"98-fix2.html"],[124,"Moto X3M Pool Party","MadPuffers","",0,"124-fix.html"],[99,"Moto X3M Spooky","MadPuffers","",0,"99-fix.html"],[100,"Moto X3M Winter","MadPuffers","",0,"100-fix2.html"],[774,"Mountain Bike Racer","stefano1234","",0,"774-fix2.html"],[640,"Mutilate a Doll 2","SilverGames","flash",0,"640-fix.html"],[840,"My Talking Baby Hippo","Outfit7","port",0,"840-fix2.html"],[540,"myTeardrop","VENDORMINT","",0,"540-fix.html"],[180,"n-gon","landgreen","",0,"180-fix2.html"],[308,"Nazi Zombies: Portable","nzp team","",0,"308-fix.html"],[900,"NBA Jam Tournament Edition","Midway","emulator Arcade",0,"900.html"],[810,"Need For Speed: Carbon","EA Sports","emulator nds",0,"810-fix2.html"],[811,"Need For Speed: Most Wanted","EA Sports","emulator gba",0,"811-f.html"],[812,"Need For Speed: Underground 2","EA Sports","emulator gba",0,"812-f.html"],[708,"Needy Streamer Overload","WSS playground, EDURocks","port",0,"708-fix2.html"],[587,"Newgrounds Rumble","NegativeONE, Luis, MindChamber","flash",0,"587-fix2.html"],[447,"Nijika's Ahoge","TamaniDamani","",0,"447-fix2.html"],[101,"Ninja vs EvilCorp","Rémi Vansteelandt","",0,"101-fix.html"],[517,"Nubby's Number Factory","MogDogBlog Productions","port",0,"517-fix2.html"],[629,"Off","Mortis Ghost, Fangamer","",0,"629-fix.html"],[402,"Office Fight","Yandex","",0,"402-fix2.html"],[116,"Offroad Mountain Bike","RHM Interactive OÜ","",0,"116-fix.html"],[328,"Om Nom Run","ZeptoLab","",0,"328-fix2.html"],[427,"OMORI","Omocat","port",1,"427-fix2.html"],[846,"One Shot: World Machine edition","Future Cat LLC, shxyder","port",0,"846.html"],[622,"Oneshot (LEGACY)","Future Cat LLC, ARandomPerson","port",1,"622-fix.html"],[659,"Orange Roulette","Matzerath","flash",0,"659-fix.html"],[516,"Oshi Oshi Punch!","Empty House Games, Shuu","",0,"516-fix2.html"],[130,"osu!","ppy","",0,"130-fix2.html"],[777,"Outhold","tellusgames","",0,"777-fix2.html"],[760,"Overburden","notsospecialgames, shxyder","port",0,"760-fix2.html"],[1,"OvO","Dedra Games","",0,"1-fix2.html"],[2,"OvO 2","Dedra Games","",0,"2-fix3.html"],[3,"OvO 3 Dimensions","Dedra Games","",0,"3-fix3.html"],[592,"Pac Man World","Full Fat Games","emulator",0,"592-fix3.html"],[593,"Pac Man World 2","Full Fat Games","emulator",0,"593-fix2.html"],[158,"Pac-Man Superfast","RedFox Games","",0,"158-fix2.html"],[515,"PacMan (Horror)","BerickCook","",0,"515-fix2.html"],[218,"Papa's Bakeria","Flipline Studios","flash",0,"218-fix.html"],[219,"Papa's Burgeria","Flipline Studios","flash",0,"219-fix2.html"],[220,"Papa's Cheeseria","Flipline Studios","flash",0,"220-fix2.html"],[221,"Papa's Cupcakeria","Flipline Studios","flash",0,"221-fix2.html"],[222,"Papa's Donuteria","Flipline Studios","flash",0,"222-fix.html"],[223,"Papa's Freezeria","Flipline Studios","flash",0,"223-fix.html"],[224,"Papa's Hot Doggeria","Flipline Studios","flash",0,"224-fix2.html"],[225,"Papa's Pancakeria","Flipline Studios","flash",0,"225-fix2.html"],[226,"Papa's Pastaria","Flipline Studios","flash",0,"226-fix2.html"],[227,"Papa's Pizeria","Flipline Studios","flash",0,"227-fix.html"],[228,"Papa's Scooperia","Flipline Studios","flash",0,"228-fix2.html"],[229,"Papa's Sushiria","Flipline Studios","flash",0,"229-fix2.html"],[230,"Papa's Taco Mia","Flipline Studios","flash",0,"230-fix2.html"],[231,"Papa's Wingeria","Flipline Studios","flash",0,"231-fix2.html"],[102,"Paper.io 2","VOODOO","",0,"102-fix.html"],[187,"Papers, Please","Lucas Pope","flash",0,"187-fix.html"],[280,"Papery Planes","Akos Makovics","",0,"280-fix.html"],[524,"Parappa The Rapper","NanaOn-Sha","emulator",0,"524-fix2.html"],[367,"Parking Fury 3D","Brain Software","",0,"367-fix2.html"],[159,"Parking Rush","Nine&Nine","",0,"159-fix2.html"],[847,"PEAK","Aggro Crab, dasher","port",0,"847.html"],[717,"Peaks of Yore","Anders Grube Jensen","port",0,"717-fix3.html"],[688,"Peggle","PopCap Games","flash",0,"688-fix.html"],[194,"People Playground","Studio Minus, 98corbins","port",1,"194-fix2.html"],[877,"Pet The Cat","MEWSTURBO","port",0,"877.html"],[820,"Phoenix Wright - Ace Attorney","Capcom","emulator nds",0,"820-fix2.html"],[822,"Phoenix Wright - Ace Attorney - Justice for All","Capcom","emulator nds",0,"822-fix.html"],[824,"Phoenix Wright - Ace Attorney - Trials and Tribulations","Capcom","emulator nds",0,"824-fix.html"],[687,"Pico's School (1999)","Tom Fulp","flash",0,"687-fix.html"],[856,"PikuNiku","Arnaud De Bock, Remi Forcadell, and bog","port",0,"856.html"],[281,"Pixel Gun Survival","Mentolatux","",0,"281-fix.html"],[267,"Pizza Tower","Tour De Pizza, BurnedPopcorn","port",1,"267-fix2.html"],[628,"Pizza Tower: Scoutdigo","only1indigo, burnedpopcorn","port",0,"628-fix2.html"],[805,"Plague Inc","Ndemic Creations, Reeyuki","port",0,"805-fix.html"],[232,"Plants vs Zombies","PopCap Games","flash",0,"232-fix2.html"],[597,"Plants vs. Zombies 2 Gardenless","Gzh0821","",0,"597-fix2.html"],[842,"Plants vs. Zombies GOTY Edition","PopCap Games","port",0,"842.html"],[660,"Please Dont Touch Anything","Four Quarters","",0,"660-fix.html"],[544,"Plinko","Anson Heung","",0,"544-fix.html"],[884,"Pokemon Black","Nintendo","emulator nds",0,"884.html"],[889,"Pokemon Black 2","Nintendo","emulator nds",0,"889.html"],[887,"Pokemon Crystal","Nintendo","emulator gb",0,"887.html"],[895,"Pokemon Crystal Clear","ShockSlayer","emulator gb",0,"895.html"],[506,"Pokemon Emerald","Nintendo","emulator",0,"506-fix2.html"],[694,"Pokemon Firered","Nintendo","emulator gba",0,"694-fix2.html"],[696,"Pokemon HeartGold","Nintendo","emulator nds",0,"696-fix4.html"],[891,"Pokemon Platinum","Nintendo","emulator nds",0,"891.html"],[896,"Pokemon Prism","Rainbow Devs","emulator gb",0,"896.html"],[903,"Pokemon Radical Red","Soupercell, koala4","emulator gba",0,"903.html"],[505,"Pokemon Red","Nintendo","emulator",0,"505-fix2.html"],[897,"Pokemon Unbound","Skeli","emulator gb",0,"897.html"],[885,"Pokemon White","Nintendo","emulator nds",0,"885.html"],[890,"Pokemon White 2","Nintendo","emulator nds",0,"890.html"],[326,"Pokey Ball","Voodoo","",0,"326-fix2.html"],[123,"Poly Track","Kodub","",0,"123-fix2.html"],[514,"PortaBoy+","Enchae, Lumpy","",0,"514-fix2.html"],[617,"Postal","Stinkalistic, Running With Scissors","",0,"617-fix2.html"],[574,"Pottery Master","CrazyGames","",0,"574-fix2.html"],[23,"Pou","Zakeh","",0,"23-fix2.html"],[743,"Power Hover","ODDROK","port",0,"743-fix.html"],[282,"Protektor","rujogames","",0,"282-fix2.html"],[263,"Quake III Arena","Id Software","port",0,"263-fix3.html"],[195,"R.E.P.O","semiwork, 98corbins","port",1,"195-fix2.html"],[160,"Race Master 3D","Beresnev Games","",0,"160-fix2.html"],[457,"Raft","Redbeet Interactive, Axolot Games, Ashen Arrow","port",0,"457-fix2.html"],[344,"Raft Wars","GaZZer Game","flash",0,"344-fix2.html"],[345,"Raft Wars 2","GaZZer Game","flash",0,"345-fix.html"],[186,"Ragdoll Archers","Ericetto","",0,"186-fix.html"],[44,"Ragdoll Hit","Kids Games LLC","",0,"44-fix2.html"],[307,"Rainbow Obby","emolingo games","",0,"307-fix.html"],[670,"Raldi's Crackhouse","RCHTeam, Grayson","port",0,"670-fix.html"],[854,"Ravenfield","SteelRaven7, gurtmuncher","port",0,"854.html"],[260,"RE:RUN","DaniDev","port",0,"260-fix.html"],[701,"Real Flight Simulator","freezenova","",0,"701-fix.html"],[546,"Recoil","Martin Magini","",0,"546-fix.html"],[239,"Red Ball","Yohoho Games","flash",0,"239-fix2.html"],[240,"Red Ball 2","Yohoho Games","flash",0,"240-fix2.html"],[241,"Red Ball 3","Yohoho Games","flash",0,"241-fix.html"],[242,"Red Ball 4","Yohoho Games","flash",0,"242-fix2.html"],[243,"Red Ball 4 Vol. 2","Yohoho Games","flash",0,"243-fix.html"],[244,"Red Ball 4 Vol. 3","Yohoho Games","flash",0,"244-fix.html"],[741,"Resident Evil","Capcom","emulator psx",0,"741-fix3.html"],[742,"Resident Evil 2","Capcom","emulator psx",0,"742-fix2.html"],[33,"Retro Bowl","New Star Games","",0,"33-fix2.html"],[34,"Retro Bowl College","New Star Games","",0,"34-fix2.html"],[809,"Rhythm Heaven","Kazuyoshi Osawa, Nintendo","emulator nds",0,"809-f.html"],[421,"Rich Run 3D","Yandex","",0,"421-fix2.html"],[287,"Riddle School","JonBro","flash",0,"287-fix2.html"],[288,"Riddle School 2","JonBro","flash",0,"288-fix2.html"],[289,"Riddle School 3","JonBro","flash",0,"289-fix2.html"],[290,"Riddle School 4","JonBro","flash",0,"290-fix2.html"],[291,"Riddle School 5","JonBro","flash",0,"291-fix2.html"],[292,"Riddle Transfer","JonBro","flash",0,"292-fix2.html"],[293,"Riddle Transfer 2","JonBro","flash",0,"293-fix2.html"],[493,"RigBMX","Cartoon Network","",0,"493-fix.html"],[494,"RigBMX 2","Cartoon Network","",0,"494-fix.html"],[643,"Rio Rex","Gametornado","",0,"643-fix.html"],[42,"Road of Fury","IriySoft","",0,"42-fix2.html"],[875,"ROAM0120.EXE","NSO9019","port",0,"875-f3.html"],[403,"Robot Invasion","Yandex","",0,"403-fix.html"],[800,"Rocket Goal.io","Rocket Goal team","",0,"800-fix2.html"],[656,"Rogue Sergeant The Final Operation","Studiohammergames","",0,"656-fix.html"],[553,"Rolling Sky","Dream Playz","",0,"553-fix2.html"],[208,"Rolly Vortex","Voodoo","",0,"208-fix2.html"],[283,"Rooftop Snipers","New Eich Games","",0,"283-fix2.html"],[490,"Rooftop Snipers 2","Neweichgames","",0,"490-fix.html"],[321,"Room Sort","Gamincat","",0,"321-fix2.html"],[720,"Roulette Hero","vfqd, Mr.Pootsley, Jaybooty, Kane Forster, shxyder","",0,"720-fix.html"],[661,"Royal Towers: Medieval TD","Superplus Games","",0,"661-fix2.html"],[113,"Ruffle","Mike Welsh","emulator flash",0,"113-fix.html"],[175,"Run 1","Joseph Cloutier","flash",0,"175-fix.html"],[176,"Run 2","Joseph Cloutier","flash",0,"176-fix.html"],[177,"Run 3","Joseph Cloutier","flash",0,"177-fix.html"],[839,"s.p.l.i.t","Mike Klubnika","port",0,"839.html"],[737,"Saihate Station (さいはて駅)","びぶ/viv","port",0,"737-fix.html"],[870,"Sally Face","Portable Moose","port",1,"870.html"],[772,"Sam & Max Hit the Road","Lucasfilm","dos",0,"772-fix.html"],[309,"Sandboxels","R74N","",0,"309-fix.html"],[317,"sandspiel","maxbittker","",0,"317-fix.html"],[469,"sandstone","ading2210","tools",0,"469-fix.html"],[311,"Sandtris","FRANCO MIRANDA","",0,"311-fix.html"],[802,"Scampton The Great","sad_bread, shyxder","port",0,"802-fix.html"],[765,"Scary Shawarma Kiosk: the ANOMALY","kharbor_ykt","",0,"765-fix.html"],[605,"Schoolboy Runaway","Linked Squad","port",1,"605-fix2.html"],[853,"SCP: Containment Breach","Undertow Games, q8j","port",0,"853.html"],[188,"Scrap Metal 3","Ciorbyn","",0,"188-fix2.html"],[781,"Scratch Inc","Makopaz","",0,"781-fix.html"],[404,"Seat Jam 3D","Yandex","",0,"404-fix.html"],[778,"Serial Experiments Lain","NBCUniversal Entertainment Japan, Pioneer Productions","",0,"778-fix.html"],[595,"Shapez.io","scriptwelder","",0,"595-fix2.html"],[721,"Shift at Midnight","Bun Muen, Slqnt","port",0,"721-fix.html"],[306,"Shipo.io","OnRush Studio","",0,"306-fix.html"],[405,"Shooting Master","Yandex","",0,"405-fix.html"],[575,"Shovel 3D","CrazyGames","",0,"575-fix2.html"],[725,"ShredSauce","Shredsauce Team","",0,"725-fix2.html"],[318,"Side Effects","hi rohun, Mr.Pootsley, Jaybooty","",0,"318-fix.html"],[713,"Silent Hill","Konami, Team Silent","emulator",0,"713-fix2.html"],[576,"Sky Riders","CrazyGames","",0,"576-fix2.html"],[451,"Slender: The 8 Pages","Parsec Productions","port",0,"451-fix2.html"],[796,"Slendytubbies 1","Sean Toman","port",0,"796-fix.html"],[806,"Slendytubbies 2","Sean Toman","port",0,"806-fix.html"],[807,"Slendytubbies 2D","Sean Toman","port",0,"807-fix.html"],[128,"Slice it All","VOODOO","",0,"128-fix2.html"],[591,"Slime Rancher","Monomi Park, Ported by Snubby.top","port",1,"591-fix2.html"],[327,"Slime.io","GameSnacks","",0,"327-fix.html"],[461,"Slither.io","slither.io","",0,"461-fix.html"],[198,"Slope","coweggs","",0,"198-fix2.html"],[368,"Slope 2","idfk","",0,"368-fix.html"],[369,"Slowroads","Topograph Interactive","",0,"369-fix.html"],[370,"Smash Karts","Tall Team","",0,"370-fix2.html"],[119,"Snow Rider 3D","gamebiz","",0,"119-fix2.html"],[207,"Snowbattle.io","Royalec/Tokyo","",0,"207-fix3.html"],[739,"Soccer Random","RHM Interactive OÜ","",0,"739-fix2.html"],[118,"Solar Smash","Paradyme Games","",0,"118-fix2.html"],[589,"Sonic CD","SEGA","port",0,"589-fix3.html"],[904,"Sonic Classics","Sega","emulator genesis",0,"904.html"],[590,"Sonic Mania","SEGA, crunch arcade","port",0,"590-fix3.html"],[905,"Sonic Megamix","Team Megamix","emulator genesis",0,"905.html"],[770,"Sonic Robo Blast 2","Sonic Team Junior, KBHGames","",0,"770-fix2.html"],[549,"Sonic the Hedgehog 2: Community's Cut","heyjoeway and SEGA","",0,"549-fix.html"],[550,"Sonic the Hedgehog 3: Angel Island Remastered","Eukaryot3K and SEGA","",0,"550-fix.html"],[598,"Sonic.EXE","Cinossu","emulator",0,"598-fix2.html"],[606,"Sonic.EXE (ORIGINAL)","MY5TCrimson","port",0,"606-fix2.html"],[346,"Sort the Court","graebor","",0,"346-fix.html"],[179,"Soundboard","genizy","tools",1,"179-a3.html"],[630,"Space Funeral","Stephen Gillmurphy","",0,"630-fix.html"],[117,"Space Waves","do.games","",0,"117-fix2.html"],[473,"Spacebar Clicker","Bruno Croci","",0,"473-fix.html"],[808,"Spaceflight Simulator","Team Curiosity","port",0,"808-fix.html"],[266,"Speed Stars","Luke Doukakis","port",0,"266-fix2.html"],[635,"Spelunky Classic HD","nkrapivin","",0,"635-fix.html"],[347,"SpiderDoll","Ysopprod","",0,"347-fix.html"],[349,"Spiral Roll","Voodoo","",0,"349-fix.html"],[533,"SpongeBob SquarePants: Krabby Katch","Nickelodeon","",0,"533-fix.html"],[526,"SpongeBob SquarePants: Land Ho!","Nickelodeon","",0,"526-fix.html"],[529,"SpongeBob SquarePants: Sandy's Sponge Stacker","Nickelodeon","",0,"529-fix.html"],[527,"SpongeBob SquarePants: SpongeBob Run","Nickelodeon","",0,"527-fix.html"],[528,"SpongeBob SquarePants: Squidward's Sizzlin' Scare","Nickelodeon","",0,"528-fix.html"],[530,"SpongeBob SquarePants: Tasty Pastry Party","Nickelodeon","",0,"530-fix.html"],[531,"SpongeBob SquarePants: The Kah-Ray-Tay Squid","Nickelodeon","",0,"531-fix.html"],[532,"SpongeBob SquarePants: WereSquirrel","Nickelodeon","",0,"532-fix.html"],[9,"Sprunki","NyankoBfLol","",0,"9-fix2.html"],[18,"Stacky Dash","Supersonic Studios LTD","",0,"18-fix2.html"],[789,"Stardew Valley","The Secret Police Limited, ConcernedApe, Cirsius","port",0,"789-fix2.html"],[161,"State.io","CASUAL AZUR GAMES","",0,"161-fix2.html"],[452,"Station 141","Maksim Chmutov","",0,"452-fix.html"],[453,"Station Saturn","Maksim Chmutov","",0,"453-fix2.html"],[479,"Steal A Brainrot","nagami games","",0,"479-fix.html"],[577,"Steal Brainrot Online","CrazyGames","",0,"577-fix2.html"],[767,"Stick Slasher","Beruke Games","",0,"767-fix.html"],[666,"Stick War: Legacy","Max Games Studios","",1,"666-fix2.html"],[502,"Stick With It","Sam Hogan","port",0,"502-fix2.html"],[578,"Stickman and Guns","CrazyGames","",0,"578-fix2.html"],[372,"Stickman Boost","y8","",0,"372-fix.html"],[373,"Stickman Climb","No Pressure Studios","",0,"373-fix.html"],[699,"Stickman Destruction","freezenova","",0,"699-fix.html"],[769,"Stickman Duel","unknown","",0,"769-fix2.html"],[371,"Stickman Fight Ragdoll","Vanorium","",0,"371-fix2.html"],[374,"Stickman Golf","NoodleCake","",0,"374-fix2.html"],[11,"Stickman Hook","Madbox","",0,"11-fix2.html"],[768,"Stickman Kombat 2D","GamePush","",0,"768-fix2.html"],[584,"Stone Grass Mowing Simulator","CrazyGames","",0,"584-fix.html"],[876,"Sugary Spire Exhibition Night: Pizzano's Awesome Night Mod","jon9l","port",0,"876.html"],[766,"Suika Game","unknown","",0,"766-fix2.html"],[314,"Super Mario 63","Runouw","",0,"314-fix3.html"],[588,"Super Mario 64","Nintendo","port",0,"588-fix.html"],[508,"Super Mario Bros","Nintendo","emulator",0,"508-fix2.html"],[736,"Super Mario Bros. Remastered","Zephyrside","port",0,"736-fix.html"],[749,"Super Monkey Ball 1&2","Amusement Vision, camthesaxman etc","",0,"749-fix.html"],[888,"Super Smash Bros Remix","Smash Remix Development Team","emulator n64",0,"888.html"],[647,"Super Smash Flash","McLeodGaming","flash",0,"647-fix2.html"],[579,"Super Star Car","CrazyGames","",0,"579-fix2.html"],[233,"Superhot","Superhot Team","",0,"233-fix.html"],[406,"Supermarket 3D","Yandex","",0,"406-fix2.html"],[19,"Supreme Duelist","Neron's Brother","",0,"19-fix2.html"],[122,"Survival Race","Brain Massage","",0,"122-fix2.html"],[407,"Survive to Victory","Yandex","",0,"407-fix2.html"],[709,"Survivor.io","Habby Pte. Ltd, madkidgames","",0,"709-fix2.html"],[322,"Sushi Roll","Famobi","",0,"322-fix2.html"],[513,"Swordfight!!","Studio-19","",0,"513-fix2.html"],[845,"Swords and Sandals 2","eGames","flash",0,"845-fix2.html"],[178,"Swords and Souls","Armor Games","flash",0,"178-fix.html"],[627,"Tag","WeLoPlay","",0,"627-fix3.html"],[20,"Tall Man Run","Supersonic Studios LTD","",0,"20-fix4.html"],[664,"Tall.io","Playgama","",0,"664-fix2.html"],[305,"Tanuki Sunset","Rewind Games","",0,"305-fix2.html"],[607,"Tattletail","Waygetter Electronics, Ported by Snubby.top","port",1,"607-fix2.html"],[866,"Team Fortress 2","Valve","port",0,"866.html"],[534,"Teen Titans GO!: Jump Jousts","Cartoon Network","",0,"534-fix.html"],[535,"Teen Titans GO!: Jump Jousts 2","Cartoon Network","",0,"535-fix.html"],[411,"Telekinesis","Yandex","",0,"411-fix.html"],[408,"Telekinesis Attack","Yandex","",0,"408-fix2.html"],[409,"Telekinesis Car","Yandex","",0,"409-fix.html"],[410,"Telekinesis Drive","Yandex","",0,"410-fix.html"],[10,"Temple Run 2","Imangi STUDIOS","",0,"10-fix2.html"],[669,"Terraria","Re-Logic, Mercury Workshop","port",1,"669-fix.html"],[303,"Territorial.io","TTCreator","",0,"303-fix2.html"],[733,"Tetris","Nintendo","emulator gba",0,"733-fix2.html"],[745,"Tetris","Nintendo","emulator nes",0,"745-fix2.html"],[216,"That's Not My Neighbor","Nacho Games","port",1,"216-fix2.html"],[458,"The Deadseat","Curious Fox Sox","port",0,"458-fix2.html"],[507,"The Impossible Quiz","SPLAPP-ME-DO","flash",0,"507-fix2.html"],[879,"The Joy of Creation: Story Mode","Nikson","port",0,"879.html"],[612,"The Legend of Zelda Majora's Mask","Nintendo","emulator n64",0,"612-fix2.html"],[611,"The Legend of Zelda Ocarina of Time","Nintendo","emulator n64",0,"611-fix2.html"],[459,"The Man In The Window","Zed Technician","port",0,"459-fix2.html"],[872,"The One Fish","re:try","port",0,"872.html"],[586,"The Oregon Trail","MECC","",0,"586-fix.html"],[103,"The World's Hardest Game","Stevie Critoph","flash",0,"103-fix2.html"],[104,"The World's Hardest Game 3","Stevie Critoph","flash",0,"104-fix2.html"],[105,"The World's Hardest Game 4","Stevie Critoph","flash",0,"105-fix.html"],[348,"They Are Coming","OnHit Developments","",0,"348-fix2.html"],[780,"Thing-Thing Arena 3","Weasel","flash",0,"780-fix.html"],[106,"This Is The Only Level","jmtb02","flash",0,"106-fix.html"],[107,"This Is The Only Level 2","jmtb02","flash",0,"107-fix2.html"],[620,"Three Goblets","Adventale","",0,"620-fix2.html"],[329,"TileTopia","GameSnacks","",0,"329-fix2.html"],[199,"Time Shooter 1","g80g","",0,"199-fix.html"],[200,"Time Shooter 2","g80g","",0,"200-fix.html"],[201,"Time Shooter 3: SWAT","g80g","",0,"201-fix2.html"],[108,"Tiny Fishing","Winter Studio","",0,"108-fix2.html"],[109,"Tomb Of The Mask","Happymagenta UAB","",0,"109-fix.html"],[510,"Tomodachi Collection","Nintendo","emulator",0,"510-fix2.html"],[110,"Toss The Turtle","GonzoSSM","flash",0,"110-fix2.html"],[827,"Totally Accurate Battle Simulator (TABS)","Landfall","port",1,"827-f.html"],[829,"Touhou 1 Touhou-Reiiden","Jun'ya Ōta (\"ZUN\")","emulator dos",0,"829.html"],[830,"Touhou 2 Touhou-Fuumaroku","Jun'ya Ōta (\"ZUN\")","emulator dos",0,"830.html"],[831,"Touhou 3 Touhou-Yumejikuu","Jun'ya Ōta (\"ZUN\")","emulator dos",0,"831.html"],[832,"Touhou 4 Touhou-Gensokyou","Jun'ya Ōta (\"ZUN\")","emulator dos",0,"832.html"],[833,"Touhou 5 Touhou-Kaikidan","Jun'ya Ōta (\"ZUN\")","emulator dos",0,"833.html"],[523,"Touhou Mother","vgperson","port",0,"523-fix2.html"],[518,"Touhou: Luminous Strike","NitNitori, LadyEbony","",0,"518-fix2.html"],[162,"Tower Crash 3D","Famobi","",0,"162-fix2.html"],[614,"Toy Rider","CrazyGames","",0,"614-fix.html"],[707,"Traffic Racer","skgames, madkidgames","",0,"707-fix2.html"],[580,"Traffic Rider","CrazyGames","",0,"580-fix2.html"],[801,"Trees Hate You","tykenn","",0,"801-fix3.html"],[163,"Trivia Crack","etermax","",0,"163-fix2.html"],[855,"Trombone Champion","Holy Wow Studios, gurtmuncher","port",0,"855.html"],[111,"Tube Jumpers","New Eich Games","",0,"111-fix2.html"],[413,"Tug of War with Cars","Yandex","",0,"413-fix.html"],[206,"Tunnel Rush","Deer Cat Games","",0,"206-fix2.html"],[21,"Turbo Stars","https://play.google.com/store/apps/details?id=com.turbo.stars","",0,"21-fix2.html"],[414,"Twerk Race 3D","Yandex","",0,"414-fix.html"],[415,"Twisted Rope 3D","Yandex","",0,"415-fix.html"],[818,"t³ (T cubed)","Blidb","port",0,"818.html"],[901,"Ultimate Mortal Kombat 3","Midway","emulator Arcade",0,"901.html"],[196,"ULTRAKILL","New Blood Interactive, Cake Logic","port",1,"196-fix2.html"],[757,"Ultrapool","Icedrop Games, mysmic","port",0,"757-fix2.html"],[782,"Um Jammer Lammy","NanaOn-Sha","emulator psx",0,"782-fix3.html"],[748,"Undertale Last Breath PHASE THREE","mario1d240","",0,"748-fix.html"],[456,"Undertale Yellow","Team Undertale Yellow","port",0,"456-fix2.html"],[731,"Undertale: Last Breath","caijiqaq","",0,"731-fix.html"],[492,"UNDERWHEELS","LakenDaCoda","",0,"492-fix.html"],[718,"Untitled Goose Game","House House","port",1,"718-fix.html"],[795,"UvuvwevwevweOnyetenvewveUgwemubwemOssas","Zakaria_ALZ","port",0,"795-fix.html"],[804,"Vampire Survivors","Poncle","",0,"804-fix.html"],[838,"Vena","Leonhard Kohl-Lörting","",0,"838.html"],[45,"Vex 1","Lorenzo De Carlo","flash",0,"45-fix2.html"],[46,"Vex 2","Lorenzo De Carlo","flash",0,"46-fix2.html"],[47,"Vex 3","Lorenzo De Carlo","flash",0,"47-fix2.html"],[48,"Vex 3 XMAS","Lorenzo De Carlo","",0,"48-fix2.html"],[49,"Vex 4","Lorenzo De Carlo","",0,"49-fix2.html"],[50,"Vex 5","Lorenzo De Carlo","",0,"50-fix2.html"],[51,"Vex 6","Lorenzo De Carlo","",0,"51-fix2.html"],[52,"Vex 7","Lorenzo De Carlo","",0,"52-fix2.html"],[53,"Vex 8","Lorenzo De Carlo","",0,"53-fix2.html"],[54,"Vex Challenges","Lorenzo De Carlo","",0,"54-fix2.html"],[55,"Vex X3M","Lorenzo De Carlo","",0,"55-fix2.html"],[56,"Vex X3M 2","Lorenzo De Carlo","",0,"56-fix2.html"],[788,"Vib-Ribbon","NanaOn-Sha, Japan Studio","emulator psx",0,"788-fix2.html"],[786,"Volley Random","RHM Interactive","",0,"786-fix2.html"],[703,"VS Rewrite: ROUND 2","Rewrite team","fnf",0,"703-fix.html"],[416,"Wall Crawler","Yandex","",0,"416-fix2.html"],[417,"War Regions","Yandex","",0,"417-fix.html"],[284,"War The Knights","BANZAI","",0,"284-fix2.html"],[841,"WarioWare: Touched!","Nintendo","emulator nds",0,"841-f.html"],[594,"Waterworks!","scriptwelder","",0,"594-fix2.html"],[671,"We Become What We Behold","Ncase","",0,"671-fix2.html"],[418,"Weapon Craft Run","Yandex","",0,"418-fix.html"],[420,"Weapon Scale","Yandex","",0,"420-fix.html"],[419,"Weapon Upgrade Rush","Yandex","",0,"419-fix2.html"],[785,"Web Dashers","RobTop Games","port",0,"785-upd3.html"],[423,"WebFishing","LameDev","port",1,"423-fix2.html"],[245,"Wheely","Pegas Games","flash",0,"245-fix.html"],[246,"Wheely 2","Pegas Games","flash",0,"246-fix.html"],[247,"Wheely 3","Pegas Games","flash",0,"247-fix.html"],[248,"Wheely 4","Pegas Games","flash",0,"248-fix.html"],[249,"Wheely 5","Pegas Games","flash",0,"249-fix.html"],[250,"Wheely 6","Pegas Games","flash",0,"250-fix.html"],[251,"Wheely 7","Pegas Games","flash",0,"251-fix.html"],[252,"Wheely 8","Pegas Games","flash",0,"252-fix.html"],[791,"Who's Your Daddy","Evil Tortilla Games, reeyuki","port",0,"791-fix2.html"],[756,"Witch's Heart","IZ (BLUE STAR Entertainment)","port",0,"756-fix2.html"],[874,"Wolfenstein 3D","id Software, Bethesda Softworks","",0,"874.html"],[112,"Wordle","New York Times","",0,"112-fix3.html"],[174,"World Box","Kendja","flash",0,"174-fix.html"],[747,"Worst Time Simulator","omegafredo","",0,"747-fix.html"],[554,"Yandere Simulator","YandereDev","port",0,"554-fix2.html"],[835,"YoHoHo.io","Exodragon Games","",0,"835-fix.html"],[776,"Your Only Move Is HUSTLE","ivysly","port",1,"776-fix.html"],[433,"Yume Nikki","kikiyama","port",1,"433-fix2.html"]];

/* ------------------------------------------------------------------ routes */
/* ------------------------------------------------------- henry stickmin
   The five legacy Flash games plus the Crossing the Pit mini-game. There is no
   free web build of Completing the Mission (it ships only inside the paid
   Henry Stickmin Collection on Steam), so it is deliberately not listed.
   Each row keeps the catalog shape, with a seventh column for its own cover:
   [id, name, author, tags, featured, 'hx:<key>', cover]
   The SWFs live on public GitHub/CDN mirrors; henryBundle() wraps one in
   Ruffle so it plays inside the normal game frame. */
var HENRY_SWF_BASE = 'https://raw.githubusercontent.com/axolotlstudiosyt/henry-stickmin-legacy-collection/main/';
var HENRY_COVER_BASE = 'https://archive.org/download/stickmin-flash-game-series./';

var HENRY_GAMES = [
  { key:'bank',    id:906, name:'Henry Stickmin: Breaking the Bank',    file:'breakingthebank.swf',
    cover:'breakingthebank.swf_main_menu.png' },
  { key:'prison',  id:907, name:'Henry Stickmin: Escaping the Prison',  file:'escapingtheprisongame.swf',
    cover:'escapingtheprisongame.swf_main_menu.png' },
  { key:'diamond', id:908, name:'Henry Stickmin: Stealing the Diamond', file:'stealingthediamondgame.swf',
    cover:'stealingthediamondgame.swf_main_menu.png' },
  { key:'airship', id:909, name:'Henry Stickmin: Infiltrating the Airship', file:'infiltratingtheairshipgame.swf',
    cover:'infiltratingtheairshipgame.swf_main_menu.png' },
  { key:'complex', id:910, name:'Henry Stickmin: Fleeing the Complex',  file:'fleeing_the_complex.swf',
    cover:'fleeingtge\'complex\'_main_menu.png' },
  { key:'pit',     id:911, name:'Henry Stickmin: Crossing the Pit',     file:'flash_crossingthepit.swf',
    /* no title screen exists on the archive, so its card uses this still */
    cover:'data:image/png;base64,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' }
];

HENRY_GAMES.forEach(function(g){
  var cover = !g.cover ? '' : (g.cover.indexOf('data:') === 0 ? g.cover : HENRY_COVER_BASE + encodeURIComponent(g.cover));
  CATALOG.push([g.id, g.name, 'PuffballsUnited', 'flash henry', 0, 'hx:' + g.key, cover]);
});

/* jsDelivr refuses files over 20 MB, so the two large chapters go to GitHub raw
   first; everything else prefers the CDN and keeps raw as the fallback. */
function henrySources(g){
  var raw = HENRY_SWF_BASE + g.file;
  var cdn = 'https://cdn.jsdelivr.net/gh/axolotlstudiosyt/henry-stickmin-legacy-collection@main/' + g.file;
  return g.file === 'infiltratingtheairshipgame.swf' || g.file === 'fleeing_the_complex.swf'
    ? [raw] : [cdn, raw];
}

function henryBundle(key) {
  var game = null;
  for (var i = 0; i < HENRY_GAMES.length; i++) if (HENRY_GAMES[i].key === key) game = HENRY_GAMES[i];
  if (!game) return '';
  var sources = henrySources(game);
  var name = game.name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + name + ' — Helix</title>\n' +
    '<base href="' + HENRY_SWF_BASE + '">\n' +
    '<style>\n' +
    'html,body{margin:0;height:100%;background:#000;overflow:hidden}\n' +
    '#stage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}\n' +
    'ruffle-player{width:100%;height:100%;display:block;background:#000}\n' +
    '#boot{position:fixed;inset:0;display:grid;place-items:center;text-align:center;padding:24px;' +
      'background:#000;color:#9dffcd;font:600 14px/1.5 system-ui,-apple-system,sans-serif}\n' +
    '#boot small{display:block;margin-top:8px;color:#5f7d70;font-weight:500}\n' +
    '</style>\n' +
    '<script src="https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.2.0-nightly.2025.10.2/ruffle.min.js"><\/script>\n' +
    '</head><body>\n<div id="stage"></div>\n' +
    '<div id="boot">Loading ' + name + '…<small>legacy flash port · running in ruffle</small></div>\n' +
    '<script>\n(function(){\n' +
    '  var SOURCES = ' + JSON.stringify(sources) + ';\n' +
    '  window.RufflePlayer = window.RufflePlayer || {};\n' +
    '  window.RufflePlayer.config = { autoplay:"on", unmuteOverlay:"hidden", letterbox:"on", ' +
      'scale:"showAll", quality:"high", splashScreen:false, openUrlMode:"allow", contextMenu:"rightClick" };\n' +
    '  function head(u){ return fetch(u,{method:"HEAD",cache:"force-cache"}).then(function(r){ return r.ok ? u : ""; })' +
      '.catch(function(){ return ""; }); }\n' +
    '  function pick(i){ i = i || 0; if (i >= SOURCES.length) return Promise.resolve(SOURCES[0]);\n' +
      '    return head(SOURCES[i]).then(function(u){ return u || pick(i + 1); }); }\n' +
    '  pick().then(function(url){\n' +
    '    var lib = window.RufflePlayer.newest ? window.RufflePlayer.newest() : window.RufflePlayer;\n' +
    '    var player = lib.createPlayer();\n' +
    '    player.style.width = "100%"; player.style.height = "100%";\n' +
    '    document.getElementById("stage").appendChild(player);\n' +
    '    var boot = document.getElementById("boot"); if (boot) boot.remove();\n' +
    '    player.load({ url: url, autoplay: "on", unmuteOverlay: "hidden" });\n' +
    '    player.addEventListener("error", function(e){ show("This game could not start: " + (e && e.message || "load error")); });\n' +
    '  }).catch(function(e){ show("This game could not start: " + (e && e.message || e)); });\n' +
    '  function show(msg){\n' +
    '    var boot = document.getElementById("boot");\n' +
    '    if (boot) boot.textContent = msg;\n' +
    '    else { var d = document.createElement("div"); d.id = "boot"; d.textContent = msg; document.body.appendChild(d); }\n' +
    '  }\n' +
    '})();\n<\/script>\n</body></html>';
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Helix Network')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getCatalog() {
  return JSON.stringify(CATALOG);
}

function getConfig() {
  return {
    model: CONFIG.MODEL,
    fallbackModels: CONFIG.FALLBACK_MODELS,
    proxyOnly: CONFIG.PROXY_ONLY,
    key: CONFIG.PROXY_ONLY ? null : CONFIG.OPENROUTER_KEY,
    version: CONFIG.VERSION,
    build: CONFIG.BUILD
  };
}

/* --------------------------------------------------------------- void ai */

function chat(payload) {
  payload = payload || {};
  var messages = normaliseMessages(payload.messages);
  if (!messages.length) return { ok: false, status: 0, error: 'No message to send.' };

  var models = [payload.model || CONFIG.MODEL].concat(CONFIG.FALLBACK_MODELS);
  var seen = {};
  var last = { ok: false, status: 0, error: 'No model was available.' };

  for (var i = 0; i < models.length; i++) {
    var model = models[i];
    if (!model || seen[model]) continue;
    seen[model] = true;

    var res = callOpenRouter(model, messages);
    if (res.ok) return res;
    last = res;
    if (res.status === 401) break;
  }
  return last;
}

function normaliseMessages(input) {
  if (!input || !input.length) return [];
  var out = [];
  var hasSystem = false;

  for (var i = 0; i < input.length; i++) {
    var m = input[i] || {};
    var role = m.role === 'assistant' ? 'assistant' : (m.role === 'system' ? 'system' : 'user');
    if (role === 'system') hasSystem = true;
    if (typeof m.content === 'string') {
      if (!m.content) continue;
      out.push({ role: role, content: m.content });
    } else if (m.content && m.content.length) {
      out.push({ role: role, content: m.content });
    }
  }
  if (!hasSystem) out.unshift({ role: 'system', content: CONFIG.SYSTEM_PROMPT });
  return out.slice(-24);
}

function callOpenRouter(model, messages) {
  if (!CONFIG.OPENROUTER_KEY) {
    return { ok: false, status: 0, error: 'No OpenRouter key is set in code.gs.' };
  }
  try {
    var response = UrlFetchApp.fetch(CONFIG.ENDPOINT, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + CONFIG.OPENROUTER_KEY,
        'HTTP-Referer': 'https://script.google.com',
        'X-Title': CONFIG.APP
      },
      payload: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 1600
      }),
      muteHttpExceptions: true
    });

    var code = response.getResponseCode();
    var text = response.getContentText();
    var body = {};
    try { body = JSON.parse(text); } catch (e) { body = {}; }

    if (code === 200 && body.choices && body.choices.length) {
      var message = body.choices[0].message || {};
      return { ok: true, text: message.content || '', model: body.model || model };
    }
    return {
      ok: false,
      status: code,
      error: (body.error && body.error.message) || ('OpenRouter returned HTTP ' + code + '.')
    };
  } catch (err) {
    return { ok: false, status: 0, error: String((err && err.message) || err) };
  }
}

/* ------------------------------------------------------------- game files */

function getGameHtml(url) {
  /* hx:<key> are bundles this file writes itself (the Henry Stickmin ports). */
  if (url && typeof url === 'string' && url.indexOf('hx:') === 0) {
    var built = henryBundle(url.slice(3));
    return built ? { ok: true, html: built } : { ok: false, error: 'Unknown game.' };
  }
  if (!url || typeof url !== 'string' || url.indexOf(CONFIG.GAME_BASE) !== 0) {
    return { ok: false, error: 'Unsupported game URL.' };
  }
  try {
    var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
    var code = response.getResponseCode();
    if (code !== 200) return { ok: false, error: 'Game bundle returned HTTP ' + code + '.' };
    return { ok: true, html: response.getContentText() };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
}

/* ----------------------------------------------------------------- browser */

var BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
var BROWSER_MAX_BYTES = 2600000;

/**
 * Fetch a web page for the in-app browser and return it ready for srcdoc:
 * a <base> tag so relative assets resolve, no CSP meta, and a small bridge
 * script that forwards link clicks and GET form submits back to the app.
 */
function browse(payload) {
  var url = cleanUrl((payload && payload.url) || '');
  if (!url) return { ok: false, error: 'That is not a web address.' };
  if (isPrivateHost(url)) return { ok: false, error: 'That address is not reachable from Helix.' };

  /* Search engines serve bots an unstyled stub, which is what used to fill the
     frame with a blank white page. Answer with our own results page instead, so
     every search path — new client or old — renders styled Helix results. */
  var intent = searchIntent(url);
  if (intent) {
    var found = search({ query: intent.query, engine: intent.engine });
    return {
      ok: true,
      url: url,
      title: intent.query + ' — Helix search',
      sheets: 0,
      plain: false,
      rendered: 'search',
      engine: (found && found.engine) || intent.engine,
      results: (found && found.results) ? found.results.length : 0,
      html: resultsPage(intent.query, found)
    };
  }

  var current = url;
  var response = null;
  var code = 0;

  for (var hop = 0; hop < 5; hop++) {
    try {
      response = UrlFetchApp.fetch(current, {
        muteHttpExceptions: true,
        followRedirects: false,
        validateHttpsCertificates: true,
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });
    } catch (err) {
      return { ok: false, error: 'Could not reach ' + hostOfUrl(current) + '.' };
    }
    code = response.getResponseCode();
    var headers = response.getHeaders();
    var location = headers['Location'] || headers['location'] || '';
    if (code >= 300 && code < 400 && location) {
      current = resolveUrl(current, location);
      continue;
    }
    break;
  }

  if (code >= 400) {
    return {
      ok: true, blocked: true, url: current, title: '',
      reason: hostOfUrl(current) + ' answered HTTP ' + code + '.'
    };
  }

  var type = String(response.getHeaders()['Content-Type'] || response.getHeaders()['content-type'] || '').toLowerCase();
  var isHtml = !type || type.indexOf('text/html') !== -1 || type.indexOf('application/xhtml') !== -1;

  if (!isHtml) {
    if (type.indexOf('image/') === 0) {
      var blob = response.getBlob();
      if (blob.getBytes().length < 1400000) {
        return { ok: true, url: current, title: '', kind: 'image', html: imageShell(blob, current) };
      }
    }
    return {
      ok: true, blocked: true, url: current,
      reason: 'That link is a ' + (type.split(';')[0] || 'file') + ', not a web page. Open it in a new tab.'
    };
  }

  var text = response.getContentText();
  if (text.length > BROWSER_MAX_BYTES) {
    return { ok: true, blocked: true, url: current, reason: 'That page is too large for the in-app browser.' };
  }

  var title = pageTitle(text) || hostOfUrl(current);
  var blocked = looksBlocked(text, title, code, current);

  if (!blocked && payload && payload.reader) {
    return {
      ok: true, url: current, title: title, reader: true,
      sheets: 0, plain: true, html: readerHtml(text, current)
    };
  }

  var stats = { sheets: 0 };
  var html = blocked ? '' : instrumentHtml(text, current, stats);

  return {
    ok: true,
    url: current,
    title: title,
    blocked: blocked,
    reason: blocked ? hostOfUrl(current) + ' served a bot check instead of the page.' : '',
    sheets: stats.sheets,
    plain: !stats.sheets,
    html: html
  };
}

function cleanUrl(raw) {
  var url = String(raw || '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    if (!/^[\w-]+(\.[\w-]+)+([/?#:]\S*)?$/.test(url)) return '';
    url = 'https://' + url;
  }
  if (/\s/.test(url)) return '';
  return url;
}

function isPrivateHost(url) {
  var host = hostOfUrl(url).toLowerCase();
  return /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.|\[::1\]|metadata\.)/.test(host) ||
    /\.local$/.test(host);
}

function hostOfUrl(url) {
  var m = String(url || '').match(/^https?:\/\/([^\/?#]+)/i);
  return m ? m[1] : String(url || '');
}

function resolveUrl(base, rel) {
  rel = String(rel || '').trim();
  if (/^https?:\/\//i.test(rel)) return rel;
  if (rel.indexOf('//') === 0) return 'https:' + rel;
  var m = String(base).match(/^https?:\/\/[^\/]+/i);
  var origin = m ? m[0] : base;
  if (rel.charAt(0) === '/') return origin + rel;
  var dir = String(base).replace(/[?#].*$/, '').replace(/\/[^\/]*$/, '/');
  return dir + rel;
}

function pageTitle(html) {
  var m = String(html || '').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!m) return '';
  var t = m[1].replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  return t.replace(/\s+/g, ' ').trim().slice(0, 120);
}

function looksBlocked(html, title, code, url) {
  if (code === 202 || code === 429) return true;

  var t = String(title || '').trim();
  if (/^(captcha|just a moment\.?|attention required.*|access denied|are you a robot\??|duckduckgo|brave search)$/i.test(t)) return true;

  var markup = String(html || '');
  if (/(class|id)="[^"]*(cf-challenge|challenge-form|g-recaptcha|hcaptcha)[^"]*"/i.test(markup.slice(0, 20000))) return true;

  /* Judge short documents by their visible text only: real articles are long,
     while bot walls and JavaScript shells are a few lines of instructions. */
  var text = markup
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  /* Search engines answer bots with a tiny stub instead of a results page. */
  var host = hostOfUrl(url).toLowerCase();
  if (/^(www\.)?(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.brave\.com)$/.test(host) && text.length < 1200) {
    return true;
  }

  return text.length < 1500 &&
    /(captcha|verify you are (a )?human|are you a robot|checking your browser|just a moment|enable javascript|not redirected|unusual traffic|access denied)/i.test(text);
}

function escapeAttr(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function navBridge() {
  return '<script>(function(){' +
    'function send(u){try{parent.postMessage({hx:"nav",url:String(u)},"*");}catch(e){}}' +
    'document.addEventListener("click",function(e){' +
      'var a=e.target&&e.target.closest?e.target.closest("a"):null;if(!a)return;' +
      'var h=a.getAttribute("href");if(!h)return;' +
      'if(/^(#|javascript:|mailto:|tel:|data:)/i.test(h))return;' +
      'e.preventDefault();try{send(new URL(h,document.baseURI).href);}catch(err){send(h);}},true);' +
    'document.addEventListener("submit",function(e){' +
      'var f=e.target;if(!f||f.tagName!=="FORM")return;' +
      'var m=(f.getAttribute("method")||"get").toLowerCase();if(m!=="get")return;' +
      'e.preventDefault();try{' +
        'var u=new URL(f.getAttribute("action")||document.baseURI,document.baseURI);' +
        'var fd=new FormData(f);fd.forEach(function(v,k){u.searchParams.set(k,v);});send(u.href);' +
      '}catch(err){}},true);' +
  '})();<\/script>';
}

function instrumentHtml(html, baseUrl, stats) {
  stats = stats || { sheets: 0 };

  var out = String(html);
  out = out.replace(/<meta[^>]+http-equiv=["']?content-security-policy["']?[^>]*>/gi, '');
  out = out.replace(/<meta[^>]+http-equiv=["']?refresh["']?[^>]*>/gi, '');
  out = out.replace(/<base[^>]*>/gi, '');
  out = out.replace(/<meta[^>]+name=["']?referrer["']?[^>]*>/gi, '');

  out = inlineCss(out, baseUrl, stats);

  /* Pages whose stylesheets are missing, blocked or unreadable still deserve
     a designed page, so they get Helix's own reading typography. */
  if (!stats.sheets) {
    out = out.replace(/<body([^>]*)>/i, function (whole, attrs) {
      if (/class\s*=\s*["']/i.test(attrs)) {
        return whole.replace(/class\s*=\s*(["'])([^"']*)\1/i, 'class="$2 hx-plain"');
      }
      return '<body' + attrs + ' class="hx-plain">';
    });
  }

  var head = '<style id="hx-base">' + baseCss() + '</style>' +
    '<base href="' + escapeAttr(baseUrl) + '">';
  if (/<head[^>]*>/i.test(out)) out = out.replace(/<head([^>]*)>/i, '<head$1>' + head);
  else if (/<html[^>]*>/i.test(out)) out = out.replace(/<html([^>]*)>/i, '<html$1><head>' + head + '</head>');
  else out = head + out;

  var bridge = navBridge();
  if (/<body[^>]*>/i.test(out)) out = out.replace(/<body([^>]*)>/i, '<body$1>' + bridge);
  else out += bridge;

  return out;
}

/** Reader view: drop the site's chrome, scripts and styles, keep the prose. */
function readerHtml(html, url) {
  var text = String(html);
  var title = pageTitle(text);

  var content = text
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<template[\s\S]*?<\/template>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<link\b[^>]*>/gi, '')
    .replace(/<meta\b[^>]*>/gi, '')
    .replace(/<base\b[^>]*>/gi, '');

  var body = content.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  content = body ? body[1] : content;
  content = content.replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/ on[a-z]+="[^"]*"/gi, '');

  return '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<title>' + escapeAttr(title || hostOfUrl(url)) + '</title>' +
    '<base href="' + escapeAttr(url) + '">' +
    '<style>' + baseCss() + readerCss() + '</style></head>' +
    '<body class="hx-read">' + content + navBridge() + '</body></html>';
}

/** Zero-specificity defaults: they rescue raw HTML without fighting real CSS. */
function baseCss() {
  return ':where(html){-webkit-text-size-adjust:100%;text-rendering:optimizeLegibility}' +
    ':where(body){margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6}' +
    ':where(img,video,canvas,svg,iframe){max-width:100%;height:auto}' +
    ':where(table){border-collapse:collapse;max-width:100%}' +
    ':where(pre){white-space:pre-wrap;word-break:break-word;overflow-x:auto}' +
    ':where(button,input,select,textarea){font:inherit}' +
    'body.hx-plain{max-width:820px;margin:0 auto;padding:38px 22px 88px;background:#fff;color:#15211c}' +
    'body.hx-plain>:first-child,body.hx-read>:first-child{margin-top:0}' +
    'body.hx-plain h1{font-size:2rem;line-height:1.18;letter-spacing:-.02em;margin:0 0 .55em}' +
    'body.hx-plain h2{font-size:1.45rem;line-height:1.25;margin:1.9em 0 .5em}' +
    'body.hx-plain h3{font-size:1.18rem;margin:1.6em 0 .4em}' +
    'body.hx-plain h4,body.hx-plain h5,body.hx-plain h6{font-size:1rem;margin:1.4em 0 .35em}' +
    'body.hx-plain p{margin:0 0 1.05em}' +
    'body.hx-plain ul,body.hx-plain ol{margin:0 0 1.05em;padding-left:1.35em}' +
    'body.hx-plain li{margin:.25em 0}' +
    'body.hx-plain a{color:#0b8f5e;text-decoration:underline;text-underline-offset:2px}' +
    'body.hx-plain img{border-radius:10px}' +
    'body.hx-plain pre,body.hx-plain code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}' +
    'body.hx-plain code{background:#f2f6f4;padding:.1em .35em;border-radius:5px;font-size:.92em}' +
    'body.hx-plain pre{background:#f4f7f5;padding:14px 16px;border-radius:10px;font-size:13.5px}' +
    'body.hx-plain pre code{background:none;padding:0}' +
    'body.hx-plain hr{border:0;border-top:1px solid #e6ece9;margin:2em 0}' +
    'body.hx-plain blockquote{margin:1.2em 0;padding-left:16px;border-left:3px solid #d6e8e0;color:#45645a}' +
    'body.hx-plain table td,body.hx-plain table th{border:1px solid #e2ebe7;padding:7px 10px;text-align:left}';
}

function readerCss() {
  return 'body.hx-read{max-width:780px;margin:0 auto;padding:46px 22px 96px;background:#fbfdfc;color:#182720;font-size:17px;line-height:1.72}' +
    'body.hx-read h1{font-size:2.15rem;line-height:1.16;letter-spacing:-.025em;margin:0 0 .5em}' +
    'body.hx-read h2{font-size:1.5rem;line-height:1.25;margin:2em 0 .5em}' +
    'body.hx-read h3{font-size:1.2rem;margin:1.7em 0 .4em}' +
    'body.hx-read p{margin:0 0 1.15em}' +
    'body.hx-read a{color:#0a8157;text-decoration:underline;text-underline-offset:2px}' +
    'body.hx-read img{border-radius:12px;margin:1.2em 0}' +
    'body.hx-read ul,body.hx-read ol{padding-left:1.35em;margin:0 0 1.15em}' +
    'body.hx-read li{margin:.3em 0}' +
    'body.hx-read blockquote{margin:1.4em 0;padding-left:18px;border-left:3px solid #cfe6dc;color:#41564d;font-style:italic}' +
    'body.hx-read pre{background:#f1f6f3;padding:16px 18px;border-radius:12px;font-size:14px;overflow-x:auto}' +
    'body.hx-read code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em}' +
    'body.hx-read table td,body.hx-read table th{border:1px solid #e2ebe7;padding:8px 11px;text-align:left}';
}

/** Is this URL a search engine query? Returns {engine, query} or null. */
function searchIntent(url) {
  var u = String(url || '');
  var host = hostOfUrl(u).toLowerCase();
  var engine = /(^|\.)google\./.test(host) ? 'google' :
    /duckduckgo\.com$/.test(host) ? 'duckduckgo' :
    /(^|\.)bing\.com$/.test(host) ? 'bing' :
    /(^|\.)brave\.com$/.test(host) ? 'brave' : '';
  if (!engine) return null;
  if (!/[?&]q=/i.test(u)) return null;

  var path = u.replace(/^https?:\/\/[^\/]+/i, '');
  if (engine === 'duckduckgo') {
    if (/^\/settings/i.test(path) || /^\/about/i.test(path)) return null;
  } else if (!/\/(search|results)\b/i.test(path)) {
    return null;
  }

  var raw = String((u.match(/[?&]q=([^&#]*)/i) || [])[1] || '');
  var query = '';
  try { query = decodeURIComponent(raw.replace(/\+/g, ' ')).trim(); } catch (e) { query = raw.trim(); }
  return query ? { engine: engine, query: query } : null;
}

/** A self-contained, styled results page for the in-app browser frame. */
function resultsPage(query, found) {
  var items = (found && found.ok && found.results) ? found.results : [];
  var engine = (found && found.engine) || 'bing';

  var rows = items.map(function (r) {
    return '<a class="r" href="' + escapeAttr(r.url) + '">' +
      '<span class="b">' +
        '<span class="site">' + escapeAttr(r.site || hostOfUrl(r.url)) + '</span>' +
        '<span class="t">' + escapeAttr(r.title) + '</span>' +
        (r.snippet ? '<span class="s">' + escapeAttr(r.snippet) + '</span>' : '') +
      '</span>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>' +
    '</a>';
  }).join('');

  var body = rows || ('<div class="none"><b>No results for “' + escapeAttr(query) + '”</b>' +
    '<span>Try different words, or open ' + engine + ' in a new tab.</span></div>');

  return '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escapeAttr(query) + ' — Helix search</title>' +
    '<style>' + searchPageCss() + '</style></head><body>' +
    '<div class="wrap">' +
      '<div class="head">' +
        '<svg class="mark" viewBox="0 0 120 120" fill="none">' +
          '<circle cx="60" cy="60" r="44" stroke="#22f0a0" stroke-opacity=".5" stroke-width="3"/>' +
          '<g stroke="#7dffcb" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(22,34)">' +
            '<path d="M14 12v40M40 12v40M14 32h26"/><path d="M40 52V12l32 40V12"/>' +
          '</g>' +
        '</svg>' +
        '<div><h1>' + escapeAttr(query) + '</h1>' +
        '<p>' + (items.length ? items.length + ' result' + (items.length === 1 ? '' : 's') : 'No results') +
        ' · via ' + escapeAttr(engine) + '</p></div>' +
      '</div>' +
      body +
      '<div class="foot">Served by the Helix browser proxy</div>' +
    '</div>' + navBridge() + '</body></html>';
}

function searchPageCss() {
  return 'html,body{margin:0;background:#04120c;color:#e6fff6;' +
    'font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}' +
    '*{box-sizing:border-box}' +
    '.wrap{max-width:820px;margin:0 auto;padding:34px 22px 70px}' +
    '.head{display:flex;align-items:center;gap:14px;margin-bottom:22px}' +
    '.mark{width:44px;height:44px;flex:none;filter:drop-shadow(0 0 16px rgba(34,240,160,.35))}' +
    '.head h1{margin:0;font-size:23px;line-height:1.25;letter-spacing:-.02em;font-weight:750;overflow-wrap:anywhere}' +
    '.head p{margin:4px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#6ea992}' +
    '.r{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;margin-bottom:9px;' +
      'border:1px solid rgba(126,255,198,.14);border-radius:14px;background:rgba(8,22,15,.55);' +
      'text-decoration:none;color:inherit;transition:border-color .15s,background .15s,transform .15s}' +
    '.r:hover{border-color:rgba(34,240,160,.45);background:rgba(12,32,22,.78);transform:translateY(-1px)}' +
    '.r .b{min-width:0;display:flex;flex-direction:column;gap:2px}' +
    '.r .site{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:#6ea992}' +
    '.r .t{font-size:14px;font-weight:650;color:#eafff6;line-height:1.35}' +
    '.r .s{font-size:12.5px;color:#9dc6b6;line-height:1.5}' +
    '.r svg{width:14px;height:14px;margin-left:auto;flex:none;color:#6ea992;margin-top:5px}' +
    '.none{display:flex;flex-direction:column;gap:6px;padding:44px 18px;text-align:center;' +
      'border:1px dashed rgba(126,255,198,.2);border-radius:16px;color:#79b69c}' +
    '.none b{color:#e6fff6;font-size:15px}' +
    '.none span{font-size:12.5px}' +
    '.foot{margin-top:22px;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;' +
      'font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#3f6b58}';
}


function imageShell(blob, url) {
  var data = 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeAttr(hostOfUrl(url)) + '</title>' +
    '<style>html,body{margin:0;height:100%;background:#07130e;display:flex;align-items:center;justify-content:center}' +
    'img{max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 30px 80px -30px #000}</style></head>' +
    '<body><img src="' + data + '" alt=""></body></html>';
}

/* ----------------------------------------------------------------- search */

var SEARCH_ENGINES = ['bing', 'duckduckgo', 'google', 'brave'];

/**
 * Search the web for the browser, in our own result format.
 * The chosen engine is tried first, then the rest; Bing is the reliable one.
 */
function search(payload) {
  payload = payload || {};
  var query = String(payload.query || '').trim().slice(0, 180);
  var engine = String(payload.engine || 'bing');
  if (!query) return { ok: false, error: 'Type something to search.' };

  var order = [engine].concat(SEARCH_ENGINES).filter(function (id, i, arr) {
    return id && arr.indexOf(id) === i;
  });

  var last = '';
  for (var i = 0; i < order.length; i++) {
    var out = tryEngine(order[i], query);
    if (out && out.ok && out.results && out.results.length) {
      out.fellBack = order[i] !== engine;
      return out;
    }
    if (out && out.error) last = out.error;
  }
  return { ok: false, error: last || 'No search engine answered that search.' };
}

function engineUrl(id, query) {
  var q = encodeURIComponent(query);
  if (id === 'google') return 'https://www.google.com/search?q=' + q + '&num=10';
  if (id === 'duckduckgo') return 'https://html.duckduckgo.com/html/?q=' + q;
  if (id === 'brave') return 'https://search.brave.com/search?q=' + q;
  return 'https://www.bing.com/search?q=' + q + '&setlang=en';
}

function tryEngine(id, query) {
  var res = fetchPage(engineUrl(id, query));
  if (!res.ok) return { ok: false, error: res.error };
  if (res.code === 202 || res.code === 429 || res.code >= 400) return { ok: false, error: id + ' refused the request.' };

  var results = id === 'duckduckgo' ? parseDuckDuckGo(res.body) : parseBing(res.body);
  if (!results.length) return { ok: false, error: id + ' returned no results for this app.' };
  return { ok: true, engine: id, query: query, results: results.slice(0, 12) };
}

function parseBing(html) {
  var out = [];
  var parts = String(html || '').split(/<li class="b_algo"/i);
  for (var i = 1; i < parts.length && out.length < 12; i++) {
    var block = parts[i].slice(0, 7000);
    var m = block.match(/<h2[^>]*>[\s\S]*?<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!m) continue;
    var url = bingTarget(unescapeHtml(m[1]));
    var title = cleanText(m[2]);
    if (!/^https?:\/\//i.test(url) || !title) continue;
    var sn = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    out.push({
      title: title.slice(0, 140),
      url: url,
      site: hostOfUrl(url),
      snippet: sn ? cleanText(sn[1]).slice(0, 260) : ''
    });
  }
  return out;
}

function parseDuckDuckGo(html) {
  var out = [];
  var re = /<a[^>]+class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html)) && out.length < 12) {
    var url = duckTarget(unescapeHtml(m[1]));
    var title = cleanText(m[2]);
    if (!/^https?:\/\//i.test(url) || !title) continue;
    out.push({ title: title.slice(0, 140), url: url, site: hostOfUrl(url), snippet: '' });
  }
  return out;
}

function bingTarget(raw) {
  var url = unescapeHtml(raw);
  var m = url.match(/[?&]u=a1([^&]+)/);
  if (m) {
    try {
      var b = decodeURIComponent(m[1]).replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      var decoded = Utilities.newBlob(Utilities.base64Decode(b)).getDataAsString();
      if (/^https?:\/\//i.test(decoded)) return decoded;
    } catch (e) {}
  }
  return url;
}

function duckTarget(raw) {
  var url = unescapeHtml(raw);
  var m = url.match(/[?&]uddg=([^&]+)/);
  if (m) {
    try { return decodeURIComponent(m[1]); } catch (e) {}
  }
  return url.indexOf('//') === 0 ? 'https:' + url : url;
}

function cleanText(html) {
  return unescapeHtml(String(html || '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}

function unescapeHtml(value) {
  return String(value || '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, function (m, hex) {
      try { return String.fromCodePoint(parseInt(hex, 16)); } catch (e) { return ' '; }
    })
    .replace(/&#(\d+);/g, function (m, dec) {
      try { return String.fromCodePoint(parseInt(dec, 10)); } catch (e) { return ' '; }
    })
    .replace(/&amp;/g, '&');
}

/* -------------------------------------------------------------------- css */

/**
 * Swap every external stylesheet for an inline <style>. Pages served through
 * srcdoc lose their styling otherwise (opaque origin, referrer rules, CSP),
 * which is what made proxied pages render as plain white.
 */
function inlineCss(html, pageUrl, stats) {
  stats = stats || {};
  stats.sheets = stats.sheets || 0;
  var budget = 420000;
  var used = 0;
  var count = 0;

  return String(html).replace(/<link\b[^>]*>/gi, function (tag) {
    if (count >= 8 || used >= budget) return tag;
    if (!/rel\s*=\s*["']?[^"'>]*stylesheet/i.test(tag)) return tag;

    var href = attrValue(tag, 'href');
    if (!href) return tag;

    var abs = resolveUrl(pageUrl, unescapeHtml(href));
    if (!/^https?:\/\//i.test(abs)) return tag;

    var css = fetchCss(abs);
    if (!css) return tag;
    if (css.length > 220000) css = css.slice(0, 220000);

    used += css.length;
    count++;
    stats.sheets++;
    return '<style data-hx="' + escapeAttr(abs) + '">' + absolutizeCss(css, abs) + '</style>';
  });
}

function fetchCss(url) {
  try {
    var res = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: { 'User-Agent': BROWSER_UA, 'Accept': 'text/css,*/*;q=0.1' }
    });
    if (res.getResponseCode() !== 200) return '';
    var text = res.getContentText();
    return text && text.length > 20 ? text : '';
  } catch (err) {
    return '';
  }
}

function absolutizeCss(css, baseUrl) {
  return String(css).replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, function (whole, quote, target) {
    if (/^(data:|https?:|#)/i.test(target)) return whole;
    if (target.indexOf('//') === 0) return 'url(' + quote + 'https:' + target + quote + ')';
    return 'url(' + quote + collapsePath(resolveUrl(baseUrl, target)) + quote + ')';
  });
}

/** Collapse ./ and ../ segments in an absolute URL so inlined CSS reads cleanly. */
function collapsePath(url) {
  var m = String(url).match(/^([a-z][a-z0-9+.-]*:\/\/[^\/]+)(\/[^?#]*)?([?#].*)?$/i);
  if (!m || !m[2]) return url;

  var parts = m[2].split('/');
  var stack = [];
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    if (part === '..') { if (stack.length) stack.pop(); }
    else if (part === '.') continue;
    else if (part === '' && i !== parts.length - 1) continue;
    else stack.push(part);
  }
  var path = '/' + stack.join('/');
  return m[1] + path.replace(/\/{2,}/g, '/') + (m[3] || '');
}

function attrValue(tag, name) {
  var m = String(tag).match(new RegExp(name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  if (!m) return '';
  return m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : (m[4] || ''));
}

function fetchPage(url) {
  try {
    var res = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true,
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    return { ok: true, code: res.getResponseCode(), body: res.getContentText() };
  } catch (err) {
    return { ok: false, error: 'Could not reach ' + hostOfUrl(url) + '.' };
  }
}

/* -------------------------------------------------------------- utilities */

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
