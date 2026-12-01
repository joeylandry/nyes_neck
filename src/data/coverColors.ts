/**
 * The color each product opens on in the shop, on category pages and on its
 * own product page, by Shopify product ID. Use the color's name exactly as it
 * appears in the store.
 *
 * Picked by looking at every mockup, not by name:
 * - Classic pieces carry a white sailboat, so they open on a mid-tone color
 *   the white stitching stands out on (Flo Blue, Watermelon, Heather Mauve).
 * - Retro pieces carry the navy-and-red burgee, which pops on light colors
 *   (White, Butter, Ivory, Chambray, Chalky Mint).
 * - Neighbors in the same section get different colors.
 * - Black, charcoal and gray are only used when a product comes in nothing
 *   else. Columbia jackets, vests and shirts only come in black, navy or
 *   charcoal, so they open on Columbia's lighter, slate-like Collegiate Navy.
 *
 * Products in Our Favorites are left out on purpose: they open on their
 * favorites color (FAVORITE_START_COLORS in src/data/favoritePicks.ts)
 * everywhere, so they look the same in every part of the shop. Products left
 * out here open on their brightest color automatically.
 */
export const COVER_COLORS: Record<string, string> = {
  // Beanies (the Classic Beanie, Classic Pom-Pom and Retro Beanie are favorites)
  "15589598626077": "Cypress", // Classic Fisherman Beanie: olive, warm next to the red Classic Beanie
  "15589593776413": "White", // Classic Navy Logo Beanie: crisp white sets off the navy sailboat
  "15589601968413": "Ecru", // Classic Navy Logo Fisherman Beanie: cream, so it doesn't repeat the gold
  "15589549441309": "Heather Grey", // Retro Pom-Pom Beanie: only comes in black and grays; lightest shows the burgee

  // Hats
  "15420297019677": "Sage", // Classic Columbia booney hat: khaki, the outdoorsy one
  "15420265070877": "Red", // Classic Under Armour dad hat: bright red with the white sailboat

  // Tees
  "15420377792797": "Watermelon", // Classic pocket t-shirt: summery coral
  "15420394078493": "Violet", // Classic youth heavyweight tee: soft lavender, the sailboat still shows
  "15420186263837": "Heather Mauve", // Classic Women's relaxed v-neck: dusty rose, softer than Berry
  "15420527870237": "Pepper", // Classic Women's heavyweight tee: only black or pepper
  "15420226502941": "Navy", // Classic Under Armour athletic t-shirt: only black or navy
  "10388732510493": "Butter", // Retro pocket t-shirt: the burgee pops on yellow
  "10388727890205": "Chambray", // Retro youth heavyweight tee: pale sky blue
  "10416919544093": "Turquoise", // Women's relaxed v-neck: bright, the burgee stands out
  "10388688077085": "Orchid", // Women's heavyweight retro tee: light lilac
  "10388708098333": "Light Green", // Retro heavyweight long-sleeve shirt
  "10388806795549": "White", // Under Armour athletic t-shirt: crisp white with the burgee

  // Sweatshirts and hoodies
  "15420548153629": "Flo Blue", // Classic quarter-zip sweatshirt: bright periwinkle
  "15420443951389": "Crimson", // Classic youth lightweight hoodie: washed red
  "10388719337757": "Chalky Mint", // Retro youth lightweight hoodie: the burgee pops on mint
  "10388715045149": "Peachy", // Retro fleece crewneck sweatshirt: soft peach
  "10386510840093": "Seafoam", // Retro sweatshirt: sea green
  "10316076482845": "Bubble Pink", // Women's organic mid-weight hoodie
  "15420674539805": "French Navy", // Classic Women's organic mid-weight hoodie: only color
  "10388803911965": "Grey", // Under Armour retro hoodie: only black or grey

  // Polos and button-downs
  "15420360622365": "Collegiate Royal", // Classic Adidas sport polo: vivid royal blue
  "15420359147805": "Collegiate Royal Melange", // Classic adidas polo: lighter heathered blue
  "10388747354397": "White", // Adidas retro sport polo: clean white with the burgee
  "15420285747485": "Forest Green", // Classic Under Armour women's polo
  "10388796473629": "White", // Under Armour retro women's polo
  "15420340797725": "Collegiate Navy", // Classic Men's Columbia button shirt: only black or navy
  "10388764393757": "Collegiate Navy", // Men's retro Columbia button shirt: only black or navy

  // Outerwear
  "10388742078749": "White", // Retro quarter zip pullover: white sets off the burgee
  "15420330377501": "Collegiate Navy", // Classic Columbia fleece jacket: black, navy or charcoal only
  "10388782743837": "Collegiate Navy", // Retro Columbia fleece jacket: black, navy or charcoal only
  "10388784808221": "Collegiate Navy", // Men's retro Columbia fleece vest: black, navy or charcoal only

  // Drinkware
  "10414777925917": "Mint Green", // Copper Vacuum Insulated Bottle: the burgee pops on mint
};
