/** Unit-style checks for pure utilities (no build required). */
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { stripTypeScriptTypes } from "node:module"

const importSource = async path => import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(readFileSync(path, "utf8"))).toString("base64"))
const { getCopy, localePath } = await importSource("src/lib/i18n.ts")
const { technologyLogo } = await importSource("src/lib/technology-logos.ts")
const { getResume } = await importSource("src/lib/documents.ts")
const { getProjects, projectPath } = await importSource("src/lib/projects.ts")

assert.equal(getCopy("es")("Contacto"), "Contacto")
assert.equal(getCopy("en")("Contacto"), "Contact")
assert.equal(getCopy("en")("Mi aporte"), "My contribution")
assert.equal(localePath("es"), "/")
assert.equal(localePath("en"), "/en")

assert.equal(getResume("es"), "/documents/Cv_Rodrigo_Suarez.pdf")
assert.equal(getResume("en"), "/documents/Cv_Rodrigo_Suarez_EN.pdf")

assert.equal(technologyLogo("React 19"), "/images/technologies/react.svg")
assert.equal(technologyLogo(".NET 10"), "/images/technologies/dotnetcore.svg")
assert.equal(technologyLogo("TypeScript"), "/images/technologies/typescript.svg")
assert.equal(technologyLogo("UnknownTech"), undefined)

for (const locale of ["es", "en"]) {
  const projects = getProjects(locale)
  assert.equal(projects.length, 6)
  assert.deepEqual(projects.filter(p => p.featured).map(p => p.id), [1, 5])
  assert.ok(projects.every(p => p.statusKind === "production" || p.statusKind === "development"))
  assert.ok(projects.every(p => !("summary" in p)))
  assert.equal(projectPath(projects[0], locale), `${locale === "en" ? "/en" : "/"}#${projects[0].slug}`)
}

console.log("Utility checks passed.")
