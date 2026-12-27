// Every word, topic, dare and question that is only text. The browser and the server both read this file.
// To add more, put another entry between the bars. Each occasion adds its own on top of "all".
globalThis.BANK = (() => {
  const w = (s) => s.split("|"), rows = (s) => s.trim().split("\n").map((l) => l.trim().split("|"));
  return {
    // ---------- words to act, draw, describe and guess ----------
    words: {
      xmas: w("Santa|Rudolph|Snowman|Mistletoe|Christmas tree|Elf|Wrapping paper|Stocking|Chimney|Sleigh|Gingerbread man|Fairy lights|Christmas carol|Reindeer|Candy cane|The Grinch|Star of Bethlehem|Nativity play|Turkey|Santa's beard|Advent calendar|Snowball fight|Christmas jumper|Bells|Three wise men|Shepherd|North Pole|Secret Santa|Christmas dinner|Angel|Bauble|Christmas cracker|Opening presents|Midnight mass|Travelling upcountry|Tinsel|Frosty|Christmas card|Leftovers|Asleep after lunch|Naughty list|Santa's workshop|Mince pie|Hot chocolate|Ice skates|Snow globe|Wreath|Candle|Choir|Drummer boy|Toy train|Teddy bear|Milk and biscuits|Carol singers|Stuck in the chimney|Letter to Santa|Untangling the lights|Boxing Day|Christmas pudding|Manger|Camel|Socks as a present|Last-minute shopping|Hiding the presents|Robin|Icicle|Sledge|Snow angel|Christmas Eve|Mrs Claus|Elf hat|Jingle bells|Home Alone|Burnt dinner|Family photo|Christmas goat|Scarf|Mittens|Ribbon|Peeking at presents|Christmas lights on a house|Christmas stocking full of coins|Reindeer food|Christmas ham|Roast potatoes|Gravy|Paper crown|Christmas pyjamas|Snowflake|Snowplough|Hot water bottle|Woolly hat|Fireplace|Santa's sack|Santa's boots|Rooftop landing|Flying reindeer|Shopping list|Gift receipt|Gift voucher|Christmas market|Christmas concert|Forgetting the batteries|Wrapping a football|Writing Christmas cards|Decorating the tree|Baking biscuits|Eating too much|Playing charades|Falling asleep on the sofa|Fighting over the last potato|Visiting grandma|New bicycle|Doll's house|Toy car|Nutcracker|Christmas wreath on the door|Partridge in a pear tree|Five gold rings|Bethlehem|Church bells|Donkey ride|Baby in a manger|King Herod|Frankincense|Christmas goose|Cinnamon|Marshmallow|Candle lit dinner|Tree falling over|Cat in the Christmas tree|Santa in shorts|Christmas at the beach|Slaughtering the goat|Bus full of luggage|New Christmas clothes|Matching outfits|Blizzard|Igloo|Penguin in a scarf"),
      ny: w("Fireworks|Countdown|Midnight|Resolution|Calendar|Party popper|Party hat|Going to the gym|Confetti|Auld Lang Syne|New diary|Staying up late|Big hug|Sparkler|Alarm clock|Group photo|Dance floor|First sunrise|Making a wish|Giving up sugar|Phone with no network|Clock tower|Traffic jam|Street party|Falling asleep early|Cheering crowd|Glitter|Balloon drop|Video call|Text at midnight|Lucky charm|Toast|Taxi home|DJ|Karaoke|Learning to swim|Saving money|Waking up early|Drinking more water|Time machine|Crystal ball|Fresh start|Loud music|Barbecue|Bonfire|Tired feet|Yawning|Lost keys|Cleaning up|Leap year|Champagne cork|Counting backwards|Midnight kiss|Kissing the year goodbye|New shoes|Clean bedroom|Reading more books|Eating more vegetables|Running every morning|Forgetting a resolution|Wall calendar|Hourglass|Stopwatch|Big Ben|Times Square|Church overnight service|Firecracker|Smoke in the sky|Barking dog|Neighbours complaining|Glow stick|Party playlist|Sparkly dress|Bow tie|Selfie at midnight|Sleeping in|Leftover snacks|Broken alarm|Long distance call|Shooting star|Full moon|Early morning mist|Planting a tree|New haircut|Learning the guitar|Piggy bank|School fees in January|Empty wallet|Back to school|Goodbye speech"),
      bday: w("Birthday cake|Candles|Balloon|Piñata|Party bag|Surprise party|Musical chairs|Happy birthday song|Clown|Bouncy castle|Making a wish|Wrapping paper|Birthday card|Face painting|Magic show|Getting older|Ice cream|Goody bag|Twins|Baby photo|Dance floor|Party hat|Unwrapping a gift|Icing|Pass the parcel|Hide and seek|Treasure hunt|Pin the tail on the donkey|Popcorn|Water balloon|Bubbles|Superhero costume|Princess|Pirate|Cupcake|Sweets|Paper plates|Blowing a whistle|Forgetting a birthday|Grey hair|Birthday crown|Lemonade|Streamers|Photo booth|Crying toddler|Second slice|Birthday bumps|Sleepover|Slide|Trampoline|Birthday boy|Birthday girl|Three layer cake|Chocolate fountain|Cake in the face|Candle that will not blow out|Birthday song in Swahili|Water poured on the birthday person|Party invitation|Guest list|Sack race|Egg and spoon race|Tug of war|Balloon animal|Juggler|Puppet show|Magic wand|Rabbit in a hat|Costume party|Cowboy|Fairy|Dinosaur costume|Jelly|Sausage rolls|Crisps|Straw|Paper cup|Gift bow|Shaking a present|Huge box with a tiny gift|Badge|Birthday breakfast in bed|Growing taller|Losing a tooth|First birthday|Turning eighteen|Turning one hundred|Party bus|Swimming party|Sugar rush"),
      animals: w("Elephant|Giraffe|Penguin|Kangaroo|Crocodile|Octopus|Chicken|Goat|Gorilla|Flamingo|Snail|Shark|Hippo|Cheetah|Owl|Butterfly|Donkey|Meerkat|Tortoise|Bat|Peacock|Hyena|Crab|Camel|Sloth|Dolphin|Mosquito|Warthog|Ostrich|Chameleon|Lion|Zebra|Rhino|Buffalo|Leopard|Baboon|Monkey|Snake|Frog|Duck|Turkey|Cow|Sheep|Pig|Horse|Rabbit|Mouse|Cat|Dog|Parrot|Eagle|Vulture|Spider|Scorpion|Bee|Ant|Cockroach|Grasshopper|Caterpillar|Ladybird|Worm|Jellyfish|Starfish|Lobster|Whale|Seal|Walrus|Polar bear|Panda|Koala|Tiger|Wolf|Fox|Hedgehog|Squirrel|Beaver|Skunk|Porcupine|Lizard|Gecko|Seahorse|Swan|Pelican|Woodpecker|Llama|Moose|Wild dog|Mongoose|Guinea fowl|Tilapia|Lioness|Bull|Calf|Rooster|Hen|Chick|Goose|Turtle|Hamster|Guinea pig|Rat|Mole|Otter|Badger|Raccoon|Deer|Antelope|Gazelle|Wildebeest|Impala|Dik-dik|Eland|Giant tortoise|Aardvark|Armadillo|Anteater|Pangolin|Honey badger|Jackal|Coyote|Lynx|Jaguar|Panther|Black mamba|Python|Cobra|Puff adder|Monitor lizard|Komodo dragon|Alligator|Toad|Tadpole|Newt|Salmon|Tuna|Goldfish|Clownfish|Swordfish|Stingray|Eel|Pufferfish|Hammerhead shark|Squid|Prawn|Oyster|Sea urchin|Orca|Manatee|Narwhal|Puffin|Seagull|Crow|Pigeon|Dove|Sparrow|Hummingbird|Kingfisher|Toucan|Stork|Crane|Marabou stork|Secretary bird|Weaver bird|Hornbill|Emu|Kiwi|Moth|Dragonfly|Firefly|Fly|Wasp|Termite|Beetle|Dung beetle|Centipede|Millipede|Praying mantis|Stick insect|Tick|Flea|Leech|Slug|Tarantula|Orangutan|Chimpanzee|Lemur|Colobus monkey|Bush baby|Wombat|Platypus|Tasmanian devil|Yak|Alpaca|Mule|Bison|Reindeer|Mammoth|T. rex|Dodo|Unicorn|Dragon"),
      kenya: w("Matatu|Boda boda|Nyama choma|Mount Kenya|M-Pesa|Ugali|Maasai Mara|Eliud Kipchoge|Chapati|Nairobi traffic|Lupita Nyong'o|Sukuma wiki|Safari Rally|Mandazi|Fort Jesus|Wangari Maathai|Kitenge|Conductor|Mama mboga|Harambee Stars|The SGR train|Lamu donkey|Tea farm|Mutura|Githeri|Diani beach|Wildebeest migration|Shujaa rugby|Smokie pasua|Power cut|Pilau|Samosa|Chips mayai|Mukimo|Omena|Uji|Madafu|Jiko|Sufuria|Kiondo|Shuka|Tuk-tuk|Kibanda|Duka|Posta|Uhuru Park|KICC|Giraffe Centre|Nairobi National Park|Lake Nakuru|Lake Victoria|Hell's Gate|Rift Valley|Mombasa ferry|Dhow|Thika Road|Expressway|Gikomba|Maasai market|Faith Kipyegon|David Rudisha|Kipchoge Keino|Kenya Airways|Boarding school|KCSE results|Harambee|Chama|Ruracio|Hair salon|Sunday best|Jua kali|Water tank|Mosquito net|Roast maize|Sugarcane|Mango with chilli|Passion fruit|Avocado seller|Kachumbari|Bodaboda helmet|Kinyozi|Village rooster|Milking the cow|Shamba|Charcoal|Rainy season|Muddy road|Flat tyre|Full matatu|Mount Longonot|Mount Elgon|Aberdare Range|Amboseli|Tsavo|Samburu|Lake Naivasha|Lake Turkana|Lake Bogoria|Lake Baringo|Watamu|Malindi|Lamu|Kilifi|Kisumu|Eldoret|Nakuru|Naivasha|Nyeri|Meru|Machakos|Kitale|Kericho|Kakamega Forest|Karura Forest|Thomson's Falls|Uhuru Gardens|Nairobi Railway Museum|Bomas of Kenya|Village Market|Westlands|Eastleigh|River Road|Moi Avenue|Kasarani Stadium|Nyayo Stadium|Gor Mahia|AFC Leopards|Mashujaa Day|Jamhuri Day|Madaraka Day|Kenyan flag|National anthem|Matatu graffiti|Loud matatu music|Stage tout|Speed bump|Police roadblock|Potholes|Petrol station|Boda boda in the rain|Sleeping passenger|Bus to upcountry|Nairobi Expressway toll|JKIA|Wilson Airport|Mandazi and tea|Chai|Mahamri|Viazi karai|Bhajia|Biryani|Kebab|Chips and sausage|Tilapia and ugali|Matumbo|Kienyeji chicken|Managu|Terere|Beans and rice|Muthokoi|Arrowroot|Sweet potato|Cassava|Groundnuts|Macadamia nuts|Coconut|Tamarind juice|Sugarcane juice|Fermented milk|Tea picking|Coffee farm|Flower farm|Maize harvest|Cattle auction|Chicken on a bus|Goat on a motorbike|Maasai jump|Isukuti dance|Beaded necklace|Akala sandals|Leso|Headscarf|Church fundraiser|Wedding convoy|Village elder|Watchman|Shoe shiner|Newspaper seller|Hawker|Water vendor|Plumber who never comes|Tailor|Mitumba|Cyber cafe|School assembly|School bus|Prep time|Visiting day|Metal box for school|Homemade football"),
      screen: w("The Lion King|Frozen|Spider-Man|Black Panther|Titanic|Harry Potter|Shrek|Moana|Home Alone|Batman|Mr Bean|Toy Story|Finding Nemo|SpongeBob|Tom and Jerry|Jurassic Park|Star Wars|Minions|Mickey Mouse|Kung Fu Panda|James Bond|Barbie|Encanto|The Incredibles|Paddington|Superman|Tarzan|Aladdin|Cinderella|Pinocchio|Coco|Cars|Up|Ratatouille|Madagascar|Ice Age|Trolls|Sing|Zootopia|Peppa Pig|Scooby-Doo|Bugs Bunny|Popeye|Winnie the Pooh|Snow White|Sleeping Beauty|The Little Mermaid|Beauty and the Beast|Mulan|Peter Pan|Alice in Wonderland|Matilda|Mary Poppins|The Wizard of Oz|King Kong|Godzilla|Transformers|Iron Man|The Hulk|Wonder Woman|Captain America|Thor|Rocky|The Karate Kid|Top Gun|Mission: Impossible|Pirates of the Caribbean|Indiana Jones|Back to the Future|Ghostbusters|Men in Black|Jumanji|The Matrix|Avatar|Pokemon|Super Mario|Sonic the Hedgehog|Pac-Man|Minecraft|Angry Birds|Garfield|The Smurfs|The Simpsons|Dora the Explorer|Bluey|PAW Patrol|Inside Out|Monsters, Inc.|Puss in Boots|Sarafina!|The Jungle Book|Bambi|Dumbo|Hercules|Pocahontas|Tangled|Brave|Big Hero 6|Wreck-It Ralph|A Bug's Life|WALL-E|Luca|Turning Red|Soul|Elemental|Onward|The Good Dinosaur|Lightyear|Raya and the Last Dragon|Wish|Despicable Me|The Secret Life of Pets|How to Train Your Dragon|The Boss Baby|Hotel Transylvania|The Lego Movie|Chicken Run|Wallace and Gromit|Shaun the Sheep|Happy Feet|Rio|Robots|Bee Movie|Shark Tale|The Croods|Captain Underpants|Megamind|Cloudy with a Chance of Meatballs|The Polar Express|Elf|The Grinch|Night at the Museum|Honey, I Shrunk the Kids|E.T.|Jaws|The Lord of the Rings|The Hobbit|The Hunger Games|Charlie and the Chocolate Factory|The BFG|The Cat in the Hat|The Chronicles of Narnia|Oliver Twist|Annie|The Sound of Music|Grease|Dirty Dancing|High School Musical|The Greatest Showman|Wicked|Cats|School of Rock|Sister Act|Coming to America|Rush Hour|Fast and Furious|Cool Runnings|Bend It Like Beckham|Space Jam|Ant-Man|Doctor Strange|Aquaman|Guardians of the Galaxy|The Avengers|Deadpool|Catwoman|The Joker|Robin Hood|Zorro|Sherlock Holmes|Doctor Who|Mrs Doubtfire|Stuart Little|Babe|Beethoven the dog|Free Willy|Casper the Friendly Ghost|The Addams Family|The Mummy|Gladiator|Queen of Katwe|The Boy Who Harnessed the Wind|The Woman King|Nairobi Half Life|Supa Modo|Teletubbies|Sesame Street|The Muppets|Thomas the Tank Engine|Bob the Builder|Postman Pat|Fireman Sam|Pingu|Ben 10|Teenage Mutant Ninja Turtles|Power Rangers|The Flintstones|The Jetsons|Looney Tunes|Road Runner|Donald Duck|Goofy|Phineas and Ferb|Avatar: The Last Airbender|Dragon Ball|Naruto"),
      doing: w("Brushing teeth|Taking a selfie|Changing a nappy|Learning to drive|Washing the dog|Flying a kite|Playing the drums|Walking a tightrope|Milking a cow|Lifting weights|Eating spaghetti|Threading a needle|Catching a fish|Playing goalkeeper|Rowing a boat|Hanging laundry|Chopping onions|Looking for Wi-Fi|Missing the bus|Riding a horse|Pushing a car|Sneezing|Ironing a shirt|Ice skating|Being stuck in a lift|Swatting a fly|Conducting an orchestra|Sleepwalking|Arm wrestling|Boiling an egg|Washing clothes by hand|Haggling at the market|Dancing at a wedding|Marking homework|Eating a very hot samosa|Sleeping on a bus|Chasing a goat|Fetching water|Planting maize|Singing in the choir|Cheering a goal|Sweeping the compound|Fixing a car|Cutting hair|Waiting in a long queue|Falling off a chair|Stepping on a toy|Hiding from a bee|Opening a stuck jar|Carrying too many bags|Putting on tight jeans|Blowing up a balloon|Giving a speech|Being chased by a dog|Trying not to laugh|Walking in high heels|Losing your phone|Finding money|Taking a cold shower|Waking up late|Tying a tie|Painting a wall|Climbing a tree|Playing chess|Bowling|Skipping rope|Surfing|Skiing|Boxing|Playing golf|Taking a penalty|Playing tennis|Doing yoga|Juggling|Rocking a baby|Feeding ducks|Building a tent|Lighting a fire|Making chapati|Peeling a banana|Drinking hot tea|Eating something sour|Brushing long hair|Putting in earrings|Trimming a hedge|Reading a scary book|Watching a sad film|Dropping a plate|Getting an injection|Parking a big car|Mowing the lawn|Vacuuming the carpet|Washing the dishes|Making the bed|Folding a fitted sheet|Taking out the rubbish|Changing a light bulb|Unblocking a sink|Moving a sofa|Assembling furniture|Reading a map|Getting lost|Hitchhiking|Waving goodbye|Rushing for a flight|Packing a suitcase|Going through airport security|Being seasick|Snorkelling|Scuba diving|Building a sandcastle|Getting sunburnt|Putting on sun cream|Diving into a pool|Doing a belly flop|Drowning in homework|Falling asleep in class|Raising your hand|Cheating in a test|Sharpening a pencil|Rubbing out a mistake|Doing a handstand|Doing a cartwheel|Hula hooping|Playing hopscotch|Climbing a rope|Skydiving|Bungee jumping|Rock climbing|Running a marathon|Winning a race|Lifting a trophy|Being sent off|Scoring an own goal|Bowling a strike|Throwing a javelin|Shooting an arrow|Fencing|Karate chop|Sumo wrestling|Playing table tennis|Playing the piano|Playing the violin|Playing the trumpet|Being a DJ|Singing karaoke badly|Forgetting the words|Ballet dancing|Tap dancing|Breakdancing|Line dancing|Taking a bow|Doing a magic trick|Walking against the wind|Holding an umbrella in a storm|Slipping on ice|Shivering|Sweating|Fanning yourself|Drinking from a coconut|Eating a mango|Eating corn on the cob|Eating a huge burger|Slurping noodles|Using chopsticks|Tossing a pancake|Kneading dough|Grating cheese|Cracking an egg|Tasting bad food|Burning your tongue|Hiccuping|Yawning|Scratching your back|Pulling out a splinter|Stubbing your toe|Popping a pimple|Shaving|Putting on lipstick|Plaiting hair|Flossing|Using mouthwash|Snoring|Having a nightmare|Counting sheep|Texting while walking|Taking a phone call in the wind|Typing with one finger|Forgetting a password|Being on mute|Holding in a sneeze|Sneaking in late|Listening at a door|Peeping through a keyhole|Picking a lock|Digging a hole|Finding treasure|Riding a camel|Riding a rollercoaster|Driving a tractor|Milking a goat|Plucking a chicken|Collecting eggs|Holding a snake|Running from a rhino|Walking a big dog|Bathing a cat|Proposing marriage|Throwing a bouquet|Changing a tyre|Losing an argument|Laughing until you cry"),
      things: w("Umbrella|Ladder|Toothbrush|Scissors|Mirror|Pillow|Blender|Television|Washing machine|Microwave|Bicycle|Helicopter|Submarine|Rocket|Tractor|Ambulance|Fire engine|Wheelbarrow|Lawnmower|Hammer|Screwdriver|Paintbrush|Torch|Candle|Matches|Telescope|Camera|Microphone|Headphones|Guitar|Piano|Trumpet|Violin|Whistle|Robot|Calculator|Backpack|Wallet|Sunglasses|Wristwatch|Crown|Necklace|High heels|Slippers|Raincoat|Swimming costume|Wig|False teeth|Glue|Stapler|Balloon|Kite|Yo-yo|Skateboard|Trampoline|Swing|See-saw|Tent|Hammock|Bridge|Lighthouse|Castle|Pyramid|Windmill|Volcano|Rainbow|Tornado|Lightning|Waterfall|Desert|Island|Moon|Traffic light|Zebra crossing|Escalator|Lift|Parachute|Anchor|Treasure chest|Magnet|Mousetrap|Toilet roll|Shopping trolley|Vending machine|Fridge|Ceiling fan|Doorbell|Remote control|Power bank|Pancake|Watermelon|Pineapple|Popcorn|Pizza|Hot dog|Ice cream cone|Chewing gum|Bucket|Mop|Broom|Dustbin|Sponge|Soap|Shampoo|Towel|Bathtub|Shower|Hairdryer|Comb|Razor|Nail clipper|Lipstick|Perfume|Plaster|Thermometer|Stethoscope|Crutches|Wheelchair|Spoon|Fork|Knife|Chopsticks|Teapot|Mug|Bottle opener|Tin opener|Cheese grater|Rolling pin|Frying pan|Toaster|Oven|Kettle|Lunch box|Clothes peg|Coat hanger|Iron|Sewing machine|Needle and thread|Zip|Button|Shoelace|Belt|Handbag|Suitcase|Passport|Key|Padlock|Door handle|Curtain|Carpet|Rocking chair|Bunk bed|Mattress|Bookshelf|Lamp|Light bulb|Plug|Extension cable|Laptop|Keyboard|Computer mouse|Printer|Radio|Loudspeaker|Drum|Saxophone|Harmonica|Flute|Accordion|Harp|Xylophone|Dice|Playing cards|Jigsaw puzzle|Chess board|Football|Tennis racket|Boxing gloves|Golf club|Fishing rod|Bow and arrow|Dumbbell|Roller skates|Scooter|Motorbike|Bus|Train|Aeroplane|Hot air balloon|Canoe|Cruise ship|Speedboat|Digger|Crane lifting a car|Steering wheel|Seat belt|Tyre|Number plate|Petrol pump|Parking meter|Street light|Bus stop|Bench|Fountain|Statue|Postbox|Envelope|Stamp|Newspaper|Dictionary|Ruler|Pencil|Rubber stamp|Paper clip|Sticky tape|Blackboard|Globe|Microscope|Skeleton|Satellite|Spaceship|Comet|Snowflake|Cactus|Sunflower|Mushroom|Coconut tree|Bird's nest|Spider's web|Beehive|Dog kennel|Fish tank|Saddle|Axe|Saw|Drill|Spanner|Nail|Rope|Chain|Wheel|Brick|Fence|Gate|Well|Scarecrow|Haystack|Egg box|Birthday card|Trophy|Medal|Flag|Whoopee cushion|Magic lamp|Flying carpet"),
    },
    // ---------- topics for the bomb and Letter Lock. ----------
    cats: {
      xmas: w("Christmas songs|Things on a Christmas tree|Presents nobody wants|Things Santa carries|Things in a nativity play|Reasons to be on the naughty list|Things that are red|Christmas food|Christmas films|Things that jingle or ring|Things you do on Christmas morning|Things in Santa's workshop|People you buy presents for|Things made of snow or ice|Presents you can wear|Presents for a grandparent|Things that light up|Words in Christmas songs|Things that go wrong at Christmas|Things in a cracker or stocking|Jobs for an elf|Things you wrap|Reasons Santa is late|Things you do on a family holiday|Green things"),
      ny: w("New Year's resolutions|Things that sparkle|Things that happened this year|Things that go bang|Countries you want to visit|Things to do before midnight|Party snacks|Dance songs|Things you want to learn|Bad habits|Things with a clock|Excuses to stay up late|People you would hug at midnight|Things that are over too soon|Things you do at the gym|Things you will buy next year|Months and days|Things in the night sky|Loud things|Things you forgot to do this year"),
      bday: w("Party games|Things on a birthday cake|Birthday presents|Things that pop|Things you do at a party|Cake flavours|Party food|Party costumes|Things in a party bag|Things you blow|Things that are sweet|Things a clown has|Songs you dance to|Things you do when you turn 18|Presents that cost nothing|Drinks|Things with candles|Reasons to cry at a party|Things that make kids scream|Things that are round"),
      all: w("Animals with four legs|Things in a kitchen|Countries in Africa|Fruits|Football teams|Things that are green|Cartoon characters|Things in a handbag|Excuses for being late|Things that smell bad|Singers|Things that fly|Sports|Things in a school bag|Jobs|Things you shout at a football match|Pizza toppings|Things you find at the beach|Things grandparents say|Noises animals make|Things that need batteries|Car brands|Things that are cold|Boys' names|Girls' names|Films|Things you cannot do underwater|Body parts|Vegetables|Things you lose all the time|Animals that lay eggs|Farm animals|Sea creatures|Birds|Insects|Animals with stripes or spots|Dangerous animals|Pets|Countries in Europe|Countries in Asia|Capital cities|Towns in Kenya|Rivers, lakes and seas|Islands|Languages|Things in a bathroom|Things in a bedroom|Things in a living room|Things in a garage|Things in a garden|Things in a classroom|Things in a hospital|Things in a supermarket|Things in a church|Things in an office|Things at an airport|Things at a wedding|Things in a fridge|Things you eat with your hands|Things you eat with a spoon|Breakfast foods|Snacks|Soups and stews|Things you put on bread|Spices and flavours|Sweets and chocolate|Fast food|Hot drinks and cold drinks|Things made of milk|Things you barbecue|Things made of wood|Things made of metal|Things made of glass|Things made of paper|Things made of plastic|Things that are soft|Things that are sharp|Things that are sticky|Things that are heavy|Things that are tiny|Things that are hot|Things that are yellow|Things that are blue|Things that are black|Things that are white|Things that are square|Things that are long|Things that are loud|Things that are slow|Things that are fast|Things that are expensive|Things that are free|Things that break easily|Things that bounce|Things that spin|Things that melt|Things that float|Things that sink|Things that open and close|Things with wheels|Things with buttons|Things with teeth|Things with a tail|Things with wings|Things with a screen|Things with a handle|Things with holes|Things with a lid|Things you wear on your head|Things you wear on your feet|Jewellery and accessories|Clothes|Things you plug in|Things you sit on|Things you climb|Things you kick|Things you throw|Things you catch|Things you push|Things you pull|Things you cut|Things you fold|Things you wash|Things you hide|Things you collect|Things you borrow|Things you count|Things you share|Things you read|Things you write with|Musical instruments|Bands and groups|Songs everyone knows|Dance moves|TV shows|Superheroes|Villains|Disney characters|Characters in books|Fairy tales|Famous women|Famous men|Famous Kenyans|Footballers|Athletes|Things in a gym|Things you do with a ball|Olympic sports|Board games and card games|Playground games|Video games|Apps on your phone|Websites|Things you do on your phone|Things you do before bed|Things you do in the morning|Things you do when you are bored|Things you do when it rains|Things you do in the shower|Things you do on a long journey|Things you do in secret|Things that make you laugh|Things that make you cry|Things that scare people|Things that annoy people|Things that make you itch|Things that wake you up|Things teachers say|Things parents say|Things kids ask for|Things a baby does|Things you say to a dog|Things you say on the phone|Things people say when they are angry|Ways to say hello or goodbye|Compliments|Polite insults|Nicknames|Pet names|School subjects|Shops and businesses|Shop names|Ways to travel|Parts of a car|Things a mechanic says|Tools|Things a doctor uses|Things in a first aid kit|Illnesses|Feelings|Things in space|Weather|Natural disasters|Trees and flowers|Things that grow|Things in a forest|Things in the sea|Things in the sky|Things on a safari|Things you pack for a holiday|Things you take camping|Things you lend and never get back|Things you find under a sofa|Things in a drawer|Things that come in pairs|Things that come in a box|Things that come in a bottle|Things that come in a tin|Things you do with your mouth|Things you do with your feet|Words that rhyme with cat|Words that rhyme with day|Words that start with S|Words with double letters|Five letter words|Things a king or queen owns|Things a pirate says or has|Things a robot would say|Things a ghost would do|Things aliens would find strange|Things you would do with a million|Things you would take to a desert island|Reasons to call the police|Reasons to leave a party|Bad things to say on a first date|Bad gifts|Things you should never microwave|Things you should never say to your boss|Things you only do on holiday|Things that are always late|Things your phone is full of"),
    },
    // ---------- "Name three..." ----------
    threes: {
      xmas: w("Christmas songs|reindeer|things you hang on a tree|people you buy presents for|things that are red and green|things Santa says|presents you got as a child|things on the Christmas table|characters in the nativity story|Christmas films|things you do on Boxing Day|things made of snow|words for how full you are after lunch|things that ring|excuses Santa gives for being late|places to hide a present|things that smell like Christmas|terrible presents|jobs elves do|things that light up"),
      ny: w("resolutions|things you did this year|things you do at midnight|months with 31 days|people you will call tomorrow|things that go bang|things you will never do again|songs people dance to|things you want next year|places you want to visit|things you are proud of|things that glitter|bad habits|good habits|things you learned this year"),
      bday: w("cake flavours|party games|things you wish for|things that go in a party bag|people older than you in this room|party foods|things that pop|birthday presents|things you can blow|songs for dancing|costumes|drinks for a party|people with a birthday this month|things you could do when you were five|things you are too old for"),
      all: w("things you do before bed|animals that swim|yellow things|cities in Kenya|things in your pocket|superheroes|words that rhyme with cat|things with wheels|ice cream flavours|excuses for not doing homework|things you should never lick|dance moves|people in this room|things that make you sneeze|breakfast foods|round things|things you say to a dog|musical instruments|things in the sky|languages|things that are sticky|ways to say hello|sea creatures|famous footballers|things that make noise at night|things a baby does|things you can break|board games|wild animals|things you do with your hands|words that rhyme with tea|words that rhyme with moon|animals smaller than a cat|animals taller than you|things colder than ice cream|green foods|crunchy foods|foods you hate|things that cost less than a soda|things that take one minute|things that take a whole day|reasons to be late|reasons to stay in bed|things you find in a car|things you find in a bin|things grandma always says|things teachers say|things you shout when you win|things you shout when you lose|things you do when nobody is looking|countries that start with a vowel|African countries|flags with red in them|rivers|famous singers|cartoon animals|cartoon villains|films with animals|songs you know all the words to|sports without a ball|sports with a net|things you can throw|things you can fold|things with a tail|things with buttons|things that melt|things that spin|things you plug in|things you can hear right now|things you can see from here|things in the kitchen|things in the bathroom|parts of a bicycle|parts of your face|bones or body parts below the knee|things you wear once a year|things you wear in the rain|things that start with B|things that start with M|things that end in Y|words with three letters|words you say when you stub your toe|smelly things|tiny things|very loud things|very slow things|things that are always broken|things you borrow and forget|jobs with a uniform|jobs that start early|jobs you would be terrible at|apps on your phone|people you know called John or Mary|things you bring to a picnic|pizza toppings|fruits with seeds|vegetables under the ground|things that grow on trees|things a farmer owns|things a pirate has|things a robot says|things you ask the internet|things you do on a bus|things you do in a queue|things that make you happy|things you can do with one hand|things in a school bag|things you can balance on your head|things that come in twos|things with stripes|things with spots|things that are purple|things that are orange|things that are pink|soft things|sharp things|heavy things|shiny things|things that smell nice|things you can stack|things you can roll|things you can peel|things you squeeze|things you pour|things you can spill|things you light|things you lock|things you wind or twist|things you tie|things you sit on that are not chairs|things you would find in a cave|things in a jungle|things in a desert|things at the bottom of the sea|things in outer space|things at a zoo|things at a wedding|things in a hospital|things in a police station|things on a farm|things at a football match|things at the hairdresser|things on a menu|spicy foods|sour foods|foods that are white|foods you eat with your fingers|things you put in tea or coffee|soups or stews|things you put on bread|foods that start with P|foods that start with C|animals that start with S|animals that start with G|animals with horns|animals that jump|animals that sleep in the day|animals you would not want as a pet|birds that cannot fly|insects that bite or sting|baby animals|noises a car makes|things that beep|sounds you hear in the morning|things you hear at the market|ways to cook an egg|ways to get to school or work|ways to say sorry|ways to say no politely|ways to wake somebody up|things that go up and down|things that open|things that are never on time|things that are free|things that grow|things you need for camping|things you need to bake a cake|things you need to paint a picture|games you can play with a ball|games you can play with no equipment|water sports|things a referee does|things a superhero can do|things a ghost says or does|things a witch owns|things a detective needs|things a clown wears|things an astronaut misses|fairy tale characters|famous bridges, towers or buildings|countries in Asia|countries in Europe|capital cities|islands|mountains|things on a map|shapes|things you measure|school subjects|things you can write with|words that rhyme with bed|words that rhyme with fish|words that start with Z|four letter words that are polite|names that start with J|names that start with A|things you say to a baby|things you say when you are full|things you say on the phone|compliments for a cook|excuses for a bad smell|things you would save from a fire|things you would never sell|things that are hard to clean|things kids are better at than adults|things that used to be cheaper"),
    },
    // ---------- "Who is most likely to..." ----------
    points: {
      xmas: w("shake every present before opening it|fall asleep straight after lunch|eat Santa's biscuits|sing carols the loudest|still believe they are getting a pony|wrap presents the worst|wrap a gift ten minutes before giving it|wear the Santa hat until January|open somebody else's gift by accident|be on the naughty list and proud of it|cry at a Christmas film|get stuck in a chimney|give away something they got last year|eat the most at Christmas dinner|get caught peeking at the presents|knock over the Christmas tree|start decorating in October|make the best elf|ask for the receipt|argue about how to cook the meat"),
      ny: w("break their resolution by breakfast|fall asleep before midnight|cry at the countdown|say 'see you next year' five times|miss midnight in the bathroom|still write the old year in March|start the group hug|be dancing at four in the morning|join a gym and go once|text everybody they know at midnight|scream at the fireworks|have a five-year plan|lose their shoes at the party|become a new person for three days|sleep through the first of January"),
      bday: w("take the biggest slice of cake|blow out somebody else's candles|cry when everyone sings|start the dance floor|forget the present at home|lie about their age|plan their own surprise party|fall off the bouncy castle|eat the icing before the cake is cut|invite somebody nobody knows|stay until the very end|take a hundred photos|ruin the surprise|win every party game|still want a clown at forty"),
      all: w("survive a zombie attack|laugh at the wrong moment|become famous by accident|get lost with the map open|eat the last piece and say nothing|talk to a stranger for an hour|win an argument with a teacher|adopt ten cats|be late to their own wedding|sleep through an earthquake|forget why they walked into a room|become president|dance when nobody else is|hide snacks from the family|text the wrong person|cry at a cartoon|take forty selfies before breakfast|get chased by a goose|give the best hugs|go to space|survive a week without their phone|argue with a matatu conductor and win|fall asleep at a party|start a business that actually works|forget somebody's birthday|keep arguing after being proven wrong|break the family WhatsApp group|say they are on the way while still at home|go viral for the wrong reason|lose an argument to a child|be caught talking to themselves|cook something that surprises everyone|cry and deny it|get locked out of the house|laugh at their own joke before finishing it|trip over nothing|win the lottery and lose the ticket|befriend a wild animal|start a fight over a board game|read the last page first|eat food off the floor|wear two different shoes|talk in their sleep|know everybody in town|get a ridiculous tattoo|sing in the shower the loudest|be a secret spy|run a marathon with no training|fall for a prank|plan the perfect prank|spend everything on payday|have a hundred unread messages|reply 'ok' to a long message|be scared of a tiny insect|jump into a pool with their clothes on|get banned from a restaurant|marry somebody famous|live to be a hundred|move to another country|forget their own phone number|be the first to eat at a buffet|be the last to leave|clean when they are angry|steal the blanket|burn water|tell a secret by accident|start a dance craze|win a cooking show|get kicked out of a library|fall asleep in a film they chose|cheat at cards|make friends with the waiter|be a great teacher|become a stunt driver|write a book about this family|cry over spilled food|take the longest to get ready|bring a snack to a snack party|be on time, for once|have the messiest room|give the best advice and ignore it themselves|hold a grudge over a game|scream the loudest on a rollercoaster|say 'one last game' ten times|cause the next power cut|become a millionaire and tell nobody|eat something without asking what it is|get lost in a supermarket|fall in love on holiday|laugh in a very serious meeting|join the wrong wedding by mistake|be friends with a robot|win a staring contest|lose a staring contest|give a stranger directions to the wrong place|be late because of a nap|pack for a holiday an hour before leaving|bring too much luggage|forget the passport|make friends on a long bus ride|snore on a plane|ask 'are we there yet?'|cry at a wedding|catch the bouquet by accident|start clapping at the wrong time|get stuck in a tree|be chased by a goat|name a chicken and refuse to eat it|talk to plants|own a zoo|become a teacher|become a comedian|become a pilot|become a famous chef|become a football coach|win a dance competition|win a medal at the Olympics|get a song stuck in everybody's head|sing the wrong words with confidence|pretend to know a song|fall asleep with the television on|watch a whole series in one night|spoil the end of a film|scream at a film that is not scary|hide behind a pillow in a scary film|be the first out in a zombie film|survive on a desert island|build a boat and forget the paddle|catch a fish with their hands|be scared of a balloon|be allergic to housework|do all the housework and mention it for a week|hide the remote control|finish the milk and put the box back|leave one biscuit in the packet|order the strangest thing on the menu|eat dessert first|put chilli on everything|cook for ten when there are three|open the fridge every ten minutes|have a snack in their bag right now|have the loudest laugh in the room|have the best handwriting|win a spelling competition|correct somebody's grammar|believe a silly rumour|start a silly rumour|keep a secret for fifty years|remember every birthday|remember something you did ten years ago|lose their glasses on their own head|lock the keys inside the car|run out of battery at the worst time|send a voice note that lasts five minutes|use twenty emojis in one message|take the longest shower|use all the hot water|try to fix something and make it worse|hug a tree|wave back at somebody who was waving at someone else|say 'you too' when the waiter says 'enjoy your meal'|walk into a glass door|sit on something wet|fall asleep on somebody's shoulder|get told off by a librarian|be mistaken for a celebrity|write a letter instead of a text|still use a paper map|live on a farm|live in a castle|wear a costume on a normal day|dress up for a trip to the shop|beat everybody at arm wrestling|cheat at hide and seek|be found last in hide and seek|be asked to turn the music down|turn a small job into a big project|save the day when it matters"),
    },
    // ---------- Showdown: [title, how to do it, seconds] ----------
    duels: {
      xmas: rows(`Best Santa laugh|Belly out, beard on, HO HO HO|12
        Reindeer race on the spot|Knees high, antlers up|15
        Get stuck in a chimney|No words, just wriggling|15
        Sing a carol like an opera star|Same carol, both at once|20
        React to a terrible present|Smile. Mean it. Fail.|15
        Wrap an invisible present|The tape is stuck to everything|20
        Be a melting snowman|Slowly. Very slowly. Gone.|15
        Be a turkey that has heard the plan|Panic, but with dignity|15
        Untangle the fairy lights|Lose your temper halfway|20`),
      ny: rows(`Be a firework|Fuse, whoosh, bang, sparkle|12
        Best midnight countdown|Ten to one with maximum drama|15
        Celebrate like you won the lottery|Do not hold back|12
        Do every exercise you know|New year, new you, twenty seconds|20
        Stay awake|Your eyes are closing. Fight it.|15
        Best speech to the whole country|My fellow citizens...|25`),
      bday: rows(`Blow out 100 candles|Slowly run out of breath|12
        Be a balloon losing air|All the way to the floor|15
        Best birthday song remix|Any style but the normal one|20
        Eat an invisible cake|It is the best cake of your life|15
        Worst magician in the world|The trick has gone wrong|20
        Act your age, times two|Everything hurts|15`),
      all: rows(`Best chicken impression|Sound and movement|12
        Staring contest|First to blink or laugh is out|30
        Walk the catwalk|Work it. Turn. Work it back.|20
        Dance off|No repeating moves|20
        Talk like a robot falling in love|Beep. Boop. Marry me.|20
        Slow-motion fight scene|Nobody touches anybody|20
        Best evil laugh|Start small, end enormous|12
        Balance on one leg, eyes closed|First foot down is out|30
        Sell the nearest object|You have to make us want it|25
        Be a goalkeeper in slow motion|The save of the century|15
        Cry like a soap opera star|Somebody left. Forever.|15
        Commentate on nothing happening|Fastest football commentator voice|20
        Rock, paper, scissors, best of three|No excuses|20
        Try to make the other one laugh|No touching|30
        Be a cat who wants dinner|It is 5 a.m.|15
        Freeze like a statue|First to move is out|30
        Longest single note|Deep breath. Go.|30
        Thumb war|Best of one. No biting.|30
        Weather report in a storm|The wind is winning|20
        Be a phone on 1% battery|Hurry. You are fading.|15
        Moonwalk|Or whatever that was|12
        Give the worst advice|With total confidence|20
        Be a very old wizard|Cast one spell|15
        Order food like you are on a date|You forgot your wallet|20
        Be a mosquito in a dark room|Find the ear|12
        Best animal nobody expected|Commit completely|12
        Rap about breakfast|It has to rhyme once|25
        Catch an invisible fish|It is bigger than you|15
        Whisper the scariest story|It is about a sock|25
        Matatu conductor at rush hour|One more seat!|15
        Eat something far too hot|Do not spit it out|12
        Win an award you did not expect|Thank everyone. Cry.|20
        Walk on the Moon|Low gravity, big steps|15
        Air guitar solo|Knees on the floor if you dare|20
        Be a washing machine|End on the spin cycle|15
        Mirror each other|First one to lose it loses|25
        Best lion roar|Shake the windows|12
        Be a baby tasting a lemon|The face says it all|12
        Walk an invisible dog|It is stronger than you|15
        Be a chef on television|The dish is a boiled egg|25
        Teach us to brush our teeth|As if nobody has ever done it|25
        Best train impression|All the way into the station|15
        Be a very bad waiter|The soup is on the floor|20
        Sing the alphabet as a love song|Look deep into our eyes|25
        Best fake sneeze|Build it up, then let go|12
        Fight an invisible octopus|It has your arm|15
        Be the world's worst spy|Everybody can see you|20
        Give a speech as a pirate|Arrr, ladies and gentlemen|20
        Put on tight trousers|There are no trousers|15
        Be a tree in a storm|Hold on to your leaves|15
        Tell a joke with a straight face|Laugh and you lose|25
        Be a shop dummy that comes alive|Slowly, when nobody looks|20
        Best grandparent impression|Back in my day...|20
        Sell us an ordinary stone|It is no ordinary stone|25
        Be a dog hearing the word walk|Pure joy|12
        Drive a car with no brakes|Downhill|15
        Be a balloon in a room of needles|Careful!|15
        Lift the heaviest weight ever|Make us believe it|15
        Best sad puppy eyes|No sound at all|12
        Pack a suitcase that will not close|Sit on it|15
        Be an alarm clock nobody can stop|Get louder|12
        Read the news about a missing sandwich|Very serious|25
        Walk through a spider's web|It is everywhere|12
        Be a football manager in the last minute|You are losing|20
        Best superhero landing|Then introduce yourself|15
        Be a tourist asking for directions|You share no language|25
        Talk like a slowed down video|Every... single... word|15
        Act out a whole film in fifteen seconds|Any film. Go!|15
        Be a cat that sees a cucumber|Shock, then dignity|12
        Hum a song, best tune wins|Let the crowd join in|20
        Be a king or queen with an itchy bottom|Stay royal|15
        Clap the best rhythm|Hands, knees, anything|15`),
    },
    dares: {
      xmas: w("Sing the first line of a carol like an opera star|Walk like a reindeer to the door and back|Do your best HO HO HO|Hum a carol until somebody guesses it|Give somebody an invisible present and sell it|Be a snowman for ten seconds. No moving|Name five reindeer in ten seconds"),
      ny: w("Count down from ten like a rocket launch|Tell us your best moment of the year in five words|Make a resolution for the person on your right|Do your best firework, with sound|Give a ten second New Year speech"),
      bday: w("Sing Happy Birthday like a robot|Give the birthday person a royal bow|Blow out an invisible candle from across the room|Do your best clown walk|Say something kind about the birthday person in rhyme"),
      all: w("Do ten star jumps|Speak in a funny accent until your next turn|Dance for ten seconds with no music|Compliment everyone in the room|Balance something on your head until your next turn|Do your best animal impression|Tell a joke. It has to get one laugh|Say the alphabet backwards from G|Walk like a crab across the room|Make the person on your left laugh|Pretend to be a news reader for ten seconds|Say a tongue twister three times fast|Do five push-ups, or your best attempt|Sing everything you say until your next turn|Do an impression of somebody in this room|Hop on one foot for fifteen seconds|Try to lick your elbow|Tell us your most embarrassing moment in one sentence|Act like a baby until your next turn|Be somebody's robot butler until your next turn|Show us your best dance move, twice|Talk without moving your lips|Hold a plank for fifteen seconds|Spin round five times and walk straight|Shake hands with everybody like a politician|Invent a handshake with the person on your right|Laugh like a villain|Keep a straight face for fifteen seconds while everyone tries to break you|Swap places with somebody without using your hands|Name ten animals in ten seconds|Say three nice things about yourself|Whistle a tune, or try|Do the slowest walk to the door and back|Call something in the room by the wrong name until your next turn|Give your best film star pose|Do your best robot dance|Make up a two line song about this room|Pretend the floor is hot for ten seconds|Speak only in questions until your next turn|Pat your head and rub your tummy for ten seconds|Act out your morning in ten seconds|Do your best impression of a teacher|Give a weather forecast for this room|Sell your left shoe to the group|Moonwalk to the nearest wall|Be a statue until somebody makes you laugh|Say your name backwards|Speak like a pirate until your next turn|Make the loudest animal noise you can|Make the quietest noise that everyone can still hear|Clap a rhythm and get everyone to copy it|Do an impression of a crying baby|Pretend you just won the World Cup|Walk across the room like a model|Walk across the room like a very old person|Talk like a sports commentator until your next turn|Name a fruit for every letter in your name|Count to ten in two languages|Touch your toes and stay there for ten seconds|Balance on one leg with your eyes closed for ten seconds|Draw a cat in the air until somebody recognises it|Tell everyone what superpower the person on your left has|Give a thank you speech to a chair|Do a dramatic faint|Do your best slow-motion run|Pretend to be a waiter and take an order|Say 'red lorry, yellow lorry' five times fast|Act like you are walking a very big dog|Give everybody a new nickname|Mime putting on a full suit of armour|Do the wave and get the whole room to join in|Sing the name of everybody in the room|Look serious while making a duck noise|Pretend to be a lift, with doors|Do an impression of a phone ringing"),
    },
    moves: w("Dance like a penguin|Dance like your dad|Only use your elbows|Dance like a robot|Swim through the music|Dance like a chicken|Slow motion!|Dance like nobody is watching|Only use your shoulders|Dance like the floor is hot|Be a wobbly jelly|Dance with a partner|Air guitar!|Dance like a giraffe|Tiny, tiny dance|Only use your knees|Dance like a grandma at a wedding|Pretend you are underwater|Dance like a cat|Marching band!|Dance with your eyes closed|Be a windmill|Dance like you are on the Moon|Shake everything|Dance like a superhero|Only use your hands|Dance on one leg|Drive a bus while dancing|Dance like a zombie|Wash the windows|Dance like a king or queen|Be a snake|Skip on the spot|Dance like a monkey|Ride a horse|Backwards dancing|Dance like you need the toilet|Jump, jump, jump|Point at everybody|Dance like it is your wedding|Dance like a flamingo|Dance like an elephant|Dance like a crab|Dance like a frog|Dance like a kangaroo|Dance like a bee|Dance like an octopus|Dance like a butterfly|Dance like a meerkat|Dance like a T. rex|Dance like a lion|Dance like a duck|Dance like a sleepy sloth|Dance like a bat|Dance like a gorilla|Dance like a worm|Dance like a spider|Dance like a horse|Dance like an owl|Dance like a peacock|Dance like a pirate|Dance like a cowboy|Dance like a ballerina|Dance like a ninja|Dance like a clown|Dance like an astronaut|Dance like a wizard|Dance like a chef|Dance like a goalkeeper|Dance like a boxer|Dance like a police officer stopping traffic|Dance like a waiter with too many plates|Dance like a farmer|Dance like a fisherman|Dance like a DJ|Dance like an opera singer|Dance like a rock star|Dance like a cheerleader|Dance like a surfer|Dance like a skier|Dance like a weightlifter|Dance like a tennis player|Dance like a swimmer|Dance like a baby|Dance like a teenager who is bored|Dance like your mum|Dance like your teacher|Dance like your neighbour|Dance like a grandpa at a wedding|Dance like a politician|Dance like a news reader|Dance like a matatu conductor|Dance like a boda boda rider|Dance like a mannequin|Dance like a puppet on strings|Dance like a teapot|Dance like a washing machine|Dance like a tree in the wind|Dance like a rocket taking off|Dance like a helicopter|Dance like a train|Dance like a clock|Dance like popcorn in a hot pan|Dance like spaghetti|Dance like a melting ice cream|Dance like a jumping bean|Dance like a firework|Dance like a balloon losing air|Dance like a yo-yo|Dance like a wind-up toy|Dance like a phone on vibrate|Dance like a traffic light|Dance like a mummy|Dance like a vampire|Dance like a ghost|Dance like a monster|Dance like a dragon|Dance like an alien|Dance like a secret agent|Dance like a mermaid|Dance like a snowman|Dance like a fish on land|Dance like a scarecrow|Dance like a skeleton|Only use your head|Only use your feet|Only use your fingers|Only use your hips|Only use your face|Dance sitting down|Dance on tiptoes|Dance as low as you can|Dance as tall as you can|Dance with giant steps|Dance back to back|Hold hands and dance|Swap places while dancing|Copy the person next to you|Copy the youngest dancer|Copy the oldest dancer|Air drums!|Air piano!|Play the trumpet|Conduct the orchestra|Spin slowly|March like a soldier|Tiptoe past a sleeping lion|Climb a ladder|Pull a rope|Row a boat|Skip with a rope|Stir a giant pot|Paint a giant wall|Pick mangoes|Hoover the floor|Shake off water|Swat a mosquito|Chase a chicken|Walk a tightrope|Drive a race car|Fly like a bird|Bounce like a ball|Wobble!|Disco fingers!|High knees!|Star jumps!|Shoulder shimmy!|Wave to a crowd|Blow kisses to your fans|Take a selfie while dancing|Dance with an invisible partner|Dance like you just scored|Dance like you won the lottery|Dance like you have ants in your trousers|Dance like it is freezing|Dance like it is far too hot|Dance like you are stuck in glue|Dance like you are in a tiny box|Dance like your shoes are too big|Dance like you are half asleep|Dance in the rain|Dance in deep sand|Dance as if it is 1980|Dance like the music is a secret"),
    // ---------- song titles to hum ----------
    songs: {
      xmas: w("Jingle Bells|Silent Night|Deck the Halls|We Wish You a Merry Christmas|Joy to the World|Away in a Manger|The First Noel|Feliz Navidad|Last Christmas|All I Want for Christmas Is You|Rudolph the Red-Nosed Reindeer|Frosty the Snowman|Little Drummer Boy|Let It Snow|The Twelve Days of Christmas|O Come, All Ye Faithful|O Holy Night|Hark! The Herald Angels Sing|O Christmas Tree|Santa Claus Is Coming to Town|Jingle Bell Rock|Rockin' Around the Christmas Tree|Winter Wonderland|White Christmas|Mary's Boy Child|O Little Town of Bethlehem|We Three Kings|Do They Know It's Christmas?|I Saw Mommy Kissing Santa Claus|Sleigh Ride"),
      ny: w("Auld Lang Syne|The Final Countdown|Celebration|Happy New Year|Firework|What a Wonderful World|I Gotta Feeling|Don't Stop Me Now|Best Day of My Life|Good Riddance (Time of Your Life)|Dynamite|Party Rock Anthem"),
      bday: w("Happy Birthday to You|For He's a Jolly Good Fellow|Macarena|Hokey Cokey|Cha Cha Slide|Birthday|YMCA|The Chicken Dance|Agadoo|Cupid Shuffle|Can't Stop the Feeling|Conga"),
      all: w("Twinkle Twinkle Little Star|Baby Shark|Jambo Bwana|Malaika|Waka Waka|Let It Go|We Will Rock You|Jerusalema|Row, Row, Row Your Boat|Old MacDonald|Thriller|Dancing Queen|The Wheels on the Bus|Hakuna Matata|Circle of Life|Mary Had a Little Lamb|Happy|Billie Jean|The Lion Sleeps Tonight|Under the Sea|Shake It Off|We Are the Champions|If You're Happy and You Know It|Three Little Birds|Mission: Impossible theme|London Bridge|Baa Baa Black Sheep|Itsy Bitsy Spider|Head, Shoulders, Knees and Toes|Frere Jacques|Amazing Grace|When the Saints Go Marching In|Kumbaya|Beat It|Bad|One Love|No Woman No Cry|Buffalo Soldier|Bohemian Rhapsody|Another One Bites the Dust|Eye of the Tiger|Livin' on a Prayer|Sweet Caroline|Mamma Mia|Stayin' Alive|I Will Survive|I Will Always Love You|My Heart Will Go On|Halo|Single Ladies|Umbrella|Diamonds|Rolling in the Deep|Someone Like You|Shape of You|Perfect|Uptown Funk|Just the Way You Are|Call Me Maybe|Gangnam Style|Despacito|Hips Don't Lie|Calm Down|Old Town Road|Blinding Lights|Hello|Let It Be|Hey Jude|Yellow Submarine|Imagine|Wavin' Flag|Sura Yako|Kuna Kuna|Unbwogable|Suzanna|Pata Pata|Star Wars theme|James Bond theme|Pink Panther theme|Super Mario theme|Harry Potter theme|We Don't Talk About Bruno|How Far I'll Go|You've Got a Friend in Me|A Whole New World|Do-Re-Mi|Can You Feel the Love Tonight|Who Let the Dogs Out|Pop Goes the Weasel|Humpty Dumpty|Jack and Jill|Hickory Dickory Dock|Ring a Ring o' Roses|This Old Man|Five Little Ducks|Ten Green Bottles|Bingo Was His Name-O|She'll Be Coming 'Round the Mountain|Oh My Darling, Clementine|My Bonnie Lies over the Ocean|You Are My Sunshine|This Little Light of Mine|He's Got the Whole World in His Hands|Rock-a-Bye Baby|Three Blind Mice|Hush, Little Baby|The Ants Go Marching|Polly Put the Kettle On|I'm a Little Teapot|Yankee Doodle|Greensleeves|Ode to Joy|Here Comes the Bride|Swan Lake|The Can-Can|Fur Elise|Beethoven's Fifth Symphony|William Tell Overture|Indiana Jones theme|Jaws theme|Jurassic Park theme|The Simpsons theme|SpongeBob theme|Tetris theme|Ghostbusters|Scooby-Doo theme|Pirates of the Caribbean theme|Rocky theme|Superman theme|Batman theme|Champions League anthem|Titanic theme|The Addams Family theme|Do You Want to Build a Snowman?|Into the Unknown|Be Our Guest|Beauty and the Beast|I Just Can't Wait to Be King|Be Prepared|Part of Your World|The Bare Necessities|I Wan'na Be Like You|When You Wish Upon a Star|You're Welcome|Remember Me|Surface Pressure|Friend Like Me|Supercalifragilisticexpialidocious|My Favourite Things|Over the Rainbow|Singin' in the Rain|Smooth Criminal|Man in the Mirror|Black or White|I Want It That Way|Wannabe|...Baby One More Time|Barbie Girl|Blue (Da Ba Dee)|Mambo No. 5|Take On Me|Africa|Every Breath You Take|Girls Just Want to Have Fun|Material Girl|Like a Prayer|I Wanna Dance with Somebody|Superstition|I Just Called to Say I Love You|Stand by Me|Twist and Shout|All You Need Is Love|She Loves You|Here Comes the Sun|Waterloo|Money, Money, Money|Super Trouper|Crazy in Love|If I Were a Boy|Roar|Poker Face|Bad Romance|Royals|Counting Stars|Viva la Vida|Fix You|Photograph|Thinking Out Loud|Bad Guy|Flowers|As It Was|Levitating|Believer|Essence|Love Nwantiti|Water|Sweet Mother|Premier Gaou|Redemption Song|Could You Be Loved|Is This Love|Seven Nation Army|Wonderwall|Smoke on the Water|I Love Rock 'n' Roll|Hound Dog|Jailhouse Rock|La Bamba|Aserejé (The Ketchup Song)"),
    },
    // ---------- Buzzer Battle: question, answer ----------
    facts: rows(`How many colours are in a rainbow?|Seven
      What is the tallest animal in the world?|The giraffe
      Which planet do we live on?|Earth
      What do bees make?|Honey
      How many legs does a spider have?|Eight
      What is the capital city of Kenya?|Nairobi
      Which is the largest animal ever to have lived?|The blue whale
      How many players from one team are on a football pitch?|Eleven
      What is frozen water called?|Ice
      Which ocean is off the coast of Kenya?|The Indian Ocean
      Which fruit do raisins come from?|Grapes
      What is the highest mountain in the world?|Mount Everest
      How many days are in a leap year?|366
      Who wrote Romeo and Juliet?|William Shakespeare
      What is the largest planet in the solar system?|Jupiter
      What do caterpillars turn into?|Butterflies or moths
      What is the capital city of France?|Paris
      How many zeros are in one million?|Six
      Which bird is a symbol of peace?|The dove
      Which country gave us sushi?|Japan
      How many sides does a triangle have?|Three
      What gas do we need to breathe in to live?|Oxygen
      In which sport would you do a slam dunk?|Basketball
      What is the biggest hot desert in the world?|The Sahara
      What colour do you get from blue and yellow paint?|Green
      Who was the first person to walk on the Moon?|Neil Armstrong
      Who won the Nobel Peace Prize in 2004 for planting trees in Kenya?|Wangari Maathai
      What is a group of lions called?|A pride
      Which is the smallest prime number?|Two
      What is the hardest natural material?|Diamond
      How many hours are in two days?|48
      Which instrument has 88 keys?|The piano
      What is the capital city of Egypt?|Cairo
      Which wooden boy's nose grew when he lied?|Pinocchio
      What is a baby goat called?|A kid
      What is a baby dog called?|A puppy
      What is a baby sheep called?|A lamb
      Which animal is known as the king of the jungle?|The lion
      What is the largest land animal?|The African elephant
      Which is the fastest land animal?|The cheetah
      How many legs does an insect have?|Six
      Which bird is the largest in the world?|The ostrich
      What do pandas mostly eat?|Bamboo
      Which animal carries its house on its back?|A snail or a tortoise
      Which black and white bird swims but cannot fly?|The penguin
      What is the capital city of Tanzania?|Dodoma
      What is the capital city of Uganda?|Kampala
      What is the capital city of Ethiopia?|Addis Ababa
      What is the capital city of the United Kingdom?|London
      What is the capital city of the United States?|Washington, D.C.
      What is the capital city of Japan?|Tokyo
      What is the capital city of Italy?|Rome
      What is the highest mountain in Africa?|Mount Kilimanjaro
      Which is the largest country in the world by area?|Russia
      On which continent is Brazil?|South America
      Which city is Kenya's biggest port?|Mombasa
      Which valley runs through Kenya?|The Great Rift Valley
      How many continents are there?|Seven
      What is the coldest continent?|Antarctica
      Which country has a maple leaf on its flag?|Canada
      In which country are the pyramids of Giza?|Egypt
      Which country is famous for kangaroos?|Australia
      In which city is the Eiffel Tower?|Paris
      How many minutes are in an hour?|Sixty
      How many days are in a week?|Seven
      How many months have at least 28 days?|All twelve
      Which month comes after August?|September
      How many years are in a century?|One hundred
      What is 7 times 8?|56
      What is 12 times 12?|144
      What is half of 90?|45
      How many sides does a square have?|Four
      What shape has eight sides?|An octagon
      How many centimetres are in a metre?|One hundred
      How many metres are in a kilometre?|One thousand
      Which planet has famous rings?|Saturn
      Which planet is closest to the Sun?|Mercury
      What is the closest star to Earth?|The Sun
      What do we call a scientist who studies stars and space?|An astronomer
      What force pulls things down to the ground?|Gravity
      At what temperature in Celsius does water boil at sea level?|100 degrees
      What do plants need from the Sun?|Light
      Which part of the plant is usually under the ground?|The roots
      Which organ pumps blood around your body?|The heart
      What do you breathe with?|Your lungs
      How many teeth does a full adult mouth have?|32
      What covers the whole outside of your body?|Skin
      Which vitamin do we get from sunlight?|Vitamin D
      Which vegetable makes you cry when you cut it?|The onion
      What is the main ingredient in ugali?|Maize flour
      What is guacamole made from?|Avocado
      What is chocolate made from?|Cocoa beans
      Which country gave us pizza?|Italy
      What is a dried plum called?|A prune
      How many strings does a violin have?|Four
      Which instrument do you hit with sticks?|The drums
      Who was called the King of Pop?|Michael Jackson
      Which band sang Dancing Queen?|ABBA
      Which Disney film has the song Let It Go?|Frozen
      What is the name of the cowboy in Toy Story?|Woody
      What kind of fish is Nemo?|A clownfish
      Who lives in a pineapple under the sea?|SpongeBob SquarePants
      What is the name of Shrek's wife?|Fiona
      Who is Batman's helper?|Robin
      What is the name of Harry Potter's school?|Hogwarts
      What does Spider-Man shoot from his wrists?|Webs
      Who lost a glass slipper at the ball?|Cinderella
      Who climbed a beanstalk?|Jack
      Who ate the bears' porridge?|Goldilocks
      How many dwarfs did Snow White live with?|Seven
      What colour is Superman's cape?|Red
      How long is a marathon, to the nearest kilometre?|42 kilometres
      Which Kenyan first ran a marathon distance in under two hours, in 2019?|Eliud Kipchoge
      Which sport uses a shuttlecock?|Badminton
      In which sport can you hit a home run?|Baseball
      How often are the Summer Olympics normally held?|Every four years
      How many rings are on the Olympic flag?|Five
      How many players are in a rugby sevens team on the pitch?|Seven
      What colour card sends a football player off?|Red
      In chess, which piece moves in an L shape?|The knight
      How many squares are on a chess board?|64
      How many cards are in a pack without the jokers?|52
      What do you call a word that reads the same backwards?|A palindrome
      What is the opposite of ancient?|Modern
      How many letters are in the English alphabet?|26
      How many vowels are in the English alphabet?|Five
      Who painted the Mona Lisa?|Leonardo da Vinci
      Who was the first president of South Africa after apartheid?|Nelson Mandela
      Who was the first president of Kenya?|Jomo Kenyatta
      In which year did Kenya become independent?|1963
      What was the name of the ship that hit an iceberg in 1912?|Titanic
      What do you use to find north?|A compass
      What do you call a house made of ice?|An igloo
      What do you call a person who flies a plane?|A pilot
      What do you call a doctor for animals?|A vet
      What do you call a doctor for teeth?|A dentist
      What has hands but cannot clap?|A clock
      What gets wetter the more it dries?|A towel
      What has a neck but no head?|A bottle
      What has teeth but cannot bite?|A comb
      What goes up but never comes down?|Your age
      What do you call a baby cat?|A kitten
      What do you call a baby cow?|A calf
      What do you call a baby horse?|A foal
      What do you call a baby swan?|A cygnet
      What do you call a baby lion?|A cub
      What do you call a female sheep?|A ewe
      What do you call a male chicken?|A rooster or cockerel
      What do you call a group of elephants?|A herd
      Which animal has a trunk?|The elephant
      Which animal has black and white stripes and looks like a horse?|The zebra
      Which animal has a hump and lives in the desert?|The camel
      Which bird is known for copying what people say?|The parrot
      Which insect glows in the dark?|The firefly
      What do you call a home made by a bird?|A nest
      What do you call a home for bees?|A hive
      What does a spider spin?|A web
      Which sea animal has eight arms?|The octopus
      Which sea animal has five arms and is not a fish?|The starfish
      How many wings does a bee have?|Four
      Which mosquitoes bite, the males or the females?|The females
      Which reptile can change its colour?|The chameleon
      Which big animal's name means river horse?|The hippopotamus
      Which bird can fly backwards?|The hummingbird
      Which part of the body do snakes use to pick up smells?|The tongue
      What is the capital city of Spain?|Madrid
      What is the capital city of Germany?|Berlin
      What is the capital city of China?|Beijing
      What is the capital city of India?|New Delhi
      What is the capital city of Russia?|Moscow
      What is the capital city of Ghana?|Accra
      What is the capital city of Somalia?|Mogadishu
      What is the capital city of Zambia?|Lusaka
      What is the capital city of Zimbabwe?|Harare
      What is the capital city of Senegal?|Dakar
      What is the capital city of Morocco?|Rabat
      What is the capital city of Greece?|Athens
      What is the capital city of Portugal?|Lisbon
      What is the capital city of Ireland?|Dublin
      What is the capital city of Argentina?|Buenos Aires
      What is the capital city of Cuba?|Havana
      What is the capital city of Jamaica?|Kingston
      Which country has the Taj Mahal?|India
      In which city is Big Ben?|London
      In which city is the Colosseum?|Rome
      Which country has a leaning tower in Pisa?|Italy
      Which country is home to the Maasai Mara?|Kenya
      Which country is home to the Serengeti National Park?|Tanzania
      Which waterfall is on the border of Zambia and Zimbabwe?|Victoria Falls
      Which is the largest island in the world?|Greenland
      Which large island is off the east coast of Africa?|Madagascar
      Which imaginary line runs round the middle of the Earth and through Kenya?|The equator
      What is the second highest mountain in Africa?|Mount Kenya
      On which continent is Egypt?|Africa
      On which continent is Japan?|Asia
      Which ocean is between Africa and South America?|The Atlantic Ocean
      Which is the smallest ocean?|The Arctic Ocean
      What are the four main points of a compass?|North, south, east and west
      What colour is an emerald?|Green
      What colour is a ruby?|Red
      What colour do you get from red and yellow paint?|Orange
      What colour do you get from black and white paint?|Grey
      Which colour is at the top of a rainbow?|Red
      How many colours are on a standard traffic light?|Three
      Which shape has no corners and is perfectly round?|A circle
      How many faces does a cube have?|Six
      What shape is a football?|A sphere
      What is 9 times 9?|81
      What is 6 times 7?|42
      What is 11 times 11?|121
      What is 8 times 9?|72
      What is 100 minus 37?|63
      What is 25 times 4?|100
      What is 13 plus 19?|32
      What is half of 500?|250
      What is a third of 90?|30
      What number is a dozen?|Twelve
      What number comes next: 2, 4, 8, 16?|32
      How many seconds are in five minutes?|300
      How many hours are in a day?|24
      How many weeks are in a year, roughly?|52
      How many days are in April?|30
      Which month has the fewest days?|February
      Which month comes before June?|May
      How many years are in a decade?|Ten
      How many grams are in a kilogram?|One thousand
      How many millimetres are in a centimetre?|Ten
      What is the freezing point of water in Celsius?|Zero degrees
      What do we call water when it turns into a gas?|Steam or water vapour
      What do magnets attract, wood or iron?|Iron
      What do we call a scientist who digs up the remains of dinosaurs?|A palaeontologist
      What do we call a person who studies the weather?|A meteorologist
      What is the Earth's only natural satellite?|The Moon
      How long does the Earth take to go round the Sun?|One year
      Which galaxy do we live in?|The Milky Way
      Which planet is furthest from the Sun?|Neptune
      What do you call hot melted rock that comes out of a volcano?|Lava
      What do you call a scale for measuring acids, from 0 to 14?|The pH scale
      Which gas do plants take in from the air to make food?|Carbon dioxide
      What is the green stuff in leaves called?|Chlorophyll
      What do you call the bones that protect your heart and lungs?|The ribs
      What is the longest bone in the human body?|The thigh bone or femur
      Which organ do you think with?|The brain
      Which part of your body do you hear with?|Your ears
      How many fingers and thumbs do most people have altogether?|Ten
      What colour is blood when it is outside the body?|Red
      What do you call the hard white layer on your teeth?|Enamel
      What is the joint in the middle of your leg called?|The knee
      What is the joint in the middle of your arm called?|The elbow
      Which fruit keeps the doctor away, in the saying?|An apple
      Which yellow fruit do monkeys love in cartoons?|The banana
      What are chips made from?|Potatoes
      What is bread mostly made from?|Flour
      What do you get when you churn cream?|Butter
      What is a grape dried in the sun called?|A raisin
      Which country gave us tacos?|Mexico
      What is hummus made from?|Chickpeas
      Which spice makes curry yellow?|Turmeric
      What is the drink made from leaves grown in Kericho?|Tea
      How many strings does a ukulele have?|Four
      Which instrument has a bow and rests under your chin?|The violin
      Which instrument does a drummer play?|The drums
      Which band sang Hey Jude?|The Beatles
      Which band sang Bohemian Rhapsody?|Queen
      Which singer is known for No Woman, No Cry?|Bob Marley
      Who sang the 2010 World Cup song Waka Waka?|Shakira
      What is the name of the lion cub in The Lion King?|Simba
      Which toy space ranger says 'To infinity and beyond'?|Buzz Lightyear
      What is the name of Nemo's forgetful friend?|Dory
      Which bear loves marmalade sandwiches?|Paddington
      Which bear loves honey and has a friend called Piglet?|Winnie the Pooh
      Who flies with Wendy to Neverland?|Peter Pan
      Who has a magic lamp with a genie?|Aladdin
      Which girl fell down a rabbit hole?|Alice
      Who huffed and puffed at the three little pigs' houses?|The big bad wolf
      Who visited her grandma and met a wolf?|Little Red Riding Hood
      Who let down her long hair from a tower?|Rapunzel
      Who pricked her finger and slept for a hundred years?|Sleeping Beauty
      Which superhero is also Clark Kent?|Superman
      Which superhero is also Peter Parker?|Spider-Man
      What is the name of the green ogre who lives in a swamp?|Shrek
      Which cat chases Jerry the mouse?|Tom
      What is Mickey Mouse's dog called?|Pluto
      What kind of animal is Peppa?|A pig
      What are the yellow helpers in Despicable Me called?|Minions
      Who is Mario's brother?|Luigi
      Which little yellow Pokemon makes electricity?|Pikachu
      How many players start for one basketball team?|Five
      How many players start for a rugby union team?|Fifteen
      How many points is a free throw worth in basketball?|One
      What does the referee blow?|A whistle
      What medal do you get for second place?|Silver
      Which country has won the most men's football World Cups?|Brazil
      Which country hosted the 2010 men's football World Cup?|South Africa
      In which city were the 2024 Summer Olympics held?|Paris
      Which sport do you play with a cue and coloured balls?|Snooker or pool
      Which sport has a goalkeeper, sticks and a small ball on grass?|Hockey
      In bowling, what do you call knocking all ten pins down in one go?|A strike
      In football, what do you call three goals by one player in one match?|A hat-trick
      How many holes are on a full golf course?|Eighteen
      What is the most powerful piece in chess?|The queen
      How many dots are on a normal dice altogether?|21
      How many suits are in a pack of cards?|Four
      What is the opposite of generous?|Mean or stingy
      What is the plural of mouse?|Mice
      What is the plural of child?|Children
      What do you call a word that means the opposite of another?|An antonym
      What is the past tense of go?|Went
      What is the first letter of the Greek alphabet?|Alpha
      What is the Swahili word for lion?|Simba
      What is the Swahili word for water?|Maji
      What is the Swahili word for journey?|Safari
      What does Hakuna Matata mean?|No worries
      Who invented the telephone, according to most history books?|Alexander Graham Bell
      Which brothers flew the first powered aeroplane?|The Wright brothers
      Which scientist is said to have watched an apple fall?|Isaac Newton
      Which queen of ancient Egypt is famous for Mark Antony and Julius Caesar?|Cleopatra
      Who was the first Black president of the United States?|Barack Obama
      In which year did the Second World War end?|1945
      What were the pyramids built for?|Tombs for pharaohs
      What do you call a person who makes bread?|A baker
      What do you call a person who cuts hair for men?|A barber
      What do you call a person who writes books?|An author
      What do you call a person who fixes pipes?|A plumber
      What do you call a person who designs buildings?|An architect
      What do you call the place where you borrow books?|A library
      What do you call the place where you watch films?|A cinema
      What do you call the place where planes land?|An airport
      What do you use to tell the time on your wrist?|A watch
      What do you use to see things that are far away in space?|A telescope
      What do you use to see tiny things like germs?|A microscope
      What has keys but cannot open a door?|A piano
      What has one eye but cannot see?|A needle
      What gets bigger the more you take away?|A hole
      What can you catch but not throw?|A cold
      What has to be broken before you can use it?|An egg
      What runs but never walks?|Water
      What belongs to you but is used more by other people?|Your name
      What is full of holes but still holds water?|A sponge`),
    xfacts: rows(`What is the name of the reindeer with the red nose?|Rudolph
      In the song, what did my true love give me on the first day of Christmas?|A partridge in a pear tree
      What do people kiss under at Christmas?|Mistletoe
      How many wise men are there in most nativity plays?|Three
      In which town was Jesus born?|Bethlehem
      What does Santa say?|Ho ho ho!
      Which date is Boxing Day?|26 December
      What is the snowman with a corncob pipe called?|Frosty
      Who stole Christmas in the Dr. Seuss story?|The Grinch
      What goes on top of a Christmas tree?|A star or an angel
      Where does Santa live?|The North Pole
      Who makes the toys in Santa's workshop?|The elves
      How does Santa get into the house?|Down the chimney
      How many golden rings are in The Twelve Days of Christmas?|Five
      What did the wise men follow?|A star
      What three gifts did the wise men bring?|Gold, frankincense and myrrh
      In Home Alone, what is the boy's name?|Kevin
      Who wrote A Christmas Carol?|Charles Dickens
      How many points does a snowflake usually have?|Six
      What do you hang up for Santa to fill?|A stocking
      In Jingle Bells, how many horses pull the sleigh?|One
      What colour is Santa's belt?|Black
      Where was baby Jesus laid?|In a manger
      What do children traditionally leave out for Santa?|Milk and biscuits
      How many days are in an Advent calendar that ends on Christmas Eve?|24
      What do you pull at the table that goes bang?|A Christmas cracker`),
    // ---------- Imposter on one device ----------
    spy: Object.fromEntries(rows(`At a party|Cake,Balloon,Music,Dancing,Presents,Candles,Clown,Photographer,Karaoke,Ice cream,Party hat,Invitation
      Animals|Lion,Goat,Penguin,Elephant,Monkey,Shark,Giraffe,Snake,Parrot,Octopus,Camel,Bee,Crocodile,Kangaroo,Owl
      Places|Beach,School,Airport,Market,Church,Hospital,Stadium,Cinema,Library,Prison,Hotel,Museum,Zoo,Bank,Bus station
      At home|Fridge,Blanket,Television,Broom,Mirror,Kettle,Toothbrush,Pillow,Doorbell,Iron,Curtain,Toilet,Candle,Sofa
      Jobs|Pilot,Teacher,Doctor,Chef,Farmer,Police officer,Barber,Judge,Astronaut,Dentist,Firefighter,Plumber,Magician,Footballer
      Food|Pizza,Chapati,Banana,Egg,Chocolate,Rice,Burger,Soup,Honey,Popcorn,Avocado,Fish,Pancake,Chilli
      Sport|Football,Swimming,Boxing,Tennis,Cycling,Chess,Golf,Rugby,Bowling,Marathon,Karate,Basketball
      Getting around|Matatu,Boda boda,Aeroplane,Train,Bicycle,Ferry,Helicopter,Taxi,Camel,Rocket,Skateboard,Ambulance
      Things you wear|Tie,Sunglasses,Wedding dress,Socks,Helmet,Raincoat,Earrings,Pyjamas,Crown,Watch,Boots,Swimsuit
      Outdoors|Volcano,Rainbow,Waterfall,Desert,Forest,Island,Moon,Storm,River,Campfire,Tent,Sunset`).map(([k, v]) => [k, v.split(",")])),
    spyx: { xmas: ["Christmas", "Santa|Reindeer|Snowman|Christmas tree|Stocking|Sleigh|Elf|Chimney|Angel|Turkey|Fairy lights|Carol|Mistletoe|Candy cane|Star|Cracker".split("|")], ny: ["New Year", "Fireworks|Countdown|Resolution|Midnight|Calendar|Confetti|Toast|Sparkler|Party popper|Sunrise".split("|")], bday: ["Birthdays", "Cake|Balloon|Candles|Party hat|Presents|Clown|Bouncy castle|Surprise|Card|Wish".split("|")] },
    // ---------- Hot Seat: questions that make people say yes or no ----------
    grill: {
      xmas: w("Have you opened all your presents?|Did you like every present you got?|Have you ever peeked at a present?|Do you still believe in Santa?|Did you eat too much this Christmas?|Have you been good this year?|Are you on the naughty list?|Did you help with the washing up?|Is Santa real?|Would you swap Christmas for your birthday?|Did you wrap your presents yourself?|Have you ever given away a present you got?|Do you like Christmas songs?|Did you eat dessert first?|Have you ever knocked over a Christmas tree?|Are you wearing something red?|Did you say thank you for everything?|Do you know what's in that box?"),
      ny: w("Did you keep last year's resolution?|Will you stay awake until midnight?|Was this a good year?|Are you going to join a gym?|Will next year be better?|Have you ever slept through midnight?"),
      bday: w("Is it your birthday?|Do you feel old?|Did you want more cake?|Have you ever forgotten a birthday?|Did you make a wish?|Are you older than me?"),
      all: w("Are you ready?|Is your name really that?|Have we started yet?|Do you like this game?|Are you nervous?|Are you sweating?|Is this easy?|Are you sure?|Did you just nod?|Can you swim?|Can you drive?|Do you snore?|Have you ever lied to your mum?|Do you wash your hands?|Have you ever eaten a bug?|Is water wet?|Is the sky blue?|Are you wearing socks?|Do you like onions?|Have you got any money on you?|Can I borrow some money?|Will you do the dishes tonight?|Do you talk to yourself?|Have you ever cried at a film?|Are you the cleverest person here?|Am I good-looking?|Do you have a favourite person in this room?|Did you brush your teeth this morning?|Have you ever been on a plane?|Do you like football?|Is Nairobi in Kenya?|Is a tomato a fruit?|Do fish sleep?|Can penguins fly?|Do you want a million shillings?|Would you eat a raw onion for money?|Have you ever broken something and stayed quiet?|Have you ever blamed someone else for a smell?|Do you sing in the shower?|Do you like your own voice?|Have you got a secret?|Are you hungry?|Are you tired?|Do you want to stop?|Shall I stop asking you questions?|Did I ask you that already?|Are you doing well?|Did you say yes just now?|You didn't say no, did you?|Is it 'yes' you are not allowed to say?|And you can't say 'no' either, right?|Do you have a phone?|Is it charged?|Have you ever texted the wrong person?|Do you reply to messages quickly?|Have you ever pretended to be asleep?|Are you a morning person?|Do you like Mondays?|Would you live on the Moon?|Are you scared of spiders?|Are you scared of the dark?|Have you ever fallen in public?|Did anyone see?|Do you dance at weddings?|Can you cook?|Is your cooking good?|Would I eat it?|Do you put sugar in your tea?|Do you like pineapple on pizza?|Have you ever eaten the last piece?|Did you feel bad about it?|Have you got brothers or sisters?|Do they like you?|Are you the favourite child?|Do you make your bed?|Is your room tidy?|Have you ever failed a test?|Did you tell anyone?|Can you whistle?|Can you touch your toes?|Would you jump out of a plane?|Do you believe in ghosts?|Have you ever won a trophy?|Is this the best family in the world?|Are you ticklish?|Have you ever laughed at the wrong time?|Do you have a crush?|Is it somebody famous?|Would you shave your head for charity?|Do you like surprises?|Have we met before?|Are you a robot?|Can you prove it?|Is that your final answer?|Is time nearly up?|Are you comfortable?|Is that your real hair?|Did you wash it today?|Are you standing up?|Is it hot in here?|Are you looking at me?|Did you just smile?|Are you trying not to laugh?|Is it working?|Do you know my name?|Is my name spelt with an A?|Have we been friends for long?|Do you trust me?|Should you?|Do you know what day it is?|Is it Monday?|Is it nearly lunchtime?|Have you eaten today?|Was it nice?|Did you cook it?|Do you like eggs?|Do you like cheese?|Would you eat a snail?|Have you ever eaten dog food?|Do you like spicy food?|Can you eat a whole pizza?|Would you share it with me?|Have you ever dropped food and still eaten it?|Do you drink coffee?|Have you ever burnt the rice?|Do you own a bicycle?|Can you ride it with no hands?|Have you ever crashed it?|Do you like dogs?|Do dogs like you?|Have you ever been bitten?|Did it hurt?|Do cats have nine lives?|Is an elephant bigger than a mouse?|Is a whale a fish?|Can an ostrich fly?|Do snakes have legs?|Is the Moon made of cheese?|Have you been there?|Is the Earth round?|Is two plus two four?|Is ten bigger than nine?|Can you count to a hundred?|Backwards?|Do you speak Swahili?|Do you speak French?|Can you say something in it?|Did you go to school?|Did you like it?|Were you ever sent out of class?|Did you deserve it?|Have you ever copied homework?|Did you get caught?|Were you a noisy child?|Are you still a child?|Do you still have a teddy bear?|Does it have a name?|Do you sleep with the light on?|Do you talk in your sleep?|Did you sleep well?|Did you dream about me?|Do you use an alarm?|Do you press snooze?|Were you late today?|Are you ever on time?|Do you like being the boss?|Are you bossy?|Would your friends agree?|Shall we call them?|Do you have their number?|Do you use emojis?|Do you take a lot of selfies?|Have you taken one today?|Do you read the news?|Do you like reading?|Can you read upside down?|Do you like maths?|Do you play an instrument?|Can you sing?|Will you sing now?|Do you know the national anthem?|All of it?|Can you dance?|Better than me?|Have you ever been on television?|Would you like to be famous?|Would you give me your autograph?|Do you like the rain?|Have you got an umbrella?|Have you ever seen snow?|Can you ski?|Would you swim with sharks?|Have you ever slept in a tent?|Have you ever been lost?|Did you ask for help?|Do you like shopping?|Are your shoes new?|Can I have them?|Do they smell?|Is there a hole in your sock?|Are you good at lying?|Are you lying now?|Have you told a lie in this game?|Have you ever cheated at a game?|Are you cheating now?|Do you want a clue?|Is this harder than you thought?|Do you think you will win?|Do you hate losing?|Did you just breathe in?|Can you hold your breath?|Do you need the toilet?|Can you wait?|Is somebody behind you?|Did you look?|Is there something in your teeth?|Do you bite your nails?|Do you like your job or school?|Would you swap places with me?|Would you live in a cave?|Would you eat worms for a million?|Have you ever found money on the ground?|Did you give it back?|Have you ever hidden the last sweet?|Do you owe anybody money?|Is it me?|Do you believe in aliens?|Are you one?|Do you like hugs?|Do you want one now?|Have you heard this question before?|Do you know the rules?|Would you like me to repeat them?|Do you mind if I ask another?|Was that a yes?|Pardon?|Have you nearly finished?|Do you want more time?"),
    },
    // Four answers to choose from: [question, right answer, three wrong answers, occasion if it belongs to one].
    quick: [
      ["Which reindeer has a red nose?", "Rudolph", "Dasher", "Comet", "Blitzen", "xmas"],
      ["In The Twelve Days of Christmas, what is in the pear tree?", "A partridge", "A turtle dove", "A robin", "A golden ring", "xmas"],
      ["Which country is the decorated Christmas tree tradition most linked to?", "Germany", "Brazil", "Egypt", "Japan", "xmas"],
      ["Which story is Ebenezer Scrooge from?", "A Christmas Carol", "The Snowman", "Peter Pan", "Oliver Twist", "xmas"],
      ["What language is Feliz Navidad?", "Spanish", "Italian", "French", "Latin", "xmas"],
      ["In the song, what is Frosty the Snowman's nose made of?", "A button", "A carrot", "A cherry", "A pebble", "xmas"],
      ["Which is the largest planet in our solar system?", "Jupiter", "Saturn", "Earth", "Neptune"],
      ["How many hearts does an octopus have?", "Three", "One", "Two", "Eight"],
      ["Which country is Mount Kilimanjaro in?", "Tanzania", "Kenya", "Uganda", "Ethiopia"],
      ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
      ["Which is the fastest land animal?", "Cheetah", "Lion", "Ostrich", "Horse"],
      ["Which planet is called the Red Planet?", "Mars", "Venus", "Mercury", "Jupiter"],
      ["What is a baby kangaroo called?", "Joey", "Cub", "Kit", "Calf"],
      ["How many bones does an adult human have?", "206", "106", "306", "186"],
      ["Which of these birds cannot fly?", "Ostrich", "Eagle", "Parrot", "Owl"],
      ["What is the snowman in Frozen called?", "Olaf", "Sven", "Kristoff", "Hans"],
      ["Who is Simba's father in The Lion King?", "Mufasa", "Scar", "Rafiki", "Zazu"],
      ["How many keys does a full-size piano have?", "88", "64", "72", "100"],
      ["Which is the largest lake in Africa?", "Lake Victoria", "Lake Turkana", "Lake Malawi", "Lake Chad"],
      ["Which country looks like a boot on the map?", "Italy", "Spain", "Greece", "Chile"],
      ["Who painted the Mona Lisa?", "Leonardo da Vinci", "Van Gogh", "Picasso", "Michelangelo"],
      ["Which metal is liquid at room temperature?", "Mercury", "Silver", "Tin", "Gold"],
      ["How many sides does a hexagon have?", "Six", "Five", "Seven", "Eight"],
      ["Which is the largest ocean?", "Pacific", "Atlantic", "Indian", "Arctic"],
      ["How many strings does a standard guitar have?", "Six", "Four", "Five", "Eight"],
      ["What do you call an animal that eats only plants?", "Herbivore", "Carnivore", "Omnivore", "Insectivore"],
      ["How many minutes are in two hours?", "120", "100", "90", "150"],
      ["Which sense do you use with your nose?", "Smell", "Taste", "Touch", "Hearing"],
      ["What did the wise men follow to Bethlehem?", "A star", "A river", "A camel", "A map", "xmas"],
      ["In Home Alone, what is the boy called?", "Kevin", "Buzz", "Harry", "Marv", "xmas"],
      ["What was the Grinch trying to steal?", "Christmas", "The Moon", "A sleigh", "A crown", "xmas"],
      ["Which of these is not one of Santa's reindeer?", "Bouncer", "Vixen", "Cupid", "Prancer", "xmas"],
      ["How many lords are leaping in The Twelve Days of Christmas?", "Ten", "Eight", "Eleven", "Nine", "xmas"],
      ["What did the wise men bring along with frankincense and myrrh?", "Gold", "Silver", "Silk", "Salt", "xmas"],
      ["Where is New Year's Eve famous for a giant ball dropping?", "New York", "Paris", "Sydney", "Cairo", "ny"],
      ["Which language is the title Auld Lang Syne in?", "Scots", "Latin", "German", "Welsh", "ny"],
      ["How many seconds are in a minute?", "60", "100", "30", "90", "ny"],
      ["Which country is first to reach the New Year?", "Kiribati", "Japan", "Kenya", "Brazil", "ny"],
      ["What date is New Year's Day?", "1 January", "31 December", "2 January", "1 February", "ny"],
      ["Which of these months has 30 days?", "June", "July", "May", "August", "bday"],
      ["How old is somebody in their second decade?", "10 to 19", "20 to 29", "2 to 9", "30 to 39", "bday"],
      ["What do you call three babies born together?", "Triplets", "Twins", "Trios", "Quads", "bday"],
      ["Which is the longest river in Africa?", "The Nile", "The Congo", "The Niger", "The Zambezi"],
      ["What is the capital of Rwanda?", "Kigali", "Kampala", "Bujumbura", "Dodoma"],
      ["What is the capital of Nigeria?", "Abuja", "Lagos", "Accra", "Kano"],
      ["What is the capital of Canada?", "Ottawa", "Toronto", "Vancouver", "Montreal"],
      ["What is the capital of Brazil?", "Brasilia", "Rio de Janeiro", "Sao Paulo", "Buenos Aires"],
      ["Which is the smallest country in the world?", "Vatican City", "Monaco", "Malta", "Rwanda"],
      ["Which country has the most people?", "India", "United States", "Russia", "Nigeria"],
      ["Which is the smallest continent?", "Australia", "Europe", "Antarctica", "South America"],
      ["Which African country was once called Abyssinia?", "Ethiopia", "Ghana", "Zambia", "Mali"],
      ["Which lake is famous for pink flamingos in Kenya?", "Lake Bogoria", "Lake Victoria", "Lake Chad", "Lake Malawi"],
      ["How many planets are in our solar system?", "Eight", "Seven", "Nine", "Ten"],
      ["What do you call a baby frog?", "Tadpole", "Fry", "Cub", "Chick"],
      ["What is a group of wolves called?", "A pack", "A pride", "A flock", "A school"],
      ["What is a group of fish called?", "A school", "A pack", "A herd", "A swarm"],
      ["Which animal can turn its head almost all the way round?", "Owl", "Rabbit", "Frog", "Duck"],
      ["Which mammal can truly fly?", "Bat", "Flying squirrel", "Penguin", "Lemur"],
      ["How many arms does a normal octopus have?", "Eight", "Six", "Ten", "Twelve"],
      ["What is the largest cat in the wild?", "Tiger", "Lion", "Leopard", "Jaguar"],
      ["Which bird lays the largest egg?", "Ostrich", "Eagle", "Swan", "Emu"],
      ["What is the main gas in the air we breathe?", "Nitrogen", "Oxygen", "Carbon dioxide", "Helium"],
      ["What is H2O?", "Water", "Salt", "Oxygen", "Sugar"],
      ["What is the chemical symbol for gold?", "Au", "Go", "Gd", "Ag"],
      ["Which part of the eye is coloured?", "The iris", "The pupil", "The lens", "The lid"],
      ["Which is the largest organ of the human body?", "The skin", "The heart", "The liver", "The brain"],
      ["How many chambers does the human heart have?", "Four", "Two", "Three", "Six"],
      ["What is 15 times 4?", "60", "45", "54", "64"],
      ["What is a quarter of 200?", "50", "25", "40", "75"],
      ["How many degrees are in a right angle?", "90", "45", "180", "100"],
      ["How many sides does a pentagon have?", "Five", "Six", "Four", "Seven"],
      ["What is the Roman numeral for ten?", "X", "V", "L", "C"],
      ["Who invented the World Wide Web?", "Tim Berners-Lee", "Bill Gates", "Steve Jobs", "Albert Einstein"],
      ["Who developed the theory of relativity?", "Albert Einstein", "Isaac Newton", "Marie Curie", "Charles Darwin"],
      ["Which wall is one of the most famous landmarks in China?", "The Great Wall", "Hadrian's Wall", "The Berlin Wall", "The Western Wall"],
      ["In which country would you find Machu Picchu?", "Peru", "Mexico", "Spain", "Chile"],
      ["Which country gave the United States the Statue of Liberty?", "France", "Britain", "Spain", "Italy"],
      ["Which sport is played at Wimbledon?", "Tennis", "Cricket", "Golf", "Rugby"],
      ["How many points is a try worth in rugby union?", "Five", "Three", "Seven", "Six"],
      ["Which country won the 2022 football World Cup?", "Argentina", "France", "Brazil", "Morocco"],
      ["How long is a normal football match, without extra time?", "90 minutes", "80 minutes", "100 minutes", "60 minutes"],
      ["Which Kenyan holds the men's 800 metres world record set in London in 2012?", "David Rudisha", "Eliud Kipchoge", "Paul Tergat", "Ezekiel Kemboi"],
      ["Who voices Donkey in Shrek?", "Eddie Murphy", "Chris Rock", "Will Smith", "Kevin Hart"],
      ["Which country is Wakanda in?", "It is made up", "Kenya", "Ghana", "Congo"],
      ["What is the name of Moana's chicken friend?", "Heihei", "Pua", "Maui", "Tamatoa"],
      ["What is Harry Potter's owl called?", "Hedwig", "Errol", "Dobby", "Scabbers"],
      ["Which fruit has its seeds on the outside?", "Strawberry", "Banana", "Mango", "Grape"],
      ["What is tofu made from?", "Soya beans", "Milk", "Rice", "Wheat"],
      ["Which nut is used to make marzipan?", "Almond", "Peanut", "Cashew", "Walnut"],
      ["What do you call dough cooked in India as a flat round bread, popular in Kenya?", "Chapati", "Pretzel", "Bagel", "Croissant"],
      ["Which colour do you get by mixing red and white?", "Pink", "Orange", "Purple", "Brown"],
      ["Which colour do you get by mixing red and blue?", "Purple", "Green", "Orange", "Brown"],
      ["Which animal is the tallest in the world?", "Giraffe", "Elephant", "Ostrich", "Camel"],
      ["How many legs does a lobster have, counting its claws?", "Ten", "Eight", "Six", "Twelve"],
      ["What is a baby goat called?", "Kid", "Lamb", "Calf", "Foal"],
      ["What is a baby swan called?", "Cygnet", "Gosling", "Chick", "Duckling"],
      ["What is a baby goose called?", "Gosling", "Cygnet", "Joey", "Fawn"],
      ["What is a female fox called?", "Vixen", "Doe", "Sow", "Mare"],
      ["What is a group of crows called?", "A murder", "A parliament", "A gaggle", "A troop"],
      ["What is a group of owls called?", "A parliament", "A murder", "A pack", "A colony"],
      ["Which animal is black and white and eats bamboo?", "Giant panda", "Zebra", "Skunk", "Badger"],
      ["Which of these animals lays eggs?", "Platypus", "Kangaroo", "Koala", "Dolphin"],
      ["Which of these is a reptile?", "Tortoise", "Frog", "Newt", "Eel"],
      ["Which of these is not an insect?", "Spider", "Ant", "Beetle", "Moth"],
      ["What does a koala mostly eat?", "Eucalyptus leaves", "Bamboo", "Fish", "Honey"],
      ["Which animal has the longest neck?", "Giraffe", "Swan", "Llama", "Ostrich"],
      ["How many humps does a Bactrian camel have?", "Two", "One", "Three", "None"],
      ["Which is the largest living lizard?", "Komodo dragon", "Iguana", "Gecko", "Monitor"],
      ["Which is the largest shark?", "Whale shark", "Great white", "Hammerhead", "Tiger shark"],
      ["What is the capital of South Korea?", "Seoul", "Busan", "Tokyo", "Beijing"],
      ["What is the capital of Turkey?", "Ankara", "Istanbul", "Izmir", "Athens"],
      ["What is the capital of Switzerland?", "Bern", "Zurich", "Geneva", "Basel"],
      ["What is the capital of New Zealand?", "Wellington", "Auckland", "Christchurch", "Sydney"],
      ["What is the capital of Norway?", "Oslo", "Stockholm", "Copenhagen", "Helsinki"],
      ["What is the capital of Morocco?", "Rabat", "Casablanca", "Marrakesh", "Tunis"],
      ["What is the capital of Ghana?", "Accra", "Kumasi", "Lagos", "Lome"],
      ["What is the capital of Mozambique?", "Maputo", "Luanda", "Harare", "Beira"],
      ["What is the capital of Peru?", "Lima", "Quito", "Bogota", "La Paz"],
      ["What is the capital of Thailand?", "Bangkok", "Hanoi", "Manila", "Jakarta"],
      ["Which country has the city of Timbuktu?", "Mali", "Niger", "Chad", "Sudan"],
      ["Which country is completely surrounded by South Africa?", "Lesotho", "Eswatini", "Botswana", "Namibia"],
      ["Which African country has the most people?", "Nigeria", "Ethiopia", "Egypt", "Kenya"],
      ["Which is the largest country in Africa by area?", "Algeria", "Sudan", "Egypt", "Libya"],
      ["Which desert covers much of Botswana?", "Kalahari", "Sahara", "Gobi", "Atacama"],
      ["Which sea is between Europe and Africa?", "Mediterranean", "Red Sea", "Black Sea", "Caspian Sea"],
      ["Which river flows through London?", "Thames", "Seine", "Danube", "Rhine"],
      ["Which river flows through Paris?", "Seine", "Thames", "Rhine", "Tiber"],
      ["Which is the longest mountain range on land?", "The Andes", "The Himalayas", "The Alps", "The Rockies"],
      ["Which country has a red circle on a white flag?", "Japan", "China", "Turkey", "Canada"],
      ["What colour is the star on the flag of Ghana?", "Black", "Yellow", "White", "Red"],
      ["What is on the middle of Kenya's flag?", "A shield and spears", "A lion", "A star", "An eagle"],
      ["Which country is shaped a bit like a horn on the east coast of Africa?", "Somalia", "Gabon", "Togo", "Angola"],
      ["What is the money of Japan called?", "Yen", "Won", "Yuan", "Rupee"],
      ["What is the money of South Africa called?", "Rand", "Shilling", "Naira", "Pula"],
      ["What is the money of Nigeria called?", "Naira", "Cedi", "Rand", "Birr"],
      ["What is the money of India called?", "Rupee", "Yen", "Baht", "Dinar"],
      ["Which planet is the hottest?", "Venus", "Mercury", "Mars", "Jupiter"],
      ["Which planet is known for its bright rings?", "Saturn", "Mars", "Venus", "Earth"],
      ["How long does light from the Sun take to reach Earth?", "About 8 minutes", "About 1 second", "About 1 hour", "About 1 day"],
      ["What was the first animal to orbit the Earth?", "A dog", "A monkey", "A cat", "A mouse"],
      ["What do you call a person who travels into space?", "Astronaut", "Astrologer", "Pilot", "Geologist"],
      ["Which gas makes party balloons float?", "Helium", "Oxygen", "Nitrogen", "Carbon dioxide"],
      ["What is the chemical symbol for iron?", "Fe", "Ir", "In", "I"],
      ["What is the chemical symbol for silver?", "Ag", "Si", "Sv", "Au"],
      ["What does a thermometer measure?", "Temperature", "Weight", "Speed", "Distance"],
      ["What does a barometer measure?", "Air pressure", "Rainfall", "Wind speed", "Heat"],
      ["What do you measure in decibels?", "Sound", "Light", "Heat", "Weight"],
      ["What is the centre of an atom called?", "Nucleus", "Electron", "Shell", "Core"],
      ["How many bits are in a byte?", "Eight", "Four", "Ten", "Sixteen"],
      ["What does WWW stand for?", "World Wide Web", "World Web Wire", "Wide World Wire", "Web World Wide"],
      ["Which blood cells help fight illness?", "White blood cells", "Red blood cells", "Blue blood cells", "Platelets only"],
      ["How many pairs of ribs do most people have?", "12", "10", "14", "8"],
      ["What is the smallest bone in the body?", "The stirrup, in the ear", "The little toe", "The kneecap", "The nose"],
      ["Which vitamin are oranges famous for?", "Vitamin C", "Vitamin D", "Vitamin K", "Vitamin B12"],
      ["What is the scientific name for the kneecap?", "Patella", "Femur", "Tibia", "Ulna"],
      ["What is 7 times 6?", "42", "36", "48", "49"],
      ["What is 12 times 9?", "108", "96", "112", "118"],
      ["What is 144 divided by 12?", "12", "11", "14", "10"],
      ["What is the square root of 81?", "9", "8", "7", "18"],
      ["What is 20 percent of 50?", "10", "5", "20", "15"],
      ["What is three quarters of 100?", "75", "60", "34", "70"],
      ["Which of these is a prime number?", "17", "15", "21", "27"],
      ["How many sides does a dodecagon have?", "Twelve", "Ten", "Eleven", "Twenty"],
      ["What do the angles in a triangle add up to?", "180 degrees", "90 degrees", "360 degrees", "100 degrees"],
      ["What is the Roman numeral for fifty?", "L", "C", "D", "M"],
      ["What is the Roman numeral for one hundred?", "C", "L", "M", "X"],
      ["How many zeros are in a billion?", "Nine", "Six", "Eight", "Twelve"],
      ["How many minutes are in a full day?", "1,440", "1,000", "2,400", "3,600"],
      ["Who wrote the Harry Potter books?", "J.K. Rowling", "Roald Dahl", "Enid Blyton", "C.S. Lewis"],
      ["Who wrote Matilda and The BFG?", "Roald Dahl", "Dr. Seuss", "A.A. Milne", "Mark Twain"],
      ["Who wrote Things Fall Apart?", "Chinua Achebe", "Wole Soyinka", "Ngugi wa Thiong'o", "Ben Okri"],
      ["Who wrote Weep Not, Child?", "Ngugi wa Thiong'o", "Chinua Achebe", "Grace Ogot", "Meja Mwangi"],
      ["Which artist cut off part of his ear?", "Vincent van Gogh", "Pablo Picasso", "Claude Monet", "Salvador Dali"],
      ["Who was the first woman to win a Nobel Prize?", "Marie Curie", "Wangari Maathai", "Mother Teresa", "Malala Yousafzai"],
      ["Who was the first human in space?", "Yuri Gagarin", "Neil Armstrong", "Buzz Aldrin", "John Glenn"],
      ["Which ship sank on its first voyage in 1912?", "Titanic", "Lusitania", "Mary Rose", "Endeavour"],
      ["In which year did humans first walk on the Moon?", "1969", "1959", "1979", "1949"],
      ["Which ancient people built the Colosseum?", "Romans", "Greeks", "Egyptians", "Vikings"],
      ["Which wall came down in 1989?", "The Berlin Wall", "The Great Wall", "Hadrian's Wall", "The Western Wall"],
      ["How many years did Nelson Mandela spend in prison?", "27", "17", "10", "35"],
      ["Which actress from Kenya won an Oscar for 12 Years a Slave?", "Lupita Nyong'o", "Viola Davis", "Danai Gurira", "Thandiwe Newton"],
      ["What is the fairy in Peter Pan called?", "Tinker Bell", "Wendy", "Fauna", "Glinda"],
      ["What is the name of Aladdin's monkey?", "Abu", "Iago", "Rajah", "Jafar"],
      ["What kind of animal is Pumbaa?", "Warthog", "Meerkat", "Hyena", "Hippo"],
      ["What is the reindeer in Frozen called?", "Sven", "Olaf", "Hans", "Bruni"],
      ["What is the rat in Ratatouille called?", "Remy", "Emile", "Stuart", "Gusto"],
      ["What kind of car is Lightning McQueen?", "A race car", "A tow truck", "A taxi", "A fire engine"],
      ["Which country does Paddington Bear come from?", "Peru", "Canada", "Russia", "India"],
      ["What does Popeye eat to get strong?", "Spinach", "Carrots", "Bananas", "Fish"],
      ["What is the name of the family in Encanto?", "Madrigal", "Rivera", "Incredible", "Garcia"],
      ["What is Black Panther's home country called?", "Wakanda", "Zamunda", "Genovia", "Narnia"],
      ["What is SpongeBob's pet snail called?", "Gary", "Larry", "Patrick", "Barry"],
      ["In Minecraft, what do creepers do?", "Explode", "Sing", "Swim", "Build houses"],
      ["What colour is Pac-Man?", "Yellow", "Red", "Blue", "Green"],
      ["Which band is Freddie Mercury famous for?", "Queen", "The Beatles", "ABBA", "U2"],
      ["Which country is ABBA from?", "Sweden", "Norway", "Denmark", "Finland"],
      ["Which country is the K-pop group BTS from?", "South Korea", "Japan", "China", "Thailand"],
      ["Which instrument has pedals, strings and is plucked with both hands?", "Harp", "Violin", "Flute", "Trumpet"],
      ["How many lines are in a music staff?", "Five", "Four", "Six", "Seven"],
      ["How many players are in a cricket team?", "Eleven", "Nine", "Ten", "Thirteen"],
      ["How many players from one team are on court in volleyball?", "Six", "Five", "Seven", "Eight"],
      ["In which sport do you hear 'love' for zero?", "Tennis", "Golf", "Cricket", "Judo"],
      ["Which country invented judo?", "Japan", "China", "Brazil", "Thailand"],
      ["What colour belt is a karate expert known for?", "Black", "White", "Yellow", "Green"],
      ["How long is an Olympic swimming pool?", "50 metres", "25 metres", "100 metres", "75 metres"],
      ["Which sport is the Tour de France?", "Cycling", "Running", "Motor racing", "Sailing"],
      ["Which country won the 2023 men's Rugby World Cup?", "South Africa", "New Zealand", "England", "France"],
      ["Who holds the men's 100 metres world record of 9.58 seconds?", "Usain Bolt", "Tyson Gay", "Carl Lewis", "Yohan Blake"],
      ["What is sushi usually wrapped in?", "Seaweed", "Banana leaf", "Lettuce", "Paper"],
      ["Which country is famous for paella?", "Spain", "Italy", "Mexico", "Greece"],
      ["Which cheese goes on a classic pizza?", "Mozzarella", "Cheddar", "Feta", "Brie"],
      ["Which pasta looks like little bow ties?", "Farfalle", "Penne", "Fusilli", "Spaghetti"],
      ["Which fruit is dried to make a prune?", "Plum", "Grape", "Fig", "Date"],
      ["Which drink is made from roasted beans?", "Coffee", "Tea", "Cola", "Lemonade"],
      ["Which of these grows under the ground?", "Carrot", "Tomato", "Pea", "Pumpkin"],
      ["Which spice comes from tree bark?", "Cinnamon", "Pepper", "Ginger", "Chilli"],
      ["What is the most expensive spice by weight?", "Saffron", "Vanilla", "Cardamom", "Cloves"],
      ["Which language has the most native speakers?", "Mandarin Chinese", "English", "Spanish", "Hindi"],
      ["What does 'asante' mean in Swahili?", "Thank you", "Hello", "Goodbye", "Please"],
      ["What does 'bonjour' mean in French?", "Good day", "Good night", "Thank you", "Sorry"],
      ["What does 'gracias' mean in Spanish?", "Thank you", "Please", "Hello", "Cheers"],
      ["Which of these is a palindrome?", "Level", "Lemon", "Letter", "Label"],
      ["Which word is spelt correctly?", "Necessary", "Neccessary", "Necesary", "Neccesary"],
      ["Which word means a fear of spiders?", "Arachnophobia", "Claustrophobia", "Acrophobia", "Hydrophobia"],
      ["Which word means a fear of small spaces?", "Claustrophobia", "Arachnophobia", "Acrophobia", "Nyctophobia"],
      ["Which gemstone is green?", "Emerald", "Ruby", "Sapphire", "Amethyst"],
      ["Which gemstone is usually blue?", "Sapphire", "Ruby", "Emerald", "Topaz"],
      ["How many letters are in the word 'alphabet'?", "Eight", "Seven", "Nine", "Twenty-six"],
      ["How many stripes are on the flag of the United States?", "13", "50", "12", "15"],
      ["What do you call a shape with four equal sides and four right angles?", "Square", "Rectangle", "Triangle", "Kite"],
      ["Which direction does the Sun rise from?", "East", "West", "North", "South"],
    ],
  };
})();
