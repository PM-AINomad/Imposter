// The word list. One line per word:
//
//   Word | close hint | medium hint | vague hint | other spellings a guess may use
//
// How to write a good line
// - The word: known to everyone aged ten and up, in any country, and easy to
//   describe with many different single words.
// - A hint is where or when you meet the thing, what you do with it, or how it
//   feels. It is never a rival object: "toothbrush" for Toothpaste makes the
//   imposter say "bristles", which is false. "Bathroom" makes them say "sink",
//   which is true.
// - The bluff test: the first things an imposter would say from the hint should
//   also be true of the word.
// - Close leaves a few possible answers, medium about ten, vague dozens.
// - One word per hint. No part of the word itself.
export const WORD_LIST = `
## Food
Pizza|slice|party|sharing
Burger|grill|takeaway|messy|hamburger, cheeseburger
Fries|salty|side|crispy|chips, french fries
Ice cream|frozen|summer|treat|gelato
Chocolate|melting|gift|craving
Popcorn|salty|cinema|sharing
Bread|crust|bakery|everyday|loaf
Cheese|dairy|sandwich|smelly
Egg|cracking|breakfast|fragile|eggs
Pancake|syrup|breakfast|flat|pancakes, crepe
Soup|spoon|winter|comfort
Salad|bowl|healthy|fresh
Pasta|sauce|Italy|comfort|spaghetti
Rice|grain|dinner|plain
Sushi|raw|Japan|delicate
Taco|spicy|Mexico|messy|tacos
Sandwich|filling|lunch|quick
Cake|icing|birthday|sweet
Cookie|crumbs|baking|temptation|biscuit, cookies
Doughnut|hole|bakery|treat|donut
Honey|sticky|jar|golden
Apple|crunchy|orchard|healthy
Banana|peel|bunch|soft
Lemon|sour|slice|fresh
Strawberry|jam|summer|sweet|strawberries
Watermelon|seeds|picnic|juicy
Grapes|wine|bunch|round|grape
Pineapple|spiky|tropical|juice
Potato|roasted|farm|plain|potatoes, spud
Carrot|root|crunchy|healthy|carrots
Onion|tears|chopping|layers|onions
Garlic|breath|kitchen|strong
Mushroom|cap|forest|earthy|mushrooms
Chilli|burning|spice|brave|chili, chilli pepper, chili pepper, chile
Coffee|beans|morning|energy
Tea|kettle|afternoon|warm
Milk|cow|breakfast|white
Lemonade|ice|summer|refreshing
Ketchup|squeeze|table|red|tomato sauce, catsup
Salt|sprinkle|sea|tiny
Butter|spreading|fridge|smooth
Noodles|slurping|bowl|long|noodle, ramen

## Animals
Dog|walk|loyal|family|puppy
Cat|whiskers|independent|quiet|kitten
Horse|riding|farm|strong|pony
Cow|grazing|farm|slow
Pig|mud|farm|messy
Sheep|wool|field|soft|lamb
Chicken|eggs|farm|noisy|hen
Duck|pond|feathers|floating
Rabbit|burrow|ears|shy|bunny
Mouse|squeak|tiny|quiet|mice
Lion|roaring|safari|brave
Tiger|stripes|jungle|fierce
Elephant|tusks|safari|heavy
Giraffe|neck|safari|tall
Zebra|stripes|safari|pattern
Monkey|swinging|jungle|cheeky|ape
Gorilla|chest|jungle|powerful
Bear|honey|forest|sleepy
Wolf|howling|pack|night
Fox|sly|night|orange
Kangaroo|pouch|Australia|jumping
Penguin|waddling|ice|formal
Panda|bamboo|China|rare
Koala|cuddly|Australia|sleepy
Dolphin|leaping|ocean|clever
Shark|fin|ocean|danger
Whale|enormous|ocean|singing
Octopus|arms|ocean|clever|squid
Crab|claws|beach|sideways
Turtle|shell|ocean|slow|tortoise
Frog|hopping|pond|green|toad
Snake|venom|scales|silent
Crocodile|jaws|river|patient|alligator, croc
Spider|legs|corner|creepy
Bee|sting|garden|busy|bumblebee
Butterfly|wings|garden|delicate
Ant|marching|tiny|teamwork|ants
Mosquito|itchy|summer|annoying
Owl|wise|night|forest
Parrot|repeating|tropical|bright
Flamingo|pink|lake|balance
Eagle|soaring|mountain|proud
Bat|cave|night|spooky
Snail|trail|garden|slow
Camel|desert|thirsty|patient
Dinosaur|fossil|museum|ancient
Squirrel|nuts|park|quick
Goldfish|bowl|pet|forgetful
Hedgehog|spikes|garden|shy

## Home
Toothpaste|minty|bathroom|morning
Toothbrush|scrubbing|bathroom|morning
Toilet|seat|bathroom|private|loo, lavatory
Shower|steam|bathroom|singing
Bath|bubbles|relaxing|warm|bathtub, tub
Mirror|glass|bathroom|honest
Towel|drying|beach|soft
Soap|bubbles|sink|clean
Pillow|feathers|bedroom|soft|cushion
Blanket|wrapped|sofa|snug|duvet
Bed|sheets|sleep|comfort
Sofa|cushions|guests|lazy|couch, settee
Chair|legs|classroom|tired
Table|legs|dinner|flat|desk
Carpet|floor|stain|soft|rug
Lamp|switch|bedside|glowing
Light bulb|bright|ceiling|idea|bulb
Candle|wax|dinner|calm
Curtains|window|privacy|hanging|curtain, drapes
Door|knocking|entrance|welcome
Key|lock|pocket|lost|keys
Stairs|banister|climbing|tiring|staircase, steps
Ladder|climbing|painting|careful
Fridge|cold|kitchen|humming|refrigerator, freezer
Oven|baking|kitchen|heat|stove, cooker
Microwave|beep|kitchen|quick
Kettle|boiling|kitchen|waiting
Toaster|crumbs|breakfast|hot
Knife|sharp|kitchen|careful
Spoon|soup|drawer|shiny
Plate|stack|dinner|round|dish
Mug|coffee|kitchen|warm|cup
Vacuum cleaner|carpet|noisy|chore|vacuum, hoover
Washing machine|spinning|laundry|noisy|washer
Broom|sweeping|floor|chore
Umbrella|rain|hallway|forgotten
Clock|ticking|wall|late
Scissors|cutting|paper|sharp
Hammer|nail|toolbox|loud
Glue|sticky|school|messy
Pencil|sharpen|school|wooden
Book|pages|library|quiet
Vase|flowers|fragile|elegant
Calendar|dates|wall|planning

## Clothes
Shoes|laces|pair|walking|shoe, trainers, sneakers
Socks|feet|pair|missing|sock
Boots|puddle|winter|heavy|boot, wellies
Sandals|toes|summer|light|sandal, flip flops
High heels|painful|wedding|tall|heels
Hat|head|sun|stylish|cap
Scarf|neck|winter|wrapped
Gloves|fingers|winter|pair|glove, mittens
Jacket|zip|outdoors|layers|coat
Jeans|blue|pockets|casual
Dress|twirling|party|elegant
T-shirt|sleeves|casual|cotton|tee
Shirt|buttons|office|smart
Tie|knot|office|formal|necktie
Suit|tailor|wedding|serious|tuxedo
Pyjamas|sleepover|bedtime|comfy|pajamas, pjs
Swimsuit|pool|summer|stretchy|bikini, swimming costume, bathing suit
Belt|buckle|waist|tight
Watch|strap|time|expensive
Ring|finger|promise|shiny
Necklace|chain|gift|sparkle
Earrings|piercing|pair|sparkle|earring
Sunglasses|squinting|beach|cool
Glasses|lenses|reading|clever|spectacles
Handbag|strap|shopping|full|purse, bag
Backpack|straps|school|heavy|rucksack
Wallet|cards|pocket|leather
Crown|jewels|palace|heavy|tiara
Helmet|safety|bicycle|hard
Uniform|matching|school|rules
Wig|fake|costume|itchy
Lipstick|kissing|handbag|red
Perfume|spraying|gift|attractive|cologne, aftershave
Nail polish|fingers|salon|glossy|nail varnish

## Places
Beach|sand|sunshine|relaxing|seaside
Airport|passport|luggage|waiting
Hospital|nurse|emergency|worry
School|teacher|bell|memories
Library|shelves|quiet|knowledge
Museum|statue|history|quiet
Cinema|trailer|screen|dark|movie theater, movie theatre, movies
Restaurant|menu|evening|hungry
Supermarket|aisle|shopping|list|grocery store
Bank|vault|money|serious
Church|bells|wedding|peaceful
Castle|moat|history|stone
Farm|tractor|animals|muddy
Zoo|cages|animals|family
Park|bench|picnic|fresh
Playground|slide|children|laughter
Swimming pool|lanes|splashing|wet|pool
Gym|weights|sweat|motivation
Stadium|match|crowd|loud
Hotel|reception|luggage|temporary
Prison|bars|guard|lonely|jail
Police station|cell|arrest|nervous
Post office|stamps|queue|errand
Bakery|pastries|oven|smell
Pharmacy|medicine|cough|helpful|chemist, drugstore
Desert|sand|thirst|empty
Island|palm|shipwreck|alone
Mountain|peak|snow|challenge
Jungle|vines|humid|wild|rainforest
Cave|echo|dark|hidden
Theme park|rides|queue|screaming|amusement park
Theatre|curtain|stage|applause|theater
Office|desk|meeting|boring
Kitchen|sink|cooking|busy
Basement|stairs|storage|dark|cellar
Attic|boxes|storage|dusty|loft
Garage|car|tools|storage
Lift|buttons|floors|awkward|elevator
Bridge|river|crossing|high
Lighthouse|cliff|warning|lonely
Graveyard|tombstone|spooky|silent|cemetery
Bus stop|bench|timetable|waiting
Casino|chips|luck|risky
Nightclub|dancing|music|loud|club, disco
Factory|machines|workers|noisy
University|lecture|degree|expensive|college

## Jobs
Doctor|checkup|appointment|trust
Nurse|injection|shifts|caring
Dentist|drill|appointment|nervous
Teacher|whiteboard|homework|patient
Firefighter|hose|rescue|brave|fireman
Police officer|siren|arrest|authority|policeman, police, cop
Chef|apron|kitchen|pressure|cook
Waiter|tray|tips|polite|waitress, server
Baker|dough|early|warm
Farmer|tractor|field|hardworking
Pilot|cockpit|uniform|calm
Astronaut|helmet|floating|dream
Scientist|experiment|laboratory|clever
Artist|canvas|gallery|creative|painter
Singer|microphone|stage|famous
Actor|script|stage|pretending|actress
Photographer|posing|wedding|moment
Journalist|interview|headline|curious|reporter
Lawyer|courtroom|argument|expensive|solicitor, attorney
Judge|sentence|courtroom|fair
Builder|bricks|helmet|strong|construction worker
Plumber|pipe|leak|emergency
Electrician|wires|spark|careful
Mechanic|engine|garage|greasy
Hairdresser|scissors|mirror|chatty|barber, hairstylist
Gardener|spade|flowers|outdoors
Lifeguard|whistle|pool|alert
Detective|clues|mystery|clever
Spy|gadget|secret|sneaky
Soldier|marching|orders|discipline
Postman|parcel|doorbell|routine|mail carrier, mailman, postwoman
Babysitter|children|evening|responsible|nanny
Model|runway|photos|beautiful
Cleaner|mop|bucket|tidy|janitor
King|throne|palace|power
President|speech|election|power
Vet|pets|appointment|gentle|veterinarian

## Sport and games
Football|goal|stadium|passion|soccer
Basketball|dribbling|court|tall
Tennis|racket|court|summer
Golf|hole|grass|patience
Swimming|goggles|pool|breath
Boxing|knockout|ring|painful
Skiing|snow|mountain|fast
Surfing|wave|beach|balance
Skateboard|wheels|ramp|balance|skateboarding
Running|race|sweat|breathless|jogging
Yoga|mat|stretching|calm
Gymnastics|somersault|mat|flexible
Karate|belt|kicking|discipline|martial arts, judo
Fishing|hook|lake|patience
Climbing|rope|mountain|grip|rock climbing
Volleyball|net|beach|jumping
Rugby|tackle|mud|tough
Ice skating|blades|winter|graceful|skating
Dancing|music|party|sweaty
Bowling|lane|shoes|heavy
Darts|target|wall|aim
Chess|queen|board|thinking
Poker|bluffing|cards|risky
Jigsaw|pieces|table|patience|puzzle, jigsaw puzzle
Hide and seek|counting|children|giggling
Dice|rolling|board|luck|die
Video game|controller|screen|addictive|computer game
Trampoline|bouncing|garden|joy
Swing|pushing|playground|childhood|swings
Kite|string|wind|freedom
Medal|podium|winner|proud
Trophy|shelf|winner|shiny
Referee|whistle|rules|unpopular|umpire
Archery|arrow|target|focus
Camping|tent|outdoors|adventure
Frisbee|throwing|park|flat

## Travel
Car|steering|road|freedom
Bus|driver|ticket|crowded
Train|tracks|platform|journey
Plane|wings|holiday|high|airplane, aeroplane, jet
Helicopter|blades|rescue|loud
Boat|deck|lake|floating|ship
Submarine|periscope|underwater|cramped
Bicycle|pedals|helmet|balance|bike
Motorbike|engine|leather|dangerous|motorcycle
Taxi|meter|city|expensive|cab
Ambulance|siren|emergency|urgent
Fire engine|hose|siren|red|fire truck
Tractor|farm|mud|slow
Truck|cargo|road|heavy|lorry
Rocket|launch|countdown|power|spaceship
Hot air balloon|basket|floating|sunrise
Scooter|handlebars|city|quick
Canoe|paddle|river|narrow|kayak
Suitcase|wheels|packing|heavy|luggage
Passport|stamp|border|identity
Map|folding|directions|lost
Tent|pegs|outdoors|cramped
Traffic light|red|road|waiting|traffic lights, stoplight
Seatbelt|click|car|safety
Wheel|spinning|car|round|tyre, tire
Anchor|dropping|ship|heavy
Compass|north|hiking|lost
Postcard|stamp|beach|memories
Tourist|camera|map|lost
Ticket|scanning|concert|entry
Parachute|jumping|falling|brave
Cruise ship|cabin|ocean|luxury|cruise
Tunnel|train|dark|echo

## Nature
Sun|burning|summer|bright
Moon|tides|night|romantic
Star|twinkling|night|wish|stars
Rain|puddle|clouds|gloomy
Snow|shovel|winter|silent
Snowman|melting|winter|temporary
Thunder|rumble|storm|scary
Lightning|flash|storm|sudden
Rainbow|arch|sky|hope
Wind|blowing|autumn|invisible
Fog|thick|morning|mystery|mist
Cloud|fluffy|sky|shapes|clouds
Volcano|explosion|mountain|danger
Earthquake|shaking|disaster|sudden
Tornado|spinning|disaster|fear|twister
River|current|bridge|flowing|stream
Lake|swans|fishing|calm
Ocean|waves|salt|deep|sea
Waterfall|splashing|rocks|powerful
Forest|trees|hiking|lost|woods
Tree|branches|shade|tall
Leaf|autumn|branch|green|leaves
Flower|petals|garden|pretty|flowers
Rose|thorns|romance|red
Sunflower|seeds|yellow|tall
Cactus|prickly|desert|survivor
Grass|mowing|garden|green|lawn
Mud|puddle|rain|messy
Sand|digging|beach|everywhere
Ice|slippery|drinks|clear
Fire|smoke|warmth|danger
Seashell|listening|beach|pretty|shell
Diamond|ring|expensive|forever
Gold|mining|treasure|precious
Shadow|sunlight|following|dark
Sunset|horizon|beach|romantic
Feather|bird|tickling|light
Nest|twigs|bird|cosy

## Life
Birthday|candles|cake|older
Wedding|bouquet|church|tears|marriage
Christmas|decorations|presents|family|xmas
Halloween|pumpkin|costume|spooky
New Year|countdown|midnight|promise|new year's eve
Fireworks|bang|celebration|sparkle
Balloon|helium|party|fragile
Present|ribbon|birthday|surprise|gift
Party|dancing|music|noisy
Concert|crowd|stage|loud|gig
Karaoke|microphone|lyrics|embarrassing
Clown|makeup|circus|creepy
Circus|acrobat|tent|amazing
Puppet|strings|show|controlled
Teddy bear|cuddling|childhood|soft|teddy
Doll|pretend|childhood|creepy
Rollercoaster|loop|screaming|brave
Joke|punchline|laughing|awkward
Kiss|lips|romance|nervous
Hug|arms|goodbye|warm|cuddle
Selfie|pose|phone|vain
Secret|whispering|trust|hidden
Dream|sleep|strange|imagination
Holiday|suitcase|sunshine|escape|vacation
First date|restaurant|nervous|romantic|date
Exam|silence|studying|stress|test
Homework|teacher|deadline|boring
Haircut|scissors|salon|fresh
Tattoo|needle|skin|permanent
Sleepover|pillows|friends|late
Barbecue|smoke|garden|summer|bbq
Picnic|blanket|park|sunshine

## Stories
Dragon|fire|cave|legend
Unicorn|horn|rainbow|magical
Vampire|biting|midnight|pale
Zombie|biting|graveyard|slow
Ghost|sheet|haunted|invisible
Witch|potion|spell|evil
Wizard|wand|spell|wise
Magician|vanishing|trick|mystery
Mermaid|tail|ocean|beautiful
Pirate|eyepatch|ship|fearless
Knight|shield|castle|brave
Princess|tower|castle|elegant
Superhero|cape|rescue|powerful
Villain|laugh|plot|evil|bad guy
Alien|spaceship|planet|unknown|extraterrestrial
Monster|claws|hiding|scary
Giant|footsteps|clumsy|huge
Fairy|wings|wish|tiny
Genie|lamp|wishes|trapped
Robot|metal|future|cold
Time machine|past|future|impossible
Treasure|chest|island|lucky
Angel|wings|heaven|gentle
Mummy|bandages|pyramid|ancient
Skeleton|ribs|Halloween|creepy
Ninja|sword|shadow|silent
Cowboy|lasso|desert|tough
Santa|chimney|beard|generous|santa claus, father christmas
Werewolf|moon|hairy|curse
Crystal ball|fortune|future|mystery
Fairy tale|princess|bedtime|magical

## Gadgets
Phone|screen|pocket|addictive|mobile, smartphone, cell phone, mobile phone
Laptop|keyboard|office|folding|computer
Keyboard|typing|desk|clicking
Television|remote|sofa|evening|tv, telly
Camera|lens|tourist|memories
Headphones|ears|music|private|earphones, earbuds
Radio|station|car|voices
Microphone|singer|stage|loud|mic
Speaker|bass|party|loud|speakers
Printer|paper|office|frustrating
Calculator|numbers|exam|quick
Telescope|stars|distance|curious
Microscope|tiny|laboratory|detail
Drone|propellers|filming|buzzing
Password|typing|secret|forgotten
Email|inbox|office|unread
Internet|browser|connection|endless
Emoji|face|texting|playful|emojis
Battery|charging|remote|empty|batteries
Alarm clock|ringing|bedside|annoying|alarm
Fan|blades|summer|breeze
Torch|beam|camping|dark|flashlight
Remote control|buttons|sofa|lost|remote
Thermometer|fever|weather|rising
Magnet|sticking|metal|attraction
Satellite|orbit|signal|distant
Hair dryer|hot|salon|noisy

## Body
Heart|beating|love|fragile
Brain|thinking|memory|complicated
Teeth|smile|dentist|white|tooth
Nose|smelling|tissue|middle
Eyes|blinking|tears|pair|eye
Hand|fingers|waving|helpful|hands
Thumb|hitchhiking|texting|short|thumbs
Knee|bending|scrape|joint|knees
Beard|razor|chin|scratchy
Moustache|lip|shaving|stylish|mustache
Hair|washing|shampoo|long
Blood|vein|injury|red
Muscle|lifting|gym|strong|muscles
Tongue|tasting|mouth|wet
Stomach|digesting|hungry|round|belly, tummy
Sneeze|tissue|dust|sudden|sneezing
Bandage|wound|nurse|wrapped|plaster
Medicine|spoon|illness|bitter
Injection|needle|nurse|brave|shot, jab, vaccine
Snoring|nose|night|annoying|snore
Yawn|tired|mouth|contagious|yawning
Wrinkles|skin|age|wisdom|wrinkle
Freckles|cheeks|sun|dots
`;
