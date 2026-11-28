import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const catalogPath = path.resolve("src/data/surya-menu-catalog.json");
const outputDirectory = path.resolve("public/menu-images");
const allowedHost = "restaurant-surya.com";
const catalog = JSON.parse(await fs.readFile(catalogPath, "utf8"));

await fs.mkdir(outputDirectory, { recursive: true });

let nextIndex = 0;
const workerCount = 6;
const failures = [];

async function worker() {
  while (nextIndex < catalog.length) {
    const index = nextIndex++;
    const dish = catalog[index];
    const imageUrl = new URL(dish.image);

    if (imageUrl.protocol !== "https:" || imageUrl.hostname !== allowedHost) {
      failures.push(`${dish.dish_name}: rejected image host ${imageUrl.origin}`);
      continue;
    }

    try {
      const response = await fetch(imageUrl, { signal: AbortSignal.timeout(20_000) });
      let source;
      if (response.status === 404) {
        const name = dish.dish_name.toLowerCase();
        const fallback = /soup|shorba/.test(name)
          ? "dish-11.webp"
          : /water|still|sparkling|cola|beer|lassi|juice|tea/.test(name)
            ? "dish-12.webp"
            : "dish-01.webp";
        source = await fs.readFile(path.resolve("src/assets/menu-dishes", fallback));
        console.log(`${dish.dish_name}: source image missing; using local ${fallback} fallback`);
      } else {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        source = Buffer.from(await response.arrayBuffer());
      }

      const optimized = await sharp(source)
        .rotate()
        .resize({ width: 960, height: 720, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 76, effort: 5 })
        .toBuffer();

      const filename = `dish-${String(index + 1).padStart(3, "0")}.webp`;
      await fs.writeFile(path.join(outputDirectory, filename), optimized);
      console.log(
        `${filename}: ${Math.round(source.length / 1024)} KB -> ${Math.round(optimized.length / 1024)} KB`,
      );
    } catch (error) {
      failures.push(`${dish.dish_name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

await Promise.all(Array.from({ length: workerCount }, () => worker()));

if (failures.length) {
  console.error(`\n${failures.length} images could not be optimized:`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`\nOptimized ${catalog.length} menu images to ${outputDirectory}`);
}
