// Classic and Wild Card words. One line per word:
//
//   Word | classic hint | storyteller hint | sensory hint | other spellings a guess may use
//
// How to write a good line
// - The word: known to everyone aged ten and up, in any country, and easy to
//   describe with many different single words.
// - Classic: something people link with it. Storyteller: where or when it turns
//   up. Sensory: how it looks, sounds, feels, tastes or smells.
// - All three sit at the same distance: a few good guesses, never only one, and
//   never so far that the imposter is lost. Avoid the trademark: "humps" can
//   only be Camel, "thirsty" could be several things. Players never see the
//   category, because category plus hint nearly always names the word.
// - The bluff test: the first things an imposter would say from the hint should
//   also be true of the word. So never a rival object: "toothbrush" for
//   Toothpaste makes them say "bristles", which is false. "Bathroom" makes them
//   say "sink", which is true.
// - One word per hint. No part of the word itself.
export const WORD_LIST = `
## Food
Pizza|topping|party|cheesy
Burger|grill|takeaway|juicy|hamburger, cheeseburger
Fries|salty|takeaway|crispy|chips, french fries
Ice cream|dessert|summer|frozen|gelato
Chocolate|gift|Easter|smooth
Popcorn|snack|film|crunchy
Bread|bakery|lunch|crusty|loaf, toast
Cheese|dairy|sandwich|smelly
Egg|shell|breakfast|runny|eggs
Pancake|flat|weekend|warm|pancakes, crepe
Soup|spoon|winter|steaming
Salad|fresh|lunch|leafy
Pasta|sauce|Italy|chewy|spaghetti
Rice|grain|dinner|fluffy
Sushi|roll|restaurant|cold
Taco|filling|Mexico|spicy|tacos
Sandwich|filling|lunch|layered
Cake|dessert|celebration|spongy
Cookie|snack|afternoon|crumbly|biscuit, cookies
Doughnut|round|bakery|sugary|donut
Honey|toast|breakfast|sticky
Apple|healthy|lunchbox|crunchy
Banana|energy|lunchbox|mushy
Lemon|squeeze|kitchen|sour
Strawberry|jam|summer|juicy|strawberries
Watermelon|fruit|picnic|juicy
Grapes|cheese|picnic|juicy|grape
Pineapple|topping|tropical|spiky
Potato|vegetable|roast|earthy|potatoes, spud
Carrot|healthy|dinner|crunchy|carrots
Onion|chopping|kitchen|stinging|onions
Garlic|breath|kitchen|smelly
Mushroom|cap|forest|earthy|mushrooms
Chilli|spice|Mexico|burning|chili, chilli pepper, chili pepper, chile
Coffee|drink|morning|bitter
Tea|drink|afternoon|steaming
Milk|drink|breakfast|creamy
Lemonade|drink|summer|sweet
Ketchup|bottle|barbecue|tangy|tomato sauce, catsup
Salt|flavour|dinner|grainy
Butter|melting|breakfast|creamy
Noodles|eating|restaurant|slippery|noodle, ramen

## Animals
Dog|loyal|park|excitable|puppy
Cat|independent|sofa|soft|kitten
Horse|riding|farm|muscly|pony
Cow|grass|field|heavy
Pig|farm|countryside|muddy
Sheep|wool|hillside|fluffy|lamb
Chicken|roast|farm|feathery|hen
Duck|swimming|pond|feathery
Rabbit|ears|garden|soft|bunny
Mouse|cheese|attic|tiny|mice
Lion|wild|safari|roaring
Tiger|hunter|jungle|stripy
Elephant|memory|safari|wrinkly
Giraffe|tall|safari|spotty
Zebra|herd|safari|stripy
Monkey|climbing|jungle|noisy|ape
Gorilla|strength|jungle|hairy
Bear|hibernate|forest|furry
Wolf|hunter|forest|hairy
Fox|clever|night|bushy
Kangaroo|jumping|outback|furry
Penguin|bird|ice|waddling
Panda|rare|zoo|furry
Koala|sleepy|treetop|cuddly
Dolphin|clever|ocean|splashing
Shark|danger|ocean|toothy
Whale|giant|ocean|enormous
Octopus|ink|ocean|slimy|squid
Crab|shell|beach|hard
Turtle|shell|beach|slow|tortoise
Frog|jumping|pond|slimy|toad
Snake|danger|grass|smooth
Crocodile|jaws|swamp|scaly|alligator, croc
Spider|fear|corner|hairy
Bee|busy|garden|noisy|bumblebee
Butterfly|flying|garden|fluttering
Ant|worker|picnic|tiny|ants
Mosquito|annoying|summer|itchy
Owl|feathers|night|quiet
Parrot|feathers|jungle|colourful
Flamingo|bird|lake|pink
Eagle|prey|mountain|soaring
Bat|flying|cave|flapping
Snail|trail|garden|slimy
Camel|riding|desert|dusty
Dinosaur|extinct|museum|scaly
Squirrel|climbing|park|bushy
Goldfish|pet|bowl|shiny
Hedgehog|hiding|garden|prickly

## Home
Toothpaste|squeeze|bathroom|minty
Toothbrush|routine|bathroom|bristly
Toilet|private|bathroom|smelly|loo, lavatory
Shower|shampoo|bathroom|steamy
Bath|relaxing|evening|warm|bathtub, tub
Mirror|checking|bathroom|shiny
Towel|folding|beach|fluffy
Soap|hygiene|sink|slippery
Pillow|head|bedroom|squishy|cushion
Blanket|cover|bedtime|cosy|duvet
Bed|sleep|night|comfy
Sofa|sitting|evening|comfy|couch, settee
Chair|furniture|classroom|hard
Table|furniture|dinner|flat|desk
Carpet|floor|lounge|soft|rug
Lamp|switch|bedside|glowing
Light bulb|electricity|ceiling|glowing|bulb
Candle|romance|dinner|flickering
Curtains|privacy|morning|heavy|curtain, drapes
Door|handle|entrance|creaky
Key|metal|pocket|jangling|keys
Stairs|climbing|hallway|creaky|staircase, steps
Ladder|climbing|roof|wobbly
Fridge|snack|kitchen|cold|refrigerator, freezer
Oven|baking|kitchen|hot|stove, cooker
Microwave|leftovers|kitchen|beeping
Kettle|boiling|kitchen|steaming
Toaster|slices|breakfast|crumby
Knife|blade|kitchen|sharp
Spoon|eating|dinner|metallic
Plate|meal|dinner|round|dish
Mug|handle|office|warm|cup
Vacuum cleaner|chore|cupboard|noisy|vacuum, hoover
Washing machine|chore|weekend|spinning|washer
Broom|sweeping|kitchen|bristly
Umbrella|rain|storm|dripping
Clock|time|wall|ticking
Scissors|craft|classroom|sharp
Hammer|building|garage|heavy
Glue|mending|classroom|sticky
Pencil|sketch|classroom|thin
Book|reading|bedtime|papery
Vase|bouquet|windowsill|fragile
Calendar|planning|office|flat

## Clothes
Shoes|walking|hallway|leathery|shoe, trainers, sneakers
Socks|clothing|drawer|stretchy|sock
Boots|hiking|winter|muddy|boot, wellies
Sandals|walking|summer|airy|sandal, flip flops
High heels|tall|wedding|clicking|heels
Hat|shade|summer|floppy|cap
Scarf|neck|winter|knitted
Gloves|cold|winter|snug|glove, mittens
Jacket|clothing|autumn|warm|coat
Jeans|casual|weekend|tough
Dress|clothing|party|flowing
T-shirt|slogan|summer|cottony|tee
Shirt|collar|office|crisp
Tie|formal|office|silky|necktie
Suit|clothing|wedding|smart|tuxedo
Pyjamas|sleeping|bedtime|comfy|pajamas, pjs
Swimsuit|water|pool|wet|bikini, swimming costume, bathing suit
Belt|clothing|waist|leathery
Watch|time|jeweller|ticking|wristwatch
Ring|circle|wedding|sparkly
Necklace|chain|anniversary|sparkly
Earrings|pair|jeweller|dangling|earring
Sunglasses|eyes|beach|dark
Glasses|frame|reading|clear|spectacles
Handbag|strap|shopping|leathery|purse, bag
Backpack|carrying|school|heavy|rucksack
Wallet|cards|pocket|leathery
Crown|royal|palace|jewelled|tiara
Helmet|safety|motorbike|hard
Uniform|rules|school|smart
Wig|disguise|theatre|itchy
Lipstick|colour|handbag|smooth
Perfume|gift|airport|scented|cologne, aftershave
Nail polish|colour|salon|glossy|nail varnish

## Places
Beach|relaxing|holiday|sandy|seaside
Airport|waiting|holiday|busy
Hospital|illness|emergency|serious
School|teacher|morning|noisy
Library|borrowing|studying|quiet
Museum|learning|weekend|quiet
Cinema|trailer|evening|dark|movie theater, movie theatre, movies
Restaurant|menu|anniversary|delicious
Supermarket|food|weekend|busy|grocery store
Bank|queue|town|serious
Church|candles|Sunday|echoing
Castle|king|battle|stony
Farm|animals|countryside|muddy
Zoo|animals|weekend|noisy
Park|walk|weekend|green
Playground|slide|afternoon|noisy
Swimming pool|lifeguard|holiday|splashing|pool
Gym|effort|January|sweaty
Stadium|match|weekend|noisy
Hotel|key|holiday|comfy
Prison|locked|crime|grim|jail
Police station|cell|arrest|serious
Post office|parcel|town|busy
Bakery|bread|morning|delicious
Pharmacy|medicine|flu|clinical|chemist, drugstore
Desert|thirsty|adventure|scorching
Island|palm|shipwreck|sandy
Mountain|climbing|adventure|steep
Jungle|vines|explorer|humid|rainforest
Cave|hiding|explorer|dark
Theme park|rides|holiday|thrilling|amusement park
Theatre|stage|evening|clapping|theater
Office|desk|weekday|boring
Kitchen|cooking|dinnertime|sizzling
Basement|stairs|storage|dark|cellar
Attic|boxes|storage|dusty|loft
Garage|car|repair|oily
Lift|buttons|skyscraper|cramped|elevator
Bridge|crossing|river|high
Lighthouse|ship|storm|flashing
Graveyard|flowers|funeral|spooky|cemetery
Bus stop|waiting|morning|rainy
Casino|luck|holiday|flashing
Nightclub|music|midnight|loud|club, disco
Factory|workers|shift|noisy
University|degree|graduation|studious|college

## Jobs
Doctor|patient|appointment|reassuring
Nurse|patient|hospital|caring
Dentist|fear|appointment|noisy
Teacher|homework|classroom|strict
Firefighter|brave|emergency|smoky|fireman
Police officer|uniform|emergency|stern|policeman, police, cop
Chef|knife|restaurant|busy|cook
Waiter|carrying|restaurant|polite|waitress, server
Baker|dough|morning|floury
Farmer|early|countryside|muddy
Pilot|captain|airport|calm
Astronaut|training|mission|floating
Scientist|discovery|laboratory|clever
Artist|canvas|gallery|colourful|painter
Singer|microphone|concert|tuneful
Actor|famous|theatre|dramatic|actress
Photographer|camera|wedding|flashing
Journalist|interview|newspaper|nosy|reporter
Lawyer|argument|courtroom|smart|solicitor, attorney
Judge|decision|television|stern
Builder|bricks|outdoors|dusty|construction worker
Plumber|emergency|bathroom|dripping
Electrician|repair|house|sparking
Mechanic|engine|garage|oily
Hairdresser|mirror|salon|chatty|barber, hairstylist
Gardener|spade|spring|muddy
Lifeguard|whistle|beach|alert
Detective|mystery|night|observant
Spy|secret|mission|sneaky
Soldier|uniform|battle|disciplined
Postman|letters|doorstep|cheerful|mail carrier, mailman, postwoman
Babysitter|children|evening|playful|nanny
Model|photo|magazine|glamorous
Cleaner|mop|office|spotless|janitor
King|rich|castle|majestic
President|speech|election|powerful
Vet|animals|appointment|gentle|veterinarian

## Sport and games
Football|team|stadium|muddy|soccer
Basketball|team|court|bouncy
Tennis|net|summer|grunting
Golf|swing|countryside|quiet
Swimming|exercise|holiday|wet
Boxing|punch|ring|bruising
Skiing|speed|holiday|cold
Surfing|wave|beach|salty
Skateboard|tricks|park|rolling|skateboarding
Running|race|marathon|sweaty|jogging
Yoga|stretching|studio|calm
Gymnastics|somersault|Olympics|bendy
Karate|kick|Japan|sudden|martial arts, judo
Fishing|waiting|lake|peaceful
Climbing|rope|mountain|chalky|rock climbing
Volleyball|net|beach|jumping
Rugby|team|stadium|muddy
Ice skating|spin|winter|slippery|skating
Dancing|music|wedding|sweaty
Bowling|shoes|birthday|noisy
Darts|target|pub|pointy
Chess|thinking|tournament|silent
Poker|cards|casino|tense
Jigsaw|patience|table|cardboard|puzzle, jigsaw puzzle
Hide and seek|counting|childhood|giggling
Dice|luck|casino|rattling|die
Video game|level|bedroom|addictive|computer game
Trampoline|somersault|garden|bouncy
Swing|pushing|playground|whooshing|swings
Kite|string|beach|fluttering
Medal|winning|Olympics|shiny
Trophy|winning|cabinet|shiny
Referee|decision|match|strict|umpire
Archery|aim|medieval|silent
Camping|tent|countryside|crackling
Frisbee|catch|park|spinning

## Travel
Car|driver|motorway|rumbling
Bus|driver|commute|crowded
Train|ticket|commute|fast
Plane|wings|holiday|roaring|airplane, aeroplane, jet
Helicopter|pilot|rescue|whirring
Boat|sailing|harbour|rocking|ship
Submarine|diving|navy|cramped
Bicycle|exercise|countryside|wobbly|bike
Motorbike|engine|highway|roaring|motorcycle
Taxi|paying|city|chatty|cab
Ambulance|patient|emergency|wailing
Fire engine|rescue|emergency|loud|fire truck
Tractor|slow|farm|rumbling
Truck|cargo|motorway|heavy|lorry
Rocket|countdown|space|loud
Hot air balloon|basket|sunrise|floating
Scooter|handlebars|pavement|whizzing
Canoe|balance|river|wobbly|kayak
Suitcase|packing|holiday|heavy|luggage
Passport|photo|airport|important
Map|lost|adventure|folded
Tent|sleeping|festival|flapping
Traffic light|waiting|city|colourful|traffic lights, stoplight
Seatbelt|safety|journey|tight
Wheel|car|garage|spinning
Anchor|sailor|harbour|rusty
Compass|direction|hiking|wobbling
Postcard|stamp|holiday|glossy
Tourist|camera|holiday|sunburnt
Ticket|paying|concert|papery
Parachute|brave|sky|billowing
Cruise ship|passengers|holiday|luxurious|cruise
Tunnel|train|underground|echoing

## Nature
Sun|heat|summer|blazing
Moon|astronaut|night|glowing
Star|wish|night|bright|stars
Rain|weather|autumn|wet
Snow|weather|winter|frozen
Snowman|carrot|winter|cold
Thunder|storm|night|rumbling
Lightning|danger|storm|bright
Rainbow|weather|sunshine|colourful
Wind|sail|autumn|whistling
Fog|weather|morning|thick|mist
Cloud|weather|sky|fluffy
Volcano|danger|island|hot
Earthquake|damage|disaster|scary
Tornado|damage|disaster|spinning|twister
River|bank|valley|flowing|stream
Lake|fishing|countryside|still
Ocean|swimming|voyage|salty|sea
Waterfall|cliff|jungle|crashing
Forest|trees|adventure|green|woods
Tree|climbing|park|tall
Leaf|falling|autumn|rustling|leaves
Flower|petals|spring|scented|flowers
Rose|gift|Valentine|scented
Sunflower|tall|summer|yellow
Cactus|spikes|desert|prickly
Grass|green|garden|ticklish|lawn
Mud|boots|farm|squelchy
Sand|digging|beach|gritty
Ice|melting|winter|slippery
Fire|flames|camping|crackling
Seashell|collecting|beach|smooth|shell
Diamond|ring|robbery|sparkling
Gold|treasure|jeweller|gleaming
Shadow|following|evening|dark
Sunset|photo|evening|orange
Feather|wing|nest|ticklish
Nest|eggs|treetop|twiggy

## Life
Birthday|candles|yearly|excited
Wedding|promise|summer|emotional|marriage
Christmas|family|December|twinkling|xmas
Halloween|disguise|autumn|spooky
New Year|countdown|party|noisy|new year's eve
Fireworks|display|night|loud
Balloon|floating|birthday|squeaky
Present|surprise|birthday|wrapped
Party|guests|weekend|loud
Concert|band|festival|loud
Karaoke|singing|party|embarrassing
Clown|makeup|party|colourful
Circus|show|tent|loud
Puppet|strings|theatre|floppy
Teddy bear|comfort|childhood|soft|teddy
Doll|toy|childhood|smooth
Rollercoaster|brave|holiday|thrilling
Joke|laughing|school|funny
Kiss|romance|mistletoe|soft
Hug|arms|reunion|warm|cuddle
Selfie|pose|holiday|smiling
Secret|promise|friendship|whispered
Dream|imagination|night|blurry
Holiday|planning|summer|relaxing|vacation
First date|nerves|restaurant|awkward
Exam|nerves|school|silent|test
Homework|teacher|evening|boring
Haircut|scissors|salon|snipping
Tattoo|ink|studio|painful
Sleepover|friends|midnight|giggling
Barbecue|smoke|garden|sizzling|bbq
Picnic|sharing|park|sunny

## Stories
Dragon|knight|cave|fiery
Unicorn|magical|childhood|sparkly
Vampire|blood|castle|pale
Zombie|dead|graveyard|groaning
Ghost|invisible|night|chilly
Witch|magic|forest|cackling
Wizard|magic|tower|wise
Magician|rabbit|theatre|mysterious
Mermaid|swimming|ocean|scaly
Pirate|parrot|island|rough
Knight|brave|castle|shiny
Princess|royal|castle|elegant
Superhero|disguise|city|strong
Villain|plot|lair|cackling|bad guy
Alien|spaceship|space|weird|extraterrestrial
Monster|fear|bedtime|growling
Giant|huge|castle|loud
Fairy|wand|woodland|sparkly
Genie|magic|lamp|smoky
Robot|programmed|future|metallic
Time machine|history|future|whirring
Treasure|hidden|island|glittering
Angel|wings|Christmas|gentle
Mummy|ancient|Egypt|dusty
Skeleton|spooky|museum|bony
Ninja|sword|Japan|silent
Cowboy|horse|desert|dusty
Santa|beard|December|jolly|santa claus, father christmas
Werewolf|curse|moonlight|hairy
Crystal ball|fortune|carnival|cloudy
Fairy tale|princess|bedtime|magical

## Gadgets
Phone|message|pocket|smooth|mobile, smartphone, cell phone, mobile phone
Laptop|screen|office|foldable|computer
Keyboard|letters|office|clicking
Television|programme|evening|bright|tv, telly
Camera|memory|holiday|clicking
Headphones|music|commute|snug|earphones, earbuds
Radio|station|car|crackling
Microphone|voice|stage|booming|mic
Speaker|volume|party|booming|speakers
Printer|paper|office|noisy
Calculator|sums|classroom|beeping
Telescope|planets|night|distant
Microscope|cells|laboratory|magnified
Drone|camera|sky|buzzing
Password|private|office|hidden
Email|reply|office|instant
Internet|connection|everywhere|fast
Emoji|message|chat|yellow
Battery|power|torch|heavy|batteries
Alarm clock|waking|morning|loud|alarm
Fan|cooling|summer|breezy
Torch|emergency|camping|bright|flashlight
Remote control|buttons|sofa|clicking|remote
Thermometer|fever|kitchen|thin
Magnet|sticking|fridge|strong
Satellite|signal|space|distant
Hair dryer|styling|salon|hot

## Body
Heart|love|exercise|warm
Brain|thinking|exam|squishy
Teeth|biting|dentist|white|tooth
Nose|breathing|flu|runny
Eyes|tears|optician|blinking|eye
Hand|fingers|greeting|warm|hands
Thumb|finger|gripping|stubby|thumbs
Knee|bending|proposal|bony|knees
Beard|shaving|barber|scratchy
Moustache|lip|barber|ticklish|mustache
Hair|brushing|salon|silky
Blood|donation|injury|red
Muscle|lifting|gym|aching|muscles
Tongue|licking|mouth|wet
Stomach|digestion|dinnertime|rumbling|belly, tummy
Sneeze|germs|illness|sudden|sneezing
Bandage|healing|hospital|tight|plaster
Medicine|dose|illness|nasty
Injection|nerves|clinic|painful|shot, jab
Snoring|annoying|night|loud|snore
Yawn|contagious|classroom|sleepy|yawning
Wrinkles|skin|grandparents|creased|wrinkle
Freckles|skin|summer|dotted
`;
