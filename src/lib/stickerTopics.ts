// 同一内容目录供彩色、线稿和手账三种画风使用。先匹配 Unicode 子类或完整图标名，再匹配图标前缀。
export const topicTree = {
  表情爱心: {
    表情: 'face smile laugh frown angry annoyed meh laughing cat-face monkey-face venetian-mask draw/watch ghost skull',
    爱心: 'heart love-letter',
    情绪: 'emotion',
  },
  人物手势: {
    手势: 'hand hands thumbs person-gesture handshake pointer',
    人物: 'user users person contact person-symbol skin-tone hair-style',
    职业: 'person-role',
    家庭: 'family baby persons-holding-hands',
    运动: 'person-sport activity ball baseball basketball beach boxing fishing football goal golf hockey rugby shuttlecock target tennis weight whistle',
    日常: 'person-activity person-resting',
    角色: 'person-fantasy',
    身体: 'body-parts ear eye fingerprint accessibility brain biceps foot bone mouth',
  },
  动物植物: {
    动物: 'animal panda cat dog rabbit paw squirrel snail turtle rat doghouse',
    飞鸟: 'animal-bird bird feather birdhouse',
    昆虫: 'animal-bug bug worm',
    水生: 'animal-marine fish shell shrimp',
    花朵: 'plant-flower flower rose daisy pollen-flower',
    植物: 'plant-other leaf fern tree trees sprout clover shrub pollen vegan wheat plant hop cannabis',
  },
  天气星空: {
    晴空: 'sun sunny sunrise sunset rainbow clear-day partly-cloudy-day',
    星月: 'moon moonrise moonset star stars sparkles sparkle starry falling eclipse solar clear-night new-moon waxing first-quarter-moon first-quarter-moon-face full-moon full-moon-face new-moon-face waning last-quarter-moon last-quarter-moon-face crescent-moon ringed-planet glowing-star shooting-star milky-way comet galaxy orbit',
    风雨: 'cloud cloudy wind tornado hurricane umbrella weather haze mist thermometer zap snowflake snow raindrops thunderstorms windsock overcast partly fog cyclone closed-umbrella high-voltage snowman droplet droplets parasol',
    光火: 'sky-weather flame fire',
  },
  旅行风景: {
    山海: 'place-geographic mountain volcano wave waves water-wave',
    城市: 'place-building place-religious place-other hotel building landmark house castle church school ferris-wheel tower dam dome factory roller hospital houses lighthouse mosque park store university warehouse bridge tower-control',
    交通: 'transport-ground transport-water transport-air flight plane car bus bike train tram ship anchor sailboat rocket traffic truck rail van ambulance caravan cable-car ev fuel helicopter hot-air-balloon kayak moped motorbike road scooter steering tractor trailer',
    地图: 'place-map map route compass footprints earth globe navigation locate pin-map',
    旅途: 'camera luggage ticket admission-tickets tent backpack travel-tag baggage binoculars hiking tickets signpost',
  },
  美食饮品: {
    餐点: 'food-prepared food-asian food-marine chef drumstick egg pizza popcorn salad sandwich soup ham beef cooking bacon hamburger cheese',
    果蔬: 'food-fruit food-vegetable apple cherry carrot citrus grape banana avocado bean broccoli leafy mango nut',
    甜点: 'food-sweet cake candy cookie croissant dessert donut ice lollipop cupcake chocolate popsicle',
    饮品: 'drink coffee beer cup wine martini milk bottle can glass',
    餐具: 'dishware utensils bowl',
  },
  庆祝活动: {
    庆典: 'event graduation party gift ribbon crown balloon',
    荣誉: 'award-medal award trophy medal certificate podium',
    运动: 'sport volleyball bowling dumbbell',
    游戏: 'game dice gamepad joystick chess playing dices puzzle tic toy sword swords',
    文艺: 'arts-crafts musical-instrument drama music guitar piano drum palette paint theater clapperboard film mic clef boom cassette cinema eighth half headphone headphones headset origami sixteenth turntable metronome speaker',
  },
  手账文具: {
    纸胶带: 'tape',
    书本: 'book-paper notebook book bookmark library scroll notepad',
    信件: 'mail stamp mails mailbox inbox send',
    书写: 'writing pen pencil brush highlighter eraser ruler line drafting paintbrush signature underline',
    办公: 'office clip pin paperclip calendar sticky scissors paper tag tags file folder clipboard archive copy receipt files folders calendars newspaper presentation sheet sticker swatch',
  },
  生活物件: {
    日用: 'household other-object bed lamp door shopping package armchair barrel bath blinds blender box boxes briefcase broom door fan faucet fence flashlight heater lightbulb microwave mirror mop refrigerator rocking shelving shower soap sofa toilet trash washing toothbrush towel boxes-linked',
    服饰: 'clothing glasses handbag hat jacket perfume shirt',
    时间: 'time clock alarm timer hourglass timeline watch',
    数码: 'phone computer sound light-video monitor database mouse wifi bell battery bot server laptop volume radio audio smartphone tv bluetooth keyboard video disc camera-off airplay antenna app cable camcorder cast cctv chip circuit cpu drone earbuds ethernet gpu hdmi image images lens memory microchip network nfc pc picture power projector router satellite screen signal smartphone-off tablet touchpad usb vibrate videotape webcam',
    工具: 'tool lock science medical key flask plug test hard printer anvil axe bandage beaker bolt cog drill germ hammer iv laser magnet microscope pickaxe pill pipette pocket robot scale screw screwdriver settings shovel stethoscope syringe telescope toolbox virus wrench',
    钱包: 'money wallet banknote credit bitcoin coins dollar euro piggy vault',
    其他: '',
  },
  符号旗帜: {
    方向: 'arrow arrows chevrons chevron move corner rotate undo redo carets refresh repeat bring download external forward import log reply shuffle split trending upload',
    图形: 'geometric circle square squares octagon triangle rectangle diamond hexagon dot asterism cone cuboid cylinder diameter ellipse pentagon pyramid shapes squircle torus vector',
    文字: 'math punctuation currency keycap alphanum quote letter type text hash heading plus minus a ampersand ampersands baseline braces brackets case captions code decimals divide equal italics italic languages letters ligature numbers percent pilcrow sigma slash spell strikethrough subscript superscript',
    标志: 'warning transport-sign av-symbol other-symbol gender badge check shield message link search git scan at-sign asterisk x ellipsis ban barcode biohazard checkmark crosshair exclamation info loader messages pause play qr question recycle share siren skip toggle zoom',
    星座: 'religion zodiac',
    旗帜: 'flag country-flag subdivision-flag',
    排版: 'align axis chart layout list panel panels grid menu table margin columns rows layers graph diagram between combine crop expand focus frame fullscreen gallery gap group kanban layer maximize merge minimize proportions ratio scaling separator shrink stretch stroke ungroup',
  },
}

export type Topic = keyof typeof topicTree
export const topics = Object.keys(topicTree) as Topic[]
const lookup = new Map<string, { topic: Topic; subtopic: string }>()
for (const topic of topics) {
  for (const [subtopic, names] of Object.entries(topicTree[topic])) {
    if (names) for (const name of names.split(' ')) lookup.set(name, { topic, subtopic })
  }
}

export function stickerTopic(id: string, subgroup?: string) {
  const key = subgroup ?? id.replace(/^(lucide\/|draw\/|weather\/|fluent\/|nature-|symbol-|travel-)/, '')
  return lookup.get(id) ?? lookup.get(key) ?? lookup.get(key.split('-')[0])
    ?? { topic: '生活物件' as const, subtopic: '其他' }
}
