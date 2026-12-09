<?xml version="1.0" encoding="UTF-8"?>
<!-- Renders /sitemap.xml as a readable page in browsers. Crawlers read the XML and ignore this. -->
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  exclude-result-prefixes="s xhtml">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="robots" content="noindex"/>
        <title>Sitemap | KhAI GIS, Department 407</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #222; background: #fff; }
          header { background: #222; color: #f2f2f2; }
          .wrap { max-width: 72rem; margin: 0 auto; padding: 0 1.25rem; }
          header .wrap { display: flex; align-items: center; gap: 1rem; height: 4.5rem; }
          header img { height: 2.5rem; width: auto; }
          header a { color: inherit; text-decoration: none; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; font-size: .8rem; }
          main .wrap { padding-top: 3rem; padding-bottom: 4rem; }
          .bar { display: block; width: 3.5rem; height: .25rem; background: #4caf50; margin-bottom: 1rem; }
          h1 { margin: 0; font-family: Montserrat, "Arial Black", system-ui, sans-serif; font-weight: 900; font-size: 2rem; letter-spacing: -.01em; text-transform: uppercase; color: #449bc1; }
          .lead { color: #6b6b6b; margin: .5rem 0 2rem; max-width: 46rem; }
          table { width: 100%; border-collapse: collapse; }
          th { text-align: left; font-size: .72rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #6b6b6b; border-bottom: 2px solid #4caf50; padding: .6rem .75rem; }
          td { border-bottom: 1px solid #ececec; padding: .6rem .75rem; vertical-align: top; }
          tr:hover td { background: #f5faf5; }
          td a { color: #c8023a; text-decoration: none; word-break: break-all; }
          td a:hover { text-decoration: underline; }
          .lang { display: inline-block; min-width: 2.25rem; text-align: center; font-size: .72rem; font-weight: 700; text-transform: uppercase; padding: .1rem .4rem; background: #eef7ee; color: #1f5e22; }
          .alt { color: #6b6b6b; font-size: .85rem; white-space: nowrap; }
          .date { color: #6b6b6b; font-size: .85rem; white-space: nowrap; }
          @media (max-width: 40rem) { .hide-sm { display: none; } h1 { font-size: 1.5rem; } }
        </style>
      </head>
      <body>
        <header>
          <div class="wrap">
            <a href="/"><img src="/images/brand/logo-white.png" alt="KhAI GIS"/></a>
            <a href="/">khai-gis.info</a>
          </div>
        </header>
        <main>
          <div class="wrap">
            <span class="bar"></span>
            <h1>Sitemap</h1>
            <p class="lead">
              <xsl:value-of select="count(s:urlset/s:url)"/> pages in Ukrainian and English: the main sections,
              news, photo galleries and museum collections. This file is for search engines; the language
              alternates of each page are listed with it.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Lang</th>
                  <th class="hide-sm">Also in</th>
                  <th class="hide-sm">Updated</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="s:urlset/s:url">
                  <xsl:variable name="loc" select="s:loc"/>
                  <tr>
                    <td><a href="{$loc}"><xsl:value-of select="$loc"/></a></td>
                    <td>
                      <span class="lang">
                        <xsl:value-of select="xhtml:link[@href = $loc and @hreflang != 'x-default']/@hreflang"/>
                      </span>
                    </td>
                    <td class="alt hide-sm">
                      <xsl:for-each select="xhtml:link[@href != $loc and @hreflang != 'x-default']">
                        <a href="{@href}"><xsl:value-of select="@hreflang"/></a>
                        <xsl:if test="position() != last()">, </xsl:if>
                      </xsl:for-each>
                    </td>
                    <td class="date hide-sm"><xsl:value-of select="substring(s:lastmod, 1, 10)"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
