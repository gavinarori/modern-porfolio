// Sitecraft, from https://ssitecraft-components.vercel.app
const site = "https://ssitecraft-components.vercel.app"

export const templates = [
  { name: "Sepia", line: "A lighting brand that sells a feeling before a lamp.", image: "/sitecraft/sepia.webp", url: `${site}/templates/template-website-sepia` },
  { name: "Lumen", line: "A dark store where you can dim the product yourself.", image: "/sitecraft/lumen-light.webp", url: `${site}/templates/sitecraft-lumen` },
  { name: "Estate", line: "Property, with an animated sky and listings that stay put as you read.", image: "/sitecraft/estate.webp", url: `${site}/templates/sitecraft-estate` },
  { name: "Lotion", line: "A calm skincare store built around a nightly ritual.", image: "/sitecraft/lotion.webp", url: `${site}/templates/lotion-template` },
  { name: "Cabin House", line: "Booking a stay, with prices and dates in one calendar.", image: "/sitecraft/cabin-stay.webp", url: `${site}/templates/cabin-house` },
  { name: "Second Rail", line: "Secondhand clothes on a rail you can push along.", image: "/sitecraft/rail.webp", url: `${site}/templates/second-rail` },
  { name: "Shop Store", line: "One marketplace, with a storefront for every brand.", image: "/sitecraft/shop.webp", url: `${site}/templates/shop-store` },
]

/** The presets in Sitecraft's motion system. Times in milliseconds, distances in pixels. */
export const feels = [
  { name: "Calm", ease: "cubic-bezier(0.25, 1, 0.5, 1)", duration: 600, stagger: 80, distance: 16, blur: 0, note: "Settles without asking for attention." },
  { name: "Snappy", ease: "cubic-bezier(0.16, 1, 0.3, 1)", duration: 280, stagger: 40, distance: 12, blur: 0, note: "Out of the way before you notice it." },
  { name: "Editorial", ease: "cubic-bezier(0.16, 1, 0.3, 1)", duration: 900, stagger: 100, distance: 32, blur: 6, note: "Quick to start, slow to land. This site uses it." },
  { name: "Dramatic", ease: "cubic-bezier(0.76, 0, 0.24, 1)", duration: 1100, stagger: 120, distance: 48, blur: 10, note: "Makes you wait, then arrives all at once." },
  { name: "Playful", ease: "cubic-bezier(0.34, 1.56, 0.64, 1)", duration: 520, stagger: 60, distance: 24, blur: 0, note: "Goes slightly too far, then comes back." },
]

/** What's in the library, and where to find it. */
export const parts = [
  { name: "Components", text: "46 components in nine collections, from alerts to hero sections. Preview each one live, then copy the code.", url: `${site}/components/application-ui` },
  { name: "Theme studio", text: "Start from one of more than 45 themes, change any colour, font, radius or shadow, and export the CSS.", url: `${site}/#studio` },
  { name: "Motion library", text: "12 looping animations, and 15 interactions with the weight of a good desktop.", url: `${site}/motion` },
  { name: "Custom work", text: "Websites and applications, designed and built to a brief when a template isn’t the right fit.", url: `${site}/work` },
]
