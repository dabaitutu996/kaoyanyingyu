import { mkdir, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"

const ECDICT_URL =
  "https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv"

const target = resolve(process.cwd(), "data/ecdict.csv")

async function main() {
  console.log(`Downloading ECDICT from ${ECDICT_URL}`)
  const response = await fetch(ECDICT_URL)
  if (!response.ok) {
    throw new Error(`Failed to download ECDICT: ${response.status} ${response.statusText}`)
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, buffer)

  console.log(`Saved ${buffer.length.toLocaleString()} bytes to ${target}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
