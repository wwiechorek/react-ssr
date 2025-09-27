import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import express from "express"
import { PassThrough } from "node:stream"

const isProd = process.env.NODE_ENV === "production"
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const manifestPath = isProd
  ? path.resolve(__dirname, "dist/client/.vite/manifest.json")
  : undefined
const manifest = manifestPath ? JSON.parse(fs.readFileSync(manifestPath, "utf-8")) : undefined

const renderPreloadLinks = (modules = []) => {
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

    app.use(compression())
    app.use(serveStatic(path.resolve(__dirname, "dist/client"), { index: false }))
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
        template = fs.readFileSync(path.resolve(__dirname, "dist/client/index.html"), "utf-8")
        render = (await import("./dist/server/entry-server.js")).render
      }

      const { pipe, modules, ssrHtml, status, abort, head } = await render(url)
      const headLinks = isProd ? renderPreloadLinks(modules) : ""

      const templated = template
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
    console.log(`SSR server running at http://localhost:${port}`)
  })
}

createServer()
