import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import express from "express"
import { PassThrough } from "node:stream"

const isProd = process.env.NODE_ENV === "production"
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const resolveBuildRoot = () => {
  const candidates = [
    __dirname,
    path.resolve(__dirname, "dist"),
  ]

  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "client"))) {
      return candidate
    }
  }

  return path.resolve(__dirname, "dist")
}

const renderPreloadLinks = (modules = [], manifest) => {
  if (!manifest) return ""

  let links = ""
  const seenCss = new Set()
  const seenModules = new Set()

  const process = (id) => {
    if (!id || seenModules.has(id)) return
    seenModules.add(id)

    const chunk = manifest[id]
    if (!chunk) return

    chunk.css?.forEach((css) => {
      if (!seenCss.has(css)) {
        seenCss.add(css)
        links += `<link rel="stylesheet" href="/${css}">`
      }
    })

    chunk.imports?.forEach(process)
  }

  modules.forEach(process)

  return links
}

async function createServer() {
  const app = express()
  let vite
  let manifest
  let buildRoot
  let clientDir

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite")
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    })
    app.use(vite.middlewares)
  } else {
    const compression = (await import("compression")).default
    const serveStatic = (await import("serve-static")).default

    buildRoot = resolveBuildRoot()
    clientDir = path.join(buildRoot, "client")
    const manifestFile = path.join(clientDir, ".vite/manifest.json")
    manifest = JSON.parse(fs.readFileSync(manifestFile, "utf-8"))

    app.use(compression())
    app.use(serveStatic(clientDir, { index: false }))
  }

  app.use("*", async (req, res) => {
    const url = req.originalUrl

    try {
      let template
      let render

      if (!isProd) {
        const indexHtml = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8")
        template = await vite.transformIndexHtml(url, indexHtml)
        render = (await vite.ssrLoadModule("/src/entry-server.tsx")).render
      } else {
        const runtimeRoot = buildRoot ?? resolveBuildRoot()
        clientDir = path.join(runtimeRoot, "client")
        if (!manifest) {
          const manifestFile = path.join(clientDir, ".vite/manifest.json")
          manifest = JSON.parse(fs.readFileSync(manifestFile, "utf-8"))
        }
        template = fs.readFileSync(path.join(clientDir, "index.html"), "utf-8")
        const serverEntryUrl = pathToFileURL(path.join(runtimeRoot, "server/entry-server.js")).href
        render = (await import(serverEntryUrl)).render
      }

      const { pipe, modules, ssrHtml, status, abort, helmet } = await render(url)
      const headLinks = isProd ? renderPreloadLinks(modules, manifest) : ""

      const head = helmetParse(helmet)

      const templated = replaceTagWithHelmetAttributes(template, helmet)
        .replace("<!--app-head-->", headLinks)
        .replace("<!--app-metatags-->", head ?? "")
        
      const [beforeApp, remainder = ""] = templated.split("<!--app-html-->")
      const [afterApp, tail = ""] = remainder.split("<!--router-state-->")

      res.status(status).set({ "Content-Type": "text/html" })
      res.write(beforeApp)

      const bodyStream = new PassThrough()
      pipe(bodyStream)

      bodyStream.on("error", (err) => {
        console.error(err)
        if (!res.headersSent) {
          res.status(500)
        }
        res.end()
      })

      req.on("close", () => {
        if (!res.writableEnded) {
          abort()
        }
      })

      bodyStream.pipe(res, { end: false })

      bodyStream.on("end", async () => {
        res.write(afterApp)
        try {
          const injected = (await ssrHtml) ?? ""
          res.write(injected)
        } catch (error) {
          console.error(error)
        }
        res.write(tail)
        res.end()
      })
    } catch (error) {
      if (!isProd && vite) {
        vite.ssrFixStacktrace(error)
      }
      console.error(error)
      res.status(500).end(error.stack)
    }
  })

  const port = Number(process.env.PORT) || 5173
  app.listen(port, () => {
    console.log(`SSR server running at :${port}`)
  })
}

function helmetParse(helmet) {
  if (!helmet) return ""

  let head = ``

  head += helmet.title?.toString?.() ?? ""
  head += helmet.meta?.toString?.() ?? ""
  head += helmet.link?.toString?.() ?? ""
  head += helmet.style?.toString?.() ?? ""
  head += helmet.script?.toString?.() ?? ""

  return head
}

function replaceTagWithHelmetAttributes(template, helmet) {
  if (!helmet) return template

  const htmlAttributes = helmet.htmlAttributes?.toString?.()
  const bodyAttributes = helmet.bodyAttributes?.toString?.()

  let result = template

  if (htmlAttributes?.trim()) {
    result = result.replace(/<html\b[^>]*>/i, `<html ${htmlAttributes.trim()}>`)
  }

  if (bodyAttributes?.trim()) {
    result = result.replace(/<body\b[^>]*>/i, `<body ${bodyAttributes.trim()}>`)
  }

  return result
}

createServer()
