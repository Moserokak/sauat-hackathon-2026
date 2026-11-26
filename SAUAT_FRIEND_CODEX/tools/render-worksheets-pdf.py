"""Render draft bilingual worksheets for the three SAUAT stories."""

import json
import hashlib
import sys
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, Frame, KeepTogether, PageTemplate, Paragraph, Spacer, Table,
    TableStyle,
)
from pypdf import PdfReader, PdfWriter


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "delivery" / "pdf"
OUT.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont("ArialSAUAT", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("ArialSAUAT-Bold", r"C:\Windows\Fonts\arialbd.ttf"))
pdfmetrics.registerFontFamily("ArialSAUAT", normal="ArialSAUAT", bold="ArialSAUAT-Bold")

NAVY = colors.HexColor("#17263B")
TEAL = colors.HexColor("#147D82")
GOLD = colors.HexColor("#B38832")
MUTED = colors.HexColor("#596575")
PALE = colors.HexColor("#ECF5F4")
LINE = colors.HexColor("#C9D5D9")


def style(name, size=10, leading=None, color=NAVY, space_after=0, bold=False):
    return ParagraphStyle(
        name, fontName="ArialSAUAT-Bold" if bold else "ArialSAUAT",
        fontSize=size, leading=leading or size * 1.38, textColor=color,
        spaceAfter=space_after, alignment=TA_LEFT,
    )


S = {
    "title": style("title", 19, 23, NAVY, 2, True),
    "eyebrow": style("eyebrow", 8, 10, TEAL, 5, True),
    "lead": style("lead", 10, 14, NAVY, 7),
    "section": style("section", 12, 16, TEAL, 5, True),
    "body": style("body", 10, 14, NAVY, 4),
    "small": style("small", 8.7, 11.5, MUTED, 3),
    "task": style("task", 10.3, 14, NAVY, 4, True),
    "option": style("option", 9.5, 12.7, NAVY, 1),
}


LABEL = {
    "kk": {
        "draft": "ЖОБА · АДАМ ТЕКСЕРУІ ҚАЖЕТ", "student": "Оқушы парағы",
        "teacher": "Мұғалім кілті", "text": "ОҚУ МӘТІНІ", "tasks": "ТАПСЫРМАЛАР",
        "instruction": "Мәтінді оқы. Әр тапсырмада бір жауапты таңда. Жауапты дәлелдейтін бір немесе бірнеше үзіндінің ID-ін жаз.",
        "answer": "Жауап", "evidence": "Дәлел болатын үзіндінің ID-і", "why": "Неліктен?",
        "hints": "Көмектер", "explanation": "Түсіндірме", "source": "Дереккөздер",
    },
    "ru": {
        "draft": "ЧЕРНОВИК · НУЖНА ПРОВЕРКА ЧЕЛОВЕКОМ", "student": "Лист ученика",
        "teacher": "Ключ учителя", "text": "УЧЕБНЫЙ ТЕКСТ", "tasks": "ЗАДАНИЯ",
        "instruction": "Прочитай текст. В каждом задании выбери один ответ. Запиши ID одного или нескольких фрагментов, которые его доказывают.",
        "answer": "Ответ", "evidence": "ID фрагментов", "why": "Почему?",
        "hints": "Подсказки", "explanation": "Объяснение", "source": "Источники",
    },
}


def p(value, kind="body"):
    return Paragraph(escape(value), S[kind])


def page_decor(canvas, doc):
    width, height = A4
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, height - 42, width, 42, fill=1, stroke=0)
    canvas.setFont("ArialSAUAT-Bold", 10)
    canvas.setFillColor(colors.white)
    canvas.drawString(36, height - 27, "SAUAT  /  ОҚЫ ДА ДӘЛЕЛДЕ")
    canvas.setStrokeColor(LINE)
    canvas.line(36, 34, width - 36, 34)
    canvas.setFont("ArialSAUAT", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(36, 22, f"{doc.case_id} · draft · {doc.lang} · SHA-256 {doc.source_hash[:12]}")
    canvas.drawRightString(width - 36, 22, f"{doc.page}")
    canvas.restoreState()


def build(data, source_hash, lang, teacher, verbose=True):
    l = LABEL[lang]
    role = "teacher" if teacher else "student"
    path = OUT / f"{data['id']}_{lang}_{role}_DRAFT.pdf"
    doc = BaseDocTemplate(str(path), pagesize=A4, leftMargin=42, rightMargin=42,
                          topMargin=59, bottomMargin=45)
    doc.lang = lang
    doc.case_id = data["id"]
    doc.source_hash = source_hash
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height,
                  leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates(PageTemplate(id="main", frames=[frame], onPage=page_decor))

    flow = [p(l["draft"], "eyebrow"), p(data["title"][lang], "title"),
            p(l[role], "eyebrow")]
    if not teacher:
        flow.extend([p(data["hook"][lang], "lead"), p(l["instruction"], "body"),
                     Spacer(1, 4), p(l["text"], "section")])
        for segment in (s for d in data["documents"] for s in d["segments"]):
            box = Table([[Paragraph(f'<font color="#147D82"><b>{segment["id"]}</b></font>  '
                                    + escape(segment["text"][lang]), S["body"])]],
                        colWidths=[doc.width])
            box.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), PALE),
                ("BOX", (0, 0), (-1, -1), 0.5, LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]))
            flow.extend([box, Spacer(1, 4)])
        flow.extend([Spacer(1, 2), p(l["tasks"], "section")])
        for task in data["tasks"]:
            block = [p(f'{task["id"].upper()}  {task["question"][lang]}', "task")]
            for option in task["options"]:
                block.append(p(f'□  {option["id"].upper()}.  {option["text"][lang]}', "option"))
            block.extend([Spacer(1, 2), p(f'{l["answer"]}: ______    {l["evidence"]}: _______________', "small"),
                          p(f'{l["why"]}  _______________________________________________________', "small"),
                          Spacer(1, 4)])
            flow.append(KeepTogether(block))
    else:
        flow.extend([p(l["hints"] + " · " + l["explanation"], "section")])
        for task in data["tasks"]:
            sets = " / ".join("{" + ", ".join(s) + "}" for s in task["acceptedEvidenceSets"])
            block = [p(f'{task["id"].upper()}  {task["question"][lang]}', "task"),
                     p(f'{l["answer"]}: {", ".join(task["correctOptionIds"]).upper()}    '
                       f'{l["evidence"]}: {sets}', "body"),
                     p(f'{l["explanation"]}: {task["explanation"][lang]}', "body")]
            for hint in task["hints"]:
                block.append(p(f'{hint["id"]}: {hint["text"][lang]}', "small"))
            block.append(Spacer(1, 8))
            flow.append(KeepTogether(block))
        flow.append(p(l["source"], "section"))
        for source in data["sources"]:
            flow.append(p(f'{source["title"]} — {source["url"]}', "small"))
    doc.build(flow)
    if verbose:
        print(path)


def build_all(verbose=True):
    for case_id in ("case_001", "case_002", "case_003"):
        source_bytes = (ROOT / "delivery" / f"{case_id}.json").read_bytes()
        data = json.loads(source_bytes)
        source_hash = hashlib.sha256(source_bytes).hexdigest().upper()
        if data["reviewStatus"] != "draft":
            raise ValueError(f"{case_id}: expected draft status")
        for language in ("kk", "ru"):
            for is_teacher in (False, True):
                build(data, source_hash, language, is_teacher, verbose)

    for role in ("student", "teacher"):
        writer = PdfWriter()
        for case_id in ("case_001", "case_002", "case_003"):
            for language in ("kk", "ru"):
                writer.append(str(OUT / f"{case_id}_{language}_{role}_DRAFT.pdf"))
        bundle = OUT / f"SAUAT_{role}_worksheets_kk_ru_DRAFT.pdf"
        with bundle.open("wb") as stream:
            writer.write(stream)
        if verbose:
            print(bundle)


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        current = OUT
        with TemporaryDirectory() as tmp:
            OUT = Path(tmp)
            build_all(False)
            for expected in sorted(OUT.glob("*.pdf")):
                existing = current / expected.name
                if not existing.exists():
                    raise SystemExit(f"MISSING: {existing}")
                fresh_pages = [page.extract_text() for page in PdfReader(expected).pages]
                current_pages = [page.extract_text() for page in PdfReader(existing).pages]
                if fresh_pages != current_pages:
                    raise SystemExit(f"STALE: {existing}")
        print("PASS: all 14 practice PDFs match current JSON")
    elif not sys.argv[1:]:
        build_all()
    else:
        raise SystemExit("Usage: python tools/render-worksheets-pdf.py [--check]")
