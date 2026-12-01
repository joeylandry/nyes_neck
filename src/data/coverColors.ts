/**
 * The color each product opens on in the shop, on category pages and on its
 * own product page, by Shopify product ID. Picked so the grid reads as a mix of
 * Cape Cod colors (harbor blues, sea greens, reds, sunset warms) rather than a
 * wall of black and gray. Use the color's name exactly as it appears in the
 * store.
 *
 * The homepage "Our Favorites" grid is not affected: it keeps the colors in
 * FAVORITE_START_COLORS (src/data/favoritePicks.ts). Products left out here
 * open on their brightest color automatically (see getProductDefaultColor).
 */
export const COVER_COLORS: Record<string, string> = {
  // Beanies
  "15589535285533": "Spruce", // Classic Beanie
  "15589545312541": "Red", // Classic Pom-Pom Beanie
  "15589539053853": "White", // Retro Beanie
  "15589549441309": "Heather Grey", // Retro Pom-Pom Beanie (only comes in black and grays)

  // Hats
  "15420297019677": "Sage", // Classic Columbia booney hat
  "15420265070877": "Royal Blue", // Classic Under Armour dad hat

  // Tees
  "15405137330461": "Blue Jean", // Classic Spirit Tee
  "15420508438813": "Violet", // Classic heavyweight long-sleeve shirt
  "15420527870237": "Pepper", // Classic Women's heavyweight tee (only black or pepper)
  "15420394078493": "Crunchberry", // Classic youth heavyweight tee
  "15420377792797": "Watermelon", // Classic pocket t-shirt
  "15420226502941": "Navy", // Classic Under Armour athletic t-shirt (only black or navy)
  "15420186263837": "Turquoise", // Classic Women's relaxed v-neck t-shirt
  "10416919544093": "Berry", // Women's relaxed v-neck t-shirt
  "10388806795549": "White", // Under Armour athletic t-shirt
  "10388732510493": "Butter", // Retro pocket t-shirt
  "10388727890205": "Island Reef", // Retro youth heavyweight tee
  "10388708098333": "Light Green", // Retro heavyweight long-sleeve shirt
  "10388688077085": "Orchid", // Women's heavyweight retro tee

  // Sweatshirts and hoodies
  "15420548153629": "Flo Blue", // Classic quarter-zip sweatshirt
  "15420443951389": "Blue Jean", // Classic youth lightweight hoodie
  "15405152436509": "G. Dyed Blush", // Classic embroidered hoodie
  "10388719337757": "Chalky Mint", // Retro youth lightweight hoodie
  "10388715045149": "Yam", // Retro fleece crewneck sweatshirt
  "10386510840093": "Seafoam", // Retro sweatshirt
  "10316076482845": "Bubble Pink", // Women's organic mid-weight hoodie
  "10388803911965": "Grey", // Under Armour retro hoodie (only black or grey)

  // Polos and button-downs
  "15420360622365": "Collegiate Royal", // Classic Adidas sport polo
  "15420359147805": "Collegiate Royal Melange", // Classic adidas polo
  "10388751745309": "Collegiate Royal Melange", // adidas retro polo
  "10388747354397": "White", // Adidas retro sport polo
  "15420651962653": "Forest Green", // Classic Under Armour men's polo
  "15420285747485": "Forest Green", // Classic Under Armour women's polo
  "10388796473629": "White", // Under Armour retro women's polo
  "10316107022621": "Forest Green", // Retro Under Armour men's polo
  "15420340797725": "Collegiate Navy", // Classic Men's Columbia short sleeve button shirt
  "10388764393757": "Collegiate Navy", // Men's retro Columbia short sleeve button shirt

  // Outerwear
  "15420594487581": "Collegiate Navy", // Classic Men's Columbia Jacket
  "15420363276573": "Collegiate Navy", // Classic quarter zip pullover
  "10388742078749": "Collegiate Navy", // Retro quarter zip pullover
  "15420330377501": "Collegiate Navy", // Classic Columbia fleece jacket
  "10388782743837": "Collegiate Navy", // Retro Columbia fleece jacket
  "10388784808221": "Collegiate Navy", // Men's retro Columbia fleece vest

  // Drinkware
  "10414777925917": "Mint Green", // Copper Vacuum Insulated Bottle
};
