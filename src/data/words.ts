// Classic and Wild Card words. One line per word:
//
//   Word | classic hint | storyteller hint | sensory hint | other spellings a guess may use
//
// The imposter reads the hint after a short lead-in: "It goes with: brushing",
// "Where or when: bathroom", "What it's like: minty".
//
// These are for real people around a table, some good with words and some not.
// - The word: known to everyone aged ten and up, in any country, with plenty to
//   say about it. If you'd struggle to find three clues, leave it out.
// - Every hint: an everyday word, and a link nobody has to have explained.
// - Something to say: a person who only has the hint can still give a clue that
//   sounds normal at the table.
// - A few possible answers: "It goes with: humps" can only be Camel, while
//   "sand" keeps them guessing. Category is never shown, for the same reason.
// - No rival things for Toothpaste, such as "toothbrush". Clues for the rival
//   are false for the word and get the imposter caught unfairly.
// - One word per hint, and no part of the word itself.
export const WORD_LIST = `
## Food
Pizza|sharing|party|cheesy
Burger|fries|takeaway|juicy|hamburger, cheeseburger
Fries|ketchup|takeaway|crispy|chips, french fries
Ice cream|dessert|beach|cold|gelato
Chocolate|present|Easter|sweet
Popcorn|film|cinema|crunchy
Bread|butter|bakery|crusty|loaf, toast
Cheese|crackers|fridge|smelly
Egg|bacon|breakfast|fragile|eggs
Pancake|lemon|breakfast|flat|pancakes, crepe
Soup|spoon|winter|hot
Salad|diet|lunch|healthy
Pasta|sauce|Italy|soft|spaghetti
Rice|curry|Asia|fluffy
Sushi|fish|Japan|cold
Taco|salsa|Mexico|messy|tacos
Sandwich|cheese|lunchtime|quick
Cake|candles|birthday|sweet
Cookie|milk|bakery|crumbly|biscuit, cookies
Doughnut|sugar|bakery|round|donut
Honey|toast|breakfast|sticky
Apple|pie|lunchbox|crunchy
Banana|smoothie|lunchbox|soft
Lemon|tea|kitchen|sour
Orange|juice|breakfast|round|oranges, satsuma, tangerine
Strawberry|cream|summer|sweet|strawberries
Watermelon|slice|summer|juicy
Grapes|wine|picnic|juicy|grape
Pineapple|juice|island|spiky
Potato|butter|dinner|plain|potatoes, spud
Carrot|peeling|garden|crunchy|carrots
Onion|chopping|kitchen|strong|onions
Garlic|cooking|kitchen|strong
Mushroom|pizza|forest|soft|mushrooms
Chilli|sauce|Mexico|hot|chili, chilli pepper, chili pepper, chile
Coffee|mug|morning|bitter
Tea|biscuits|afternoon|hot
Milk|cereal|breakfast|creamy
Water|thirsty|river|clear
Lemonade|ice|summer|sweet
Ketchup|burger|barbecue|red|tomato sauce, catsup
Salt|cooking|kitchen|white
Butter|toast|breakfast|yellow
Noodles|chopsticks|China|slippery|noodle, ramen

## Animals
Dog|walk|park|friendly|puppy
Cat|milk|sofa|soft|kitten
Horse|racing|countryside|strong|pony
Cow|grass|farm|big
Pig|mud|farm|pink
Sheep|fence|hillside|fluffy|lamb
Goat|beard|mountain|smelly
Chicken|egg|farm|noisy|hen
Duck|bread|pond|noisy
Rabbit|magician|garden|soft|bunny
Mouse|cheese|attic|tiny|mice
Lion|roar|safari|fierce
Tiger|stripes|jungle|fierce
Elephant|ears|safari|huge
Giraffe|zoo|safari|tall
Zebra|stripes|safari|fast
Monkey|climbing|jungle|playful|ape
Gorilla|bananas|jungle|hairy
Bear|honey|forest|dangerous
Wolf|moon|forest|scary
Fox|chicken|night|clever
Kangaroo|tail|Australia|jumpy
Penguin|fish|zoo|chubby
Panda|zoo|forest|cute
Koala|sleeping|Australia|cute
Dolphin|tricks|ocean|clever
Shark|teeth|ocean|dangerous
Whale|boat|ocean|enormous
Octopus|ink|underwater|slimy|squid
Crab|shell|beach|pinchy
Turtle|shell|beach|slow|tortoise
Frog|jumping|pond|slimy|toad
Snake|venom|jungle|scary
Crocodile|teeth|swamp|dangerous|alligator, croc
Spider|legs|corner|scary
Bee|honey|garden|busy|bumblebee
Butterfly|flowers|garden|pretty
Ant|sugar|underground|tiny|ants
Mosquito|bite|holiday|annoying
Owl|feathers|night|quiet
Parrot|pirate|jungle|colourful
Flamingo|feathers|lake|pink
Eagle|nest|cliff|powerful
Bat|vampire|cave|creepy
Snail|shell|garden|slow
Camel|sand|desert|tall
Dinosaur|bones|museum|enormous
Squirrel|climbing|park|quick
Goldfish|tank|bedroom|small
Deer|hunting|forest|gentle|stag, reindeer

## Home
Toothpaste|brushing|bathroom|minty
Toothbrush|dentist|bathroom|small
Toilet|paper|bathroom|smelly|loo, lavatory
Shower|soap|bathroom|wet
Bath|bubbles|evening|relaxing|bathtub, tub
Mirror|makeup|bathroom|shiny
Towel|drying|beach|soft
Soap|hands|sink|slippery
Pillow|feathers|bedroom|soft|cushion
Blanket|sofa|winter|warm|duvet
Bed|sheets|night|comfy
Sofa|television|lounge|comfy|couch, settee
Chair|sitting|classroom|hard
Table|chairs|dinnertime|flat|desk
Carpet|vacuuming|lounge|soft|rug
Lamp|reading|bedside|bright
Light bulb|electricity|ceiling|bright|bulb
Candle|birthday|church|warm
Curtains|window|morning|heavy|curtain, drapes
Door|handle|entrance|wooden
Key|door|pocket|small|keys
Stairs|climbing|hallway|steep|staircase, steps
Ladder|climbing|roof|wobbly
Fridge|leftovers|kitchen|cold|refrigerator, freezer
Oven|baking|kitchen|hot|stove, cooker
Microwave|leftovers|kitchen|quick
Kettle|tea|kitchen|noisy
Toaster|bread|breakfast|hot
Knife|fork|kitchen|sharp
Spoon|cereal|drawer|shiny
Plate|food|dinner|round|dish
Mug|coffee|office|warm|cup
Vacuum cleaner|dust|cupboard|loud|vacuum, hoover
Washing machine|socks|laundry|noisy|washer
Broom|dust|cupboard|long
Umbrella|rain|street|wet
Clock|numbers|wall|round
Scissors|paper|classroom|sharp
Hammer|tools|shed|heavy
Glue|paper|classroom|sticky
Pencil|drawing|classroom|pointy
Book|reading|library|thick
Vase|flowers|windowsill|fragile
Calendar|dates|January|useful

## Clothes
Shoes|laces|hallway|smelly|shoe, trainers, sneakers
Socks|holes|drawer|warm|sock
Boots|mud|winter|heavy|boot, wellies
Sandals|feet|summer|strappy|sandal, flip flops
High heels|dress|party|painful|heels
Hat|sun|summer|floppy|cap
Scarf|knitting|winter|warm
Gloves|fingers|winter|warm|glove, mittens
Jacket|zip|autumn|warm|coat
Jeans|belt|weekend|blue
Dress|dancing|party|pretty
T-shirt|shorts|summer|casual|tee
Shirt|buttons|office|smart
Tie|knot|office|smart|necktie
Suit|tie|wedding|smart|tuxedo
Pyjamas|slippers|bedtime|comfy|pajamas, pjs
Swimsuit|towel|beach|wet|bikini, swimming costume, bathing suit
Belt|trousers|wardrobe|tight
Watch|time|arm|expensive|wristwatch
Ring|love|wedding|shiny
Necklace|gold|anniversary|shiny
Earrings|gift|jeweller|sparkly|earring
Sunglasses|holiday|beach|cool
Glasses|reading|classroom|breakable|spectacles
Handbag|makeup|shopping|expensive|purse, bag
Backpack|books|school|heavy|rucksack
Wallet|money|pocket|leathery
Crown|king|palace|heavy|tiara
Helmet|safety|motorbike|hard
Uniform|rules|school|neat
Wig|costume|theatre|fake
Lipstick|kiss|handbag|red
Perfume|bottle|date|flowery|cologne, aftershave
Nail polish|fingers|salon|shiny|nail varnish

## Places
Beach|towel|holiday|sandy|seaside
Airport|suitcase|holiday|crowded
Hospital|nurse|emergency|clean
School|homework|weekday|noisy
Library|books|studying|quiet
Museum|history|weekend|quiet
Cinema|tickets|evening|dark|movie theater, movie theatre, movies
Restaurant|menu|evening|tasty
Supermarket|food|weekend|busy|grocery store
Bank|money|town|serious
Church|wedding|Sunday|peaceful
Castle|king|hilltop|ancient
Farm|tractor|countryside|smelly
Zoo|cages|weekend|smelly
Park|bench|weekend|green
Playground|children|school|noisy
Swimming pool|splashing|holiday|wet|pool
Gym|muscles|evening|sweaty
Stadium|football|weekend|loud
Hotel|luggage|holiday|comfy
Prison|bars|crime|scary|jail
Post office|queue|town|slow
Bakery|bread|morning|delicious
Pharmacy|medicine|illness|clean|chemist, drugstore
Desert|camel|Egypt|hot
Island|boat|ocean|sunny
Mountain|climbing|winter|high
Jungle|monkeys|Brazil|humid|rainforest
Cave|bats|underground|dark
Theme park|queue|holiday|exciting|amusement park
Theatre|stage|evening|fancy|theater
Office|computer|weekday|boring
Kitchen|cooking|house|messy
Basement|stairs|underground|dark|cellar
Attic|boxes|upstairs|dusty|loft
Garage|car|driveway|messy
Elevator|buttons|hotel|cramped|lift
Bridge|river|city|long
Lighthouse|ships|coast|tall
Graveyard|flowers|night|spooky|cemetery
Bus stop|waiting|morning|boring
Casino|cards|evening|risky
Nightclub|dancing|midnight|loud|club, disco
Factory|machines|town|noisy
University|exams|city|expensive|college

## Jobs
Doctor|medicine|appointment|clever
Nurse|uniform|hospital|kind
Dentist|checkup|appointment|scary
Teacher|homework|classroom|strict
Firefighter|ladder|emergency|brave|fireman
Police officer|uniform|street|serious|policeman, police, cop
Chef|recipe|restaurant|busy|cook
Waiter|menu|restaurant|polite|waitress, server
Baker|flour|dawn|busy
Farmer|tractor|countryside|muddy
Pilot|uniform|airport|calm
Astronaut|rocket|space|brave
Scientist|experiment|laboratory|clever
Artist|canvas|gallery|creative|painter
Singer|microphone|stage|loud
Actor|script|stage|famous|actress
Photographer|camera|wedding|artistic
Journalist|questions|newspaper|curious|reporter
Lawyer|arguing|court|expensive|solicitor, attorney
Judge|decision|court|serious
Builder|bricks|outdoors|strong|construction worker
Plumber|water|bathroom|useful
Electrician|switch|house|careful
Mechanic|engine|garage|oily
Hairdresser|scissors|salon|friendly|barber, hairstylist
Gardener|spade|outdoors|muddy
Lifeguard|swimming|beach|alert
Detective|mystery|crime|clever
Spy|secrets|film|sneaky
Soldier|gun|war|brave
Postman|dog|doorstep|early|mail carrier, mailman, postwoman
Babysitter|children|evening|patient|nanny
Model|clothes|magazine|beautiful
Cleaner|mop|office|tidy|janitor
King|queen|palace|rich
President|speech|America|powerful
Vet|injection|appointment|gentle|veterinarian

## Sport and games
Football|goal|stadium|muddy|soccer
Basketball|jumping|America|tall
Tennis|net|summer|tiring
Golf|ball|countryside|slow
Swimming|floating|lake|tiring
Boxing|gloves|arena|painful
Skiing|snow|mountain|fast
Surfing|board|beach|wet
Skateboard|tricks|park|risky|skateboarding
Running|trainers|morning|tiring|jogging
Yoga|mat|studio|relaxing
Gymnastics|balance|Olympics|bendy
Karate|kicking|Japan|painful|martial arts, judo
Fishing|boat|lake|boring
Climbing|rope|mountain|scary|rock climbing
Volleyball|net|beach|jumpy
Rugby|tackle|stadium|rough
Ice skating|falling|winter|slippery|skating
Dancing|music|wedding|fun
Bowling|ball|weekend|noisy
Darts|board|pub|sharp
Chess|board|tournament|slow
Poker|money|casino|sneaky
Puzzle|pieces|evening|tricky|jigsaw, jigsaw puzzle
Hide and seek|counting|childhood|sneaky
Dice|numbers|casino|lucky|die
Video game|controller|bedroom|addictive|computer game
Trampoline|jumping|garden|bouncy
Swing|pushing|playground|fun|swings
Kite|string|beach|windy
Medal|winner|Olympics|shiny
Trophy|winner|shelf|shiny
Referee|whistle|pitch|unpopular|umpire
Camping|marshmallows|summer|uncomfortable
Frisbee|throwing|park|round

## Travel
Car|driving|motorway|fast
Bus|ticket|town|crowded
Train|ticket|station|long
Plane|wings|holiday|noisy|airplane, aeroplane, jet
Helicopter|pilot|sky|loud
Boat|captain|harbour|wobbly|ship
Submarine|captain|underwater|cramped
Bicycle|helmet|countryside|wobbly|bike
Motorbike|helmet|road|loud|motorcycle
Taxi|driver|airport|expensive|cab
Ambulance|siren|accident|fast
Fire engine|siren|emergency|red|fire truck
Tractor|farmer|field|slow
Truck|driver|motorway|huge|lorry
Rocket|astronaut|space|powerful
Hot air balloon|floating|sky|peaceful
Scooter|children|street|quick
Canoe|paddle|river|wobbly|kayak
Suitcase|clothes|airport|heavy|luggage
Passport|photo|airport|small
Map|treasure|explorer|folded
Tent|sleeping|festival|cold
Traffic light|waiting|street|colourful|traffic lights, stoplight
Seatbelt|safety|car|tight
Wheel|spinning|garage|round
Compass|sailor|hiking|useful
Postcard|stamp|holiday|flat
Tourist|camera|holiday|lost
Ticket|queue|concert|paper
Parachute|jumping|sky|scary
Cruise ship|cabin|holiday|luxurious|cruise
Tunnel|train|underground|dark

## Nature
Sun|sunglasses|summer|hot
Moon|stars|night|bright
Star|wish|night|sparkly|stars
Rain|clouds|autumn|wet
Snow|gloves|winter|cold
Snowman|hat|winter|cold
Thunder|rain|storm|loud
Lightning|electricity|storm|bright
Rainbow|weather|sky|colourful
Wind|kite|autumn|strong
Fog|headlights|morning|spooky|mist
Cloud|rain|sky|fluffy
Volcano|danger|island|hot
Earthquake|damage|city|scary
Tornado|damage|countryside|scary|twister
River|bridge|valley|long|stream
Lake|swans|countryside|calm
Ocean|waves|holiday|deep|sea
Waterfall|cliff|jungle|loud
Forest|walking|countryside|green|woods
Tree|climbing|park|tall
Leaf|tree|autumn|green|leaves
Flower|vase|spring|pretty|flowers
Rose|romance|Valentine|red
Sunflower|seeds|summer|tall
Cactus|pot|desert|spiky
Grass|cows|garden|green|lawn
Mud|boots|farm|messy
Sand|bucket|beach|soft
Ice|drinks|winter|slippery
Fire|smoke|camping|hot
Seashell|collecting|beach|pretty|shell
Diamond|ring|jeweller|expensive
Gold|ring|treasure|expensive
Shadow|following|afternoon|dark
Sunset|romance|beach|beautiful
Feather|bird|pillow|soft
Nest|eggs|treetop|cosy

## Life
Birthday|cake|yearly|happy
Wedding|cake|church|romantic|marriage
Christmas|presents|December|magical|xmas
Halloween|sweets|night|spooky
New Year|party|midnight|hopeful|new year's eve
Fireworks|bang|night|colourful
Balloon|string|birthday|squeaky
Present|ribbon|birthday|exciting
Party|music|weekend|loud
Concert|band|summer|loud
Karaoke|microphone|bar|embarrassing
Clown|makeup|birthday|creepy
Circus|animals|tent|exciting
Puppet|show|theatre|creepy
Teddy bear|cuddle|childhood|soft|teddy
Doll|dressing|childhood|creepy
Rollercoaster|screaming|holiday|scary
Joke|laughter|party|silly
Kiss|love|wedding|romantic
Hug|friends|airport|warm|cuddle
Selfie|phone|holiday|awkward
Secret|friends|diary|private
Dream|sleeping|night|strange
Holiday|suitcase|summer|relaxing|vacation
First date|flowers|restaurant|awkward
Baby|crying|home|tiny
Music|headphones|radio|loud|song
Money|shopping|bank|useful|cash
Exam|studying|classroom|stressful|test
Homework|teacher|evening|boring
Haircut|scissors|salon|short
Tattoo|needle|arm|painful
Sleepover|pillows|weekend|fun
Barbecue|sausages|summer|smoky|bbq
Picnic|blanket|park|sunny

## Stories
Dragon|knight|cave|scary
Unicorn|rainbow|fairytale|magical
Vampire|bat|night|pale
Zombie|biting|graveyard|slow
Ghost|Halloween|mansion|scary
Witch|magic|Halloween|ugly
Wizard|magic|castle|wise
Magician|cards|stage|clever
Mermaid|swimming|ocean|beautiful
Pirate|treasure|ship|rough
Knight|sword|castle|brave
Princess|crown|castle|beautiful
Superhero|flying|city|strong
Alien|planet|space|green|extraterrestrial
Monster|nightmare|bedtime|scary
Giant|footsteps|castle|loud
Fairy|wings|garden|tiny
Genie|magic|palace|powerful
Robot|batteries|future|metallic
Time machine|history|future|impossible
Treasure|pirate|island|valuable
Angel|wings|heaven|kind
Pyramid|tomb|Egypt|ancient|pyramids
Skeleton|bones|museum|thin
Ninja|sword|Japan|quiet
Cowboy|horse|desert|tough
Santa|presents|December|generous|santa claus, father christmas
Werewolf|moon|midnight|hairy
Fairy tale|princess|bedtime|magical

## Gadgets
Phone|charger|pocket|addictive|mobile, smartphone, cell phone, mobile phone
Laptop|typing|office|expensive|computer
Keyboard|typing|office|flat
Television|sofa|evening|flat|tv, telly
Camera|smile|holiday|expensive
Headphones|music|bus|loud|earphones, earbuds
Radio|music|car|old
Microphone|singing|stage|loud|mic
Speaker|music|party|loud|speakers
Printer|paper|office|annoying
Calculator|maths|classroom|useful
Telescope|moon|night|long
Drone|camera|sky|noisy
Password|computer|login|secret
Email|computer|office|quick
Internet|videos|everywhere|fast
Emoji|feelings|texting|funny
Battery|charging|torch|small|batteries
Alarm clock|ringing|morning|annoying|alarm
Fan|air|summer|windy
Flashlight|camping|night|bright|torch
Remote control|television|sofa|lost|remote
Thermometer|doctor|illness|breakable
Magnet|metal|fridge|strong
Hair dryer|styling|bathroom|loud

## Body
Heart|love|Valentine|red
Brain|memory|school|clever
Teeth|smile|dentist|white|tooth
Nose|tissue|winter|runny
Eyes|glasses|mirror|round|eye
Ears|music|concert|soft|ear
Hand|writing|greeting|warm|hands
Foot|walking|beach|ticklish|feet
Knee|bending|playground|bony|knees
Beard|shaving|face|scratchy
Moustache|shaving|face|hairy|mustache
Hair|brush|salon|long
Blood|vampire|hospital|red
Muscle|weights|gym|strong|muscles
Tongue|food|mouth|wet
Stomach|ache|dinnertime|hungry|belly, tummy
Sneeze|tissue|winter|loud|sneezing
Bandage|cut|hospital|tight|plaster
Medicine|spoon|illness|horrible
Injection|needle|clinic|painful|shot, jab
Snoring|sleeping|night|annoying|snore
Yawn|tired|bedtime|long|yawning
Wrinkles|skin|grandparents|old|wrinkle
`;
