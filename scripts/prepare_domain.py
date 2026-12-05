from pathlib import Path
from html import escape
import json,re
ROOT=Path(__file__).resolve().parent.parent
ORIGIN='https://simplytrading.info'
for path in ROOT.rglob('*.html'):
    if '.git' in path.parts:continue
    relative=path.relative_to(ROOT).as_posix()
    route='/' if relative=='index.html' else '/'+relative.removesuffix('index.html')
    html=path.read_text()
    html=re.sub(r'<!-- DOMAIN META START -->.*?<!-- DOMAIN META END -->','',html,flags=re.S)
    # Keep native title and description from the approved design.
    title=re.search(r'<title>(.*?)</title>',html).group(1)
    tags=[f'<link rel="canonical" href="{ORIGIN}{route}">',f'<meta property="og:url" content="{ORIGIN}{route}">',f'<meta property="og:image" content="{ORIGIN}/assets/logo.png">','<meta property="og:image:alt" content="Simply Trading">','<meta name="twitter:card" content="summary">']
    if relative=='404.html': tags=['<meta name="robots" content="noindex">']
    if relative=='index.html':
        org={'@context':'https://schema.org','@type':'EducationalOrganization','name':'Simply Trading','url':ORIGIN+'/','logo':ORIGIN+'/assets/logo.png','sameAs':['https://whop.com/simply-trading-b0/','https://x.com/JagTrades_ST','https://www.tiktok.com/@jagtrades_st','https://www.instagram.com/jag_trades_/']}
        tags.append('<script type="application/ld+json">'+json.dumps(org)+'</script>')
    html=html.replace('</head>','<!-- DOMAIN META START -->'+''.join(tags)+'<!-- DOMAIN META END --></head>')
    path.write_text(html)
urls=['/','/start/','/members/','/bootcamp/','/join/','/welcome-back/','/privacy/','/links/']
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{ORIGIN}{u}</loc></url>\n' for u in urls)+'</urlset>\n')
(ROOT/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+ORIGIN+'/sitemap.xml\n')
