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
//   never so far that the imposter is lost.
// - The bluff test: the first things an imposter would say from the hint should
//   also be true of the word. So never a rival object: "toothbrush" for
//   Toothpaste makes them say "bristles", which is false. "Bathroom" makes them
//   say "sink", which is true.
// - One word per hint. No part of the word itself.
export const WORD_LIST = `
## Food
Pizza|slice|party|cheesy
Burger|grill|takeaway|juicy|hamburger, cheeseburger
Fries|salty|takeaway|crispy|chips, french fries
Ice cream|scoop|summer|frozen|gelato
Chocolate|craving|Easter|melting
Popcorn|sharing|cinema|crunchy
Bread|baker|sandwich|crusty|loaf, toast
Cheese|dairy|sandwich|smelly
Egg|cracking|breakfast|runny|eggs
Pancake|flipping|breakfast|syrupy|pancakes, crepe
Soup|spoon|winter|steaming
Salad|healthy|lunch|leafy
Pasta|sauce|Italy|slippery|spaghetti
Rice|grain|Asia|fluffy
Sushi|raw|Japan|fishy
Taco|filling|Mexico|spicy|tacos
Sandwich|filling|lunch|layered
Cake|icing|birthday|spongy
Cookie|baking|snack|crumbly|biscuit, cookies
Doughnut|hole|bakery|sugary|donut
Honey|jar|beehive|sticky
Apple|pie|orchard|crunchy
Banana|peel|jungle|mushy
Lemon|squeeze|drinks|sour
Strawberry|jam|summer|juicy|strawberries
Watermelon|seeds|picnic|juicy
Grapes|bunch|vineyard|juicy|grape
Pineapple|juice|tropical|spiky
Potato|mashed|farm|starchy|potatoes, spud
Carrot|root|garden|crunchy|carrots
Onion|chopping|kitchen|stinging|onions
Garlic|breath|kitchen|smelly
Mushroom|cap|forest|earthy|mushrooms
Chilli|spice|Mexico|burning|chili, chilli pepper, chili pepper, chile
Coffee|beans|morning|bitter
Tea|leaves|afternoon|steaming
Milk|dairy|breakfast|creamy
Lemonade|ice|summer|fizzy
Ketchup|squeeze|barbecue|tangy|tomato sauce, catsup
Salt|sprinkle|sea|grainy
Butter|spreading|breakfast|creamy
Noodles|chopsticks|Asia|slurping|noodle, ramen

## Animals
Dog|loyal|park|barking|puppy
Cat|whiskers|sofa|purring|kitten
Horse|riding|stable|galloping|pony
Cow|milk|field|mooing
Pig|bacon|farm|muddy
Sheep|flock|hillside|woolly|lamb
Chicken|eggs|farm|clucking|hen
Duck|feathers|pond|quacking
Rabbit|hopping|burrow|fluffy|bunny
Mouse|trap|attic|squeaky|mice
Lion|pride|safari|roaring
Tiger|hunter|jungle|stripy
Elephant|tusks|safari|wrinkly
Giraffe|neck|safari|towering
Zebra|herd|safari|stripy
Monkey|cheeky|jungle|swinging|ape
Gorilla|strength|jungle|hairy
Bear|claws|forest|growling
Wolf|pack|forest|howling
Fox|sly|night|bushy
Kangaroo|pouch|Australia|bouncy
Penguin|flock|Antarctica|waddling
Panda|bamboo|China|furry
Koala|tree|Australia|cuddly
Dolphin|clever|ocean|clicking
Shark|fin|ocean|toothy
Whale|spout|ocean|enormous
Octopus|arms|ocean|slimy|squid
Crab|claws|beach|crunchy
Turtle|shell|beach|slow|tortoise
Frog|jumping|pond|croaking|toad
Snake|venom|desert|hissing
Crocodile|jaws|swamp|scaly|alligator, croc
Spider|legs|corner|hairy
Bee|sting|garden|buzzing|bumblebee
Butterfly|wings|garden|fluttering
Ant|worker|picnic|tiny|ants
Mosquito|bite|summer|itchy
Owl|wise|night|hooting
Parrot|beak|jungle|squawking
Flamingo|leg|lake|pink
Eagle|prey|mountain|soaring
Bat|vampire|cave|flapping
Snail|shell|garden|slimy
Camel|humps|desert|dusty
Dinosaur|extinct|museum|scaly
Squirrel|nuts|park|bushy
Goldfish|pet|bowl|shiny
Hedgehog|curl|garden|prickly

## Home
Toothpaste|tube|bathroom|minty
Toothbrush|dentist|bathroom|bristly
Toilet|flush|bathroom|gurgling|loo, lavatory
Shower|shampoo|bathroom|steamy
Bath|bubbles|evening|warm|bathtub, tub
Mirror|reflection|bathroom|shiny
Towel|drying|beach|fluffy
Soap|washing|sink|slippery
Pillow|head|bedroom|squishy|cushion
Blanket|cover|winter|cosy|duvet
Bed|sleep|night|comfy
Sofa|cushions|lounge|squishy|couch, settee
Chair|legs|classroom|creaky
Table|legs|dinner|flat|desk
Carpet|floor|lounge|soft|rug
Lamp|switch|bedside|glowing
Light bulb|idea|ceiling|glowing|bulb
Candle|wax|dinner|flickering
Curtains|window|morning|swishing|curtain, drapes
Door|handle|entrance|creaky
Key|lock|pocket|jangling|keys
Stairs|climbing|hallway|creaky|staircase, steps
Ladder|climbing|roof|wobbly
Fridge|leftovers|kitchen|humming|refrigerator, freezer
Oven|baking|kitchen|hot|stove, cooker
Microwave|leftovers|kitchen|beeping
Kettle|tea|kitchen|whistling
Toaster|slices|breakfast|crumby
Knife|blade|kitchen|sharp
Spoon|stirring|dinner|curved
Plate|meal|dinner|round|dish
Mug|handle|office|warm|cup
Vacuum cleaner|dust|carpet|roaring|vacuum, hoover
Washing machine|clothes|laundry|spinning|washer
Broom|sweeping|kitchen|bristly
Umbrella|handle|storm|dripping
Clock|time|wall|ticking
Scissors|cutting|classroom|sharp
Hammer|nail|toolbox|banging
Glue|mending|classroom|sticky
Pencil|drawing|classroom|scratchy
Book|chapter|library|papery
Vase|bouquet|windowsill|fragile
Calendar|dates|January|papery

## Clothes
Shoes|laces|shop|squeaky|shoe, trainers, sneakers
Socks|pair|drawer|stretchy|sock
Boots|hiking|winter|heavy|boot, wellies
Sandals|toes|summer|flapping|sandal, flip flops
High heels|tall|wedding|clicking|heels
Hat|head|racecourse|floppy|cap
Scarf|neck|winter|knitted
Gloves|fingers|winter|snug|glove, mittens
Jacket|zip|autumn|padded|coat
Jeans|pockets|weekend|tough
Dress|zip|party|flowing
T-shirt|slogan|summer|cottony|tee
Shirt|collar|office|crisp
Tie|knot|office|silky|necktie
Suit|tailor|wedding|crisp|tuxedo
Pyjamas|sleeping|bedtime|comfy|pajamas, pjs
Swimsuit|goggles|pool|stretchy|bikini, swimming costume, bathing suit
Belt|buckle|waist|leathery
Watch|time|jeweller|ticking|wristwatch
Ring|finger|proposal|sparkly
Necklace|chain|anniversary|sparkly
Earrings|piercing|jeweller|dangling|earring
Sunglasses|shade|beach|dark
Glasses|lenses|optician|blurry|spectacles
Handbag|strap|shopping|leathery|purse, bag
Backpack|straps|school|heavy|rucksack
Wallet|cards|pocket|leathery
Crown|royal|palace|jewelled|tiara
Helmet|protection|motorbike|hard
Uniform|badge|school|matching
Wig|bald|theatre|itchy
Lipstick|kiss|handbag|waxy
Perfume|bottle|airport|scented|cologne, aftershave
Nail polish|fingers|salon|glossy|nail varnish

## Places
Beach|towel|holiday|sandy|seaside
Airport|passport|holiday|echoing
Hospital|nurse|emergency|beeping
School|teacher|morning|noisy
Library|shelves|studying|quiet
Museum|history|weekend|echoing
Cinema|trailer|evening|dark|movie theater, movie theatre, movies
Restaurant|menu|anniversary|delicious
Supermarket|trolley|weekend|bright|grocery store
Bank|money|robbery|marble
Church|prayer|wedding|echoing
Castle|king|battle|stony
Farm|animals|countryside|muddy
Zoo|animals|weekend|smelly
Park|bench|picnic|grassy
Playground|slide|breaktime|squealing
Swimming pool|lanes|holiday|splashing|pool
Gym|weights|January|sweaty
Stadium|match|weekend|roaring
Hotel|reception|holiday|plush
Prison|guard|crime|clanging|jail
Police station|cell|arrest|serious
Post office|stamps|queue|papery
Bakery|bread|morning|delicious
Pharmacy|medicine|flu|clinical|chemist, drugstore
Desert|camel|adventure|scorching
Island|palm|shipwreck|sandy
Mountain|climber|adventure|rocky
Jungle|vines|explorer|humid|rainforest
Cave|bats|explorer|echoing
Theme park|rides|holiday|screaming|amusement park
Theatre|stage|evening|clapping|theater
Office|desk|weekday|boring
Kitchen|cooking|dinnertime|sizzling
Basement|stairs|storage|dark|cellar
Attic|boxes|storage|dusty|loft
Garage|car|repair|oily
Lift|buttons|skyscraper|cramped|elevator
Bridge|crossing|river|high
Lighthouse|ship|storm|flashing
Graveyard|tombstone|funeral|spooky|cemetery
Bus stop|timetable|commute|rainy
Casino|chips|Vegas|flashing
Nightclub|dancing|midnight|loud|club, disco
Factory|machines|shift|noisy
University|degree|graduation|studious|college

## Jobs
Doctor|patient|appointment|reassuring
Nurse|patient|hospital|caring
Dentist|teeth|appointment|drilling
Teacher|homework|classroom|strict
Firefighter|ladder|rescue|smoky|fireman
Police officer|badge|crime|stern|policeman, police, cop
Chef|apron|restaurant|sizzling|cook
Waiter|tray|restaurant|polite|waitress, server
Baker|dough|morning|floury
Farmer|tractor|countryside|muddy
Pilot|captain|airport|calm
Astronaut|rocket|space|floating
Scientist|experiment|laboratory|bubbling
Artist|canvas|gallery|colourful|painter
Singer|microphone|concert|tuneful
Actor|script|theatre|dramatic|actress
Photographer|camera|wedding|flashing
Journalist|interview|newspaper|nosy|reporter
Lawyer|contract|courtroom|arguing|solicitor, attorney
Judge|verdict|courtroom|stern
Builder|bricks|scaffolding|dusty|construction worker
Plumber|pipes|leak|dripping
Electrician|wires|powercut|sparking
Mechanic|engine|garage|oily
Hairdresser|scissors|salon|chatty|barber, hairstylist
Gardener|spade|spring|muddy
Lifeguard|whistle|beach|alert
Detective|clues|murder|observant
Spy|gadget|mission|sneaky
Soldier|army|battle|marching
Postman|letters|doorstep|punctual|mail carrier, mailman, postwoman
Babysitter|children|evening|playful|nanny
Model|fashion|runway|glamorous
Cleaner|mop|office|spotless|janitor
King|throne|palace|majestic
President|speech|election|powerful
Vet|animals|appointment|gentle|veterinarian

## Sport and games
Football|goal|stadium|muddy|soccer
Basketball|hoop|court|bouncing
Tennis|serve|court|grunting
Golf|club|countryside|grassy
Swimming|goggles|pool|splashing
Boxing|punch|ring|bruising
Skiing|slope|holiday|snowy
Surfing|wave|beach|salty
Skateboard|tricks|ramp|rolling|skateboarding
Running|race|marathon|sweaty|jogging
Yoga|pose|studio|stretchy
Gymnastics|somersault|Olympics|bendy
Karate|belt|Japan|kicking|martial arts, judo
Fishing|hook|lake|patient
Climbing|rope|mountain|chalky|rock climbing
Volleyball|net|beach|jumping
Rugby|tackle|stadium|muddy
Ice skating|spin|winter|slippery|skating
Dancing|music|wedding|sweaty
Bowling|strike|birthday|crashing
Darts|target|pub|pointy
Chess|king|tournament|silent
Poker|bluff|casino|tense
Jigsaw|pieces|rainy|cardboard|puzzle, jigsaw puzzle
Hide and seek|counting|childhood|giggling
Dice|luck|casino|rattling|die
Video game|controller|console|addictive|computer game
Trampoline|somersault|garden|bouncy
Swing|pushing|playground|whooshing|swings
Kite|string|beach|fluttering
Medal|winner|Olympics|shiny
Trophy|winner|cabinet|shiny
Referee|rules|match|whistling|umpire
Archery|target|medieval|twanging
Camping|tent|countryside|crackling
Frisbee|catch|park|spinning

## Travel
Car|driver|motorway|rumbling
Bus|driver|commute|crowded
Train|tracks|station|rumbling
Plane|wings|holiday|roaring|airplane, aeroplane, jet
Helicopter|pilot|rescue|whirring
Boat|captain|harbour|rocking|ship
Submarine|captain|underwater|cramped
Bicycle|pedals|countryside|wobbly|bike
Motorbike|engine|highway|roaring|motorcycle
Taxi|meter|city|honking|cab
Ambulance|patient|emergency|wailing
Fire engine|ladder|emergency|wailing|fire truck
Tractor|plough|farm|rumbling
Truck|cargo|motorway|heavy|lorry
Rocket|launch|space|blazing
Hot air balloon|basket|sunrise|floating
Scooter|handlebars|pavement|whizzing
Canoe|paddle|river|wobbly|kayak
Suitcase|packing|holiday|heavy|luggage
Passport|border|airport|stamped
Map|directions|explorer|folded
Tent|pegs|festival|flapping
Traffic light|signal|junction|flashing|traffic lights, stoplight
Seatbelt|safety|car|clicking
Wheel|car|garage|spinning
Anchor|sailor|harbour|rusty
Compass|north|hiking|wobbling
Postcard|stamp|holiday|glossy
Tourist|camera|holiday|sunburnt
Ticket|entry|concert|papery
Parachute|jump|skydive|billowing
Cruise ship|cabin|holiday|luxurious|cruise
Tunnel|train|underground|echoing

## Nature
Sun|heat|summer|blazing
Moon|astronaut|night|glowing
Star|wish|night|twinkling|stars
Rain|clouds|autumn|dripping
Snow|sledge|winter|crunchy
Snowman|scarf|winter|melting
Thunder|storm|night|rumbling
Lightning|bolt|storm|flashing
Rainbow|gold|sunshine|colourful
Wind|sail|autumn|whistling
Fog|headlights|morning|thick|mist
Cloud|weather|sky|fluffy
Volcano|lava|island|rumbling
Earthquake|damage|disaster|shaking
Tornado|damage|disaster|spinning|twister
River|bank|valley|flowing|stream
Lake|swans|countryside|still
Ocean|ship|voyage|salty|sea
Waterfall|cliff|jungle|crashing
Forest|trees|fairytale|leafy|woods
Tree|branches|park|leafy
Leaf|branch|autumn|rustling|leaves
Flower|petals|spring|scented|flowers
Rose|thorns|Valentine|scented
Sunflower|seeds|summer|yellow
Cactus|spikes|desert|prickly
Grass|mowing|garden|ticklish|lawn
Mud|boots|farm|squelchy
Sand|castle|beach|gritty
Ice|skating|winter|slippery
Fire|flames|camping|crackling
Seashell|collecting|beach|smooth|shell
Diamond|ring|robbery|sparkling
Gold|treasure|jeweller|gleaming
Shadow|following|sunshine|dark
Sunset|horizon|evening|orange
Feather|wing|nest|ticklish
Nest|eggs|treetop|twiggy

## Life
Birthday|candles|yearly|excited
Wedding|vows|church|tearful|marriage
Christmas|presents|December|twinkling|xmas
Halloween|costume|October|spooky
New Year|resolution|midnight|cheering|new year's eve
Fireworks|display|midnight|banging
Balloon|helium|birthday|squeaky
Present|surprise|birthday|wrapped
Party|guests|weekend|loud
Concert|band|festival|loud
Karaoke|lyrics|bar|embarrassing
Clown|tricks|circus|colourful
Circus|acrobat|tent|amazing
Puppet|strings|theatre|wooden
Teddy bear|hug|childhood|fuzzy|teddy
Doll|pretend|childhood|plastic
Rollercoaster|loop|funfair|screaming
Joke|punchline|comedian|funny
Kiss|romance|mistletoe|wet
Hug|arms|reunion|warm|cuddle
Selfie|pose|holiday|smiling
Secret|promise|diary|whispered
Dream|imagination|night|blurry
Holiday|suitcase|summer|relaxing|vacation
First date|romance|restaurant|awkward
Exam|revision|classroom|silent|test
Homework|teacher|evening|boring
Haircut|scissors|salon|snipping
Tattoo|ink|studio|painful
Sleepover|friends|midnight|giggling
Barbecue|sausages|garden|smoky|bbq
Picnic|basket|park|grassy

## Stories
Dragon|knight|cave|fiery
Unicorn|horn|rainbow|sparkly
Vampire|fangs|midnight|pale
Zombie|brains|graveyard|groaning
Ghost|haunting|mansion|chilly
Witch|spell|Halloween|cackling
Wizard|spell|tower|bearded
Magician|trick|stage|dazzling
Mermaid|tail|ocean|scaly
Pirate|treasure|ship|gruff
Knight|armour|castle|clanking
Princess|crown|castle|elegant
Superhero|cape|rescue|muscly
Villain|plot|lair|cackling|bad guy
Alien|spaceship|space|slimy|extraterrestrial
Monster|fear|bedtime|growling
Giant|beanstalk|castle|stomping
Fairy|wand|woodland|sparkly
Genie|wishes|desert|smoky
Robot|machine|future|metallic
Time machine|history|future|whirring
Treasure|map|island|glittering
Angel|wings|heaven|glowing
Mummy|tomb|Egypt|dusty
Skeleton|bones|Halloween|rattling
Ninja|sword|Japan|silent
Cowboy|horse|desert|dusty
Santa|presents|December|jolly|santa claus, father christmas
Werewolf|curse|moonlight|hairy
Crystal ball|fortune|carnival|cloudy
Fairy tale|princess|bedtime|magical

## Gadgets
Phone|charger|pocket|buzzing|mobile, smartphone, cell phone, mobile phone
Laptop|screen|office|foldable|computer
Keyboard|letters|office|clicking
Television|channel|evening|bright|tv, telly
Camera|lens|holiday|clicking
Headphones|music|commute|snug|earphones, earbuds
Radio|station|car|crackling
Microphone|voice|stage|booming|mic
Speaker|volume|party|booming|speakers
Printer|ink|office|jamming
Calculator|sums|classroom|beeping
Telescope|planets|night|distant
Microscope|cells|laboratory|magnified
Drone|camera|sky|buzzing
Password|account|login|secret
Email|inbox|office|pinging
Internet|browsing|worldwide|fast
Emoji|message|chat|yellow
Battery|charge|torch|dead|batteries
Alarm clock|snooze|morning|ringing|alarm
Fan|blades|summer|breezy
Torch|batteries|camping|bright|flashlight
Remote control|buttons|sofa|clicking|remote
Thermometer|temperature|illness|rising
Magnet|attraction|fridge|metallic
Satellite|signal|space|orbiting
Hair dryer|styling|salon|hot

## Body
Heart|love|Valentine|beating
Brain|thinking|exam|squishy
Teeth|smile|dentist|white|tooth
Nose|breathing|flu|runny
Eyes|sight|optician|blinking|eye
Hand|fingers|greeting|warm|hands
Thumb|grip|texting|stubby|thumbs
Knee|bending|proposal|bony|knees
Beard|shaving|barber|bristly
Moustache|lip|barber|ticklish|mustache
Hair|brushing|salon|silky
Blood|vein|injury|red
Muscle|lifting|gym|aching|muscles
Tongue|licking|mouth|wet
Stomach|digestion|dinnertime|rumbling|belly, tummy
Sneeze|tissue|springtime|sudden|sneezing
Bandage|wound|hospital|stretchy|plaster
Medicine|cure|pharmacy|bitter
Injection|vaccine|clinic|painful|shot, jab
Snoring|sleeping|night|rumbling|snore
Yawn|boredom|bedtime|tired|yawning
Wrinkles|skin|grandparents|creased|wrinkle
Freckles|cheeks|summer|dotted
`;
