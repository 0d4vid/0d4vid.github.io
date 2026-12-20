"""Render bilingual, anonymized case-study diagrams as responsive images."""

from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'img' / 'work'
FONTS = Path('C:/Windows/Fonts')
INK = '#17232d'
MUTED = '#52616e'
LINE = '#cbd5dd'
WHITE = '#ffffff'


@lru_cache
def font(size, mono=False):
    file = 'consola.ttf' if mono else 'segoeuib.ttf'
    return ImageFont.truetype(str(FONTS / file), size)


class Diagram:
    def __init__(self, title, label, accent, pale):
        self.image = Image.new('RGB', (1600, 830), '#f8fafb')
        self.draw = ImageDraw.Draw(self.image)
        self.accent = accent
        self.pale = pale
        self.draw.rectangle((0, 0, 1600, 13), fill=accent)
        self.text(64, 53, label.upper(), 27, accent, mono=True)
        self.text(64, 104, title, 56)
        self.draw.line((64, 188, 1536, 188), fill=LINE, width=2)

    def text(self, x, y, value, size=34, fill=INK, mono=False):
        self.draw.text((x, y), value, font=font(size, mono), fill=fill, anchor='lt')

    def node(self, x, y, w, h, label, lines, highlight=False):
        self.draw.rounded_rectangle((x, y, x+w, y+h), radius=16,
                                    fill=self.pale if highlight else WHITE,
                                    outline=self.accent if highlight else LINE, width=3)
        self.draw.rounded_rectangle((x+24, y+25, x+41, y+42), radius=4, fill=self.accent)
        self.text(x+58, y+23, label, 35)
        for i, line in enumerate(lines):
            self.text(x+26, y+86+i*45, line, 28, MUTED, mono=True)

    def arrow(self, x1, y1, x2, y2):
        self.draw.line((x1, y1, x2, y2), fill=self.accent, width=5)
        if y1 == y2:
            direction = 1 if x2 > x1 else -1
            tip = [(x2, y2), (x2-16*direction, y2-11), (x2-16*direction, y2+11)]
        else:
            direction = 1 if y2 > y1 else -1
            tip = [(x2, y2), (x2-11, y2-16*direction), (x2+11, y2-16*direction)]
        self.draw.polygon(tip, fill=self.accent)

    def strip(self, y, label, detail):
        self.draw.rounded_rectangle((64, y, 1536, y+95), radius=12, fill=self.pale)
        self.text(92, y+24, label, 31, self.accent)
        self.text(485, y+29, detail, 29, MUTED, mono=True)


def rag(fr):
    d = Diagram('Recherche hybride et réponse sourcée' if fr else 'Hybrid search and grounded answers',
                'Architecture RAG', '#285b96', '#e4edf8')
    d.node(64, 255, 412, 190, 'Sources', ['Articles', 'Documents'])
    d.node(594, 255, 412, 190, 'Indexation' if fr else 'Indexing', ['Qwen3 embeddings', 'pgvector / SQL'], True)
    d.node(1124, 255, 412, 190, 'Question', ['Chat'])
    d.arrow(476, 350, 594, 350)
    d.node(64, 525, 412, 190, 'Restitution' if fr else 'Output', ['Sources', 'PDF'])
    d.node(594, 525, 412, 190, 'Réponse' if fr else 'Answer', ['Gemma', 'Contexte' if fr else 'Context'], True)
    d.node(1124, 525, 412, 190, 'Recherche' if fr else 'Retrieval', ['Lexical + vectoriel' if fr else 'Lexical + vector', 'Reranking'])
    d.arrow(594, 620, 476, 620)
    d.arrow(1124, 620, 1006, 620)
    d.arrow(1330, 445, 1330, 525)
    d.draw.line((800, 445, 800, 484, 1195, 484), fill=d.accent, width=5)
    d.arrow(1195, 484, 1195, 525)
    return d.image


def crawler(fr):
    d = Diagram('Collecte et enrichissement des articles' if fr else 'Article collection and enrichment',
                'Pipeline de données' if fr else 'Data pipeline', '#116c65', '#dff1ed')
    d.node(64, 265, 408, 230, 'Sources', ['RSS / API', 'Web', 'Réseaux sociaux' if fr else 'Social media'])
    d.node(596, 265, 408, 230, 'Collecte' if fr else 'Collection', ['Playwright', 'Scrapy', 'Python'], True)
    d.node(1128, 265, 408, 230, 'Analyse NLP' if fr else 'NLP processing', ['Entités / thèmes' if fr else 'Entities / topics', 'Sentiment', 'Qualité' if fr else 'Quality'])
    d.arrow(472, 380, 596, 380)
    d.arrow(1004, 380, 1128, 380)
    d.strip(567, 'Déduplication' if fr else 'Deduplication', 'URL + contenu' if fr else 'URL + content')
    d.strip(690, 'Intégration' if fr else 'Integration', 'API → plateforme de veille' if fr else 'API → intelligence platform')
    return d.image


def erp(fr):
    d = Diagram('Automatisation des opérations métier' if fr else 'Automating business operations',
                'ERP + IA' if fr else 'ERP + AI', '#a64c20', '#f9e9db')
    d.node(64, 250, 412, 230, 'Entrées' if fr else 'Inputs', ['Formulaires' if fr else 'Forms', 'Documents', 'Telegram'])
    d.node(594, 250, 412, 230, 'Orchestration', ['n8n / IA' if fr else 'n8n / AI', 'Qualification', 'Rendu PDF' if fr else 'PDF rendering'], True)
    d.node(1124, 250, 412, 230, 'ERP', ['Odoo / CRM', 'Projets' if fr else 'Projects', 'Documents'])
    d.arrow(476, 365, 594, 365)
    d.arrow(1006, 365, 1124, 365)
    d.strip(545, 'Validation humaine' if fr else 'Human approval', 'Proposer → confirmer' if fr else 'Propose → confirm')
    d.strip(665, 'Exploitation' if fr else 'Operations', 'Coûts IA · alertes · reprise' if fr else 'AI costs · alerts · recovery')
    return d.image


def jobs(fr):
    d = Diagram('Extraction de CV et alertes emploi' if fr else 'CV extraction and job alerts',
                'Benchmark · 9 CV fictifs' if fr else 'Benchmark · 9 synthetic CVs', '#613fa1', '#eee7f8')
    d.draw.rounded_rectangle((64, 247, 808, 750), radius=16, fill=WHITE, outline=LINE, width=3)
    d.text(98, 280, 'Score F1' if fr else 'F1 score', 38)
    for i, (name, score) in enumerate([('Qwen3.5 0.8B', 88.2), ('GLiNER2.5', 78.4)]):
        y = 374 + i*160
        d.text(98, y, name, 32, MUTED, mono=True)
        d.text(640, y, f'{score:.1f}%'.replace('.', ',') if fr else f'{score:.1f}%', 35, d.accent)
        d.draw.rounded_rectangle((98, y+60, 774, y+99), radius=12, fill='#e9e6ed')
        d.draw.rounded_rectangle((98, y+60, 98+int(676*score/100), y+99), radius=12, fill=d.accent if i == 0 else '#9583bb')
    d.node(900, 247, 636, 145, 'CV → Profil' if fr else 'CV → Profile', ['Qwen3.5 / CPU'], True)
    d.arrow(1218, 392, 1218, 426)
    d.node(900, 426, 636, 145, 'Rapprochement' if fr else 'Matching', ['WhatsApp / SQLite'])
    d.arrow(1218, 571, 1218, 605)
    d.node(900, 605, 636, 145, 'Alertes' if fr else 'Alerts', ['n8n / Telegram'])
    return d.image


def social(fr):
    d = Diagram('Du calendrier à la publication' if fr else 'From calendar to publication',
                'Workflow de publication' if fr else 'Publishing workflow', '#a4425d', '#f9e7ec')
    d.node(64, 265, 316, 200, 'Calendrier' if fr else 'Calendar', ['Sheets'])
    d.node(449, 265, 316, 200, 'Brouillon' if fr else 'Draft', ['IA / visuel' if fr else 'AI / image'], True)
    d.node(834, 265, 316, 200, 'Validation' if fr else 'Review', ['Approbation' if fr else 'Approval'])
    d.node(1219, 265, 317, 200, 'Publication' if fr else 'Publish', ['Facebook', 'LinkedIn'])
    for x in (380, 765, 1150):
        d.arrow(x, 365, x+69, 365)
    d.draw.line((992, 465, 992, 526, 607, 526), fill=d.accent, width=5)
    d.arrow(607, 526, 607, 465)
    d.text(686, 548, 'Révision' if fr else 'Revision', 29, d.accent)
    d.strip(667, 'État persistant' if fr else 'Durable state', 'PostgreSQL · révisions · reprises' if fr else 'PostgreSQL · revisions · retries')
    return d.image


DIAGRAMS = {
    'strategic-rag': rag,
    'intelligence-crawler': crawler,
    'business-erp': erp,
    'job-alerts': jobs,
    'social-publishing': social,
}


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, render in DIAGRAMS.items():
        for lang in ('en', 'fr'):
            image = render(lang == 'fr')
            for width in (800, 1600):
                output = image.resize((width, round(830*width/1600)), Image.Resampling.LANCZOS)
                base = OUT / f'{slug}-{lang}-{width}'
                output.save(base.with_suffix('.avif'), quality=70, speed=5)
                output.save(base.with_suffix('.webp'), quality=85, method=6)
