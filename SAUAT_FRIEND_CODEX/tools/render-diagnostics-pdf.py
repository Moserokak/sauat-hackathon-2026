"""Print draft PRE/POST diagnostics from DIAGNOSTICS_DRAFT.md."""

import re
import sys
from tempfile import TemporaryDirectory
from html import escape
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, Frame, KeepTogether, PageTemplate, Paragraph, Spacer


ROOT = Path(__file__).resolve().parent.parent
TEXT = (ROOT / "delivery" / "DIAGNOSTICS_DRAFT.md").read_text(encoding="utf-8")
OUT = ROOT / "delivery" / "pdf"
OUT.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont("SAUATDiag", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("SAUATDiagBold", r"C:\Windows\Fonts\arialbd.ttf"))
pdfmetrics.registerFontFamily("SAUATDiag", normal="SAUATDiag", bold="SAUATDiagBold")
NAVY = colors.HexColor("#17263B")
TEAL = colors.HexColor("#147D82")
MUTED = colors.HexColor("#596575")


def extract_bilingual(line, prefix):
    if not line.startswith(prefix):
        raise ValueError(f"Expected {prefix}: {line}")
    body = line[len(prefix):]
    kk, ru = body.split(" RU: «", 1)
    ru = ru.removesuffix(".")  # Some Markdown lines end after the outer quote.
    if not (kk.startswith("«") and kk.endswith("»") and ru.endswith("»")):
        raise ValueError(f"Malformed bilingual quotation: {line}")
    return {"kk": kk[1:-1], "ru": ru[:-1]}


def parse():
    headings = list(re.finditer(r"^### (PRE|POST)-([1-3]) — [^\n]+", TEXT, re.M))
    if len(headings) != 6:
        raise ValueError(f"Expected 6 diagnostic tasks, found {len(headings)}")
    result = {"PRE": [], "POST": []}
    for i, heading in enumerate(headings):
        end = headings[i + 1].start() if i + 1 < len(headings) else TEXT.index("## Проверка перед использованием")
        section = TEXT[heading.end():end]
        lines = [line.strip() for line in section.splitlines() if line.strip()]
        segment_lines = [line for line in lines if re.match(r"^`[pq]\d[a-z]?` KK:", line)]
        segments = []
        for line in segment_lines:
            segment_id = re.match(r"^`([^`]+)`", line).group(1)
            segments.append((segment_id, extract_bilingual(line.split("` ", 1)[1], "KK: ")))
        question = extract_bilingual(next(x for x in lines if x.startswith("Вопрос KK:")), "Вопрос KK: ")
        option_line = next(x for x in lines if x.startswith("Варианты: "))
        options = []
        for match in re.finditer(r"([ABC]) — KK «(.+?)», RU «(.+?)»(?:;|\.)", option_line):
            options.append((match.group(1), {"kk": match.group(2), "ru": match.group(3)}))
        key_line = next(x for x in lines if x.startswith("Ключ: "))
        key_match = re.search(r"Ключ: \*\*([ABC])\*\*, доказательство `\{([^}]+)\}`", key_line)
        if not key_match or len(options) != 3:
            raise ValueError(f"Could not parse options/key for {heading.group(0)}")
        task = {"id": f"{heading.group(1)}-{heading.group(2)}", "segments": segments,
                "question": question, "options": options, "key": key_match.group(1),
                "evidence": key_match.group(2)}
        if not all(x in {s[0] for s in segments} for x in task["evidence"].split(", ")):
            raise ValueError(f"Evidence missing for {task['id']}")
        result[heading.group(1)].append(task)
    return result


DATA = parse()
LABEL = {
    "kk": {"PRE": "КІРІС ДИАГНОСТИКАСЫ", "POST": "ҚОРЫТЫНДЫ ДИАГНОСТИКА",
           "draft": "ЖОБА · АДАМ ТЕКСЕРУІ ҚАЖЕТ", "student": "Оқушы парағы",
           "teacher": "Мұғалім кілті", "answer": "Жауап", "evidence": "Дәлел болатын үзінділердің ID-лері",
           "participant": "Қатысушы коды: __________    Күні: __________",
           "footer": "ойдан құрастырылған мәтіндер",
           "instruction": "Әр тапсырмадағы мәтінді оқы. Бір жауапты таңда және оны дәлелдейтін үзінді ID-лерін жаз. Көмек берілмейді."},
    "ru": {"PRE": "ВХОДНАЯ ДИАГНОСТИКА", "POST": "ИТОГОВАЯ ДИАГНОСТИКА",
           "draft": "ЧЕРНОВИК · НУЖНА ПРОВЕРКА ЧЕЛОВЕКОМ", "student": "Лист ученика",
           "teacher": "Ключ учителя", "answer": "Ответ", "evidence": "ID фрагментов-доказательств",
           "participant": "Код участника: __________    Дата: __________",
           "footer": "вымышленные тексты",
           "instruction": "Прочитай текст каждого задания. Выбери один ответ и запиши ID фрагментов, которые его доказывают. Подсказок нет."},
}


def para(text, size=10, leading=14, bold=False, color=NAVY, after=5):
    font = "SAUATDiagBold" if bold else "SAUATDiag"
    return Paragraph(escape(text), ParagraphStyle("x", fontName=font, fontSize=size,
                                                  leading=leading, textColor=color, spaceAfter=after))


def decor(canvas, doc):
    width, height = A4
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, height - 42, width, 42, fill=1, stroke=0)
    canvas.setFont("SAUATDiagBold", 10)
    canvas.setFillColor(colors.white)
    canvas.drawString(36, height - 27, "SAUAT  /  ОҚЫ ДА ДӘЛЕЛДЕ")
    canvas.setStrokeColor(colors.HexColor("#C9D5D9"))
    canvas.line(36, 34, width - 36, 34)
    canvas.setFont("SAUATDiag", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(36, 22, f"{doc.phase} · draft · {doc.lang} · {LABEL[doc.lang]['footer']}")
    canvas.drawRightString(width - 36, 22, str(doc.page))
    canvas.restoreState()


def build(phase, lang, teacher, verbose=True):
    l = LABEL[lang]
    role = "teacher" if teacher else "student"
    path = OUT / f"diagnostic_{phase.lower()}_{lang}_{role}_DRAFT.pdf"
    doc = BaseDocTemplate(str(path), pagesize=A4, leftMargin=42, rightMargin=42,
                          topMargin=59, bottomMargin=45)
    doc.phase, doc.lang = phase, lang
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height,
                  leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates(PageTemplate(id="main", frames=[frame], onPage=decor))
    flow = [para(l["draft"], 8, 11, True, TEAL),
            para(l[phase], 19, 25, True, NAVY), para(l[role], 8, 11, True, TEAL, 10)]
    if not teacher:
        flow.append(para(l["participant"], 9, 13, False, MUTED, 9))
        flow.append(para(l["instruction"], 10, 14, False, NAVY, 14))
    for task in DATA[phase]:
        block = [para(task["id"], 11, 15, True, TEAL, 5)]
        if not teacher:
            for sid, segment in task["segments"]:
                block.append(para(f"{sid}  {segment[lang]}", 9.8, 13.5, False, NAVY, 5))
            block.append(para(task["question"][lang], 10, 14, True, NAVY, 6))
            for option_id, option in task["options"]:
                block.append(para(f"□  {option_id}.  {option[lang]}", 9.5, 13, False, NAVY, 2))
            block.append(para(f'{l["answer"]}: ______    {l["evidence"]}: _______________',
                              8.7, 11.5, False, MUTED, 5))
        else:
            block.extend([para(task["question"][lang], 10, 14, True, NAVY),
                          para(f'{l["answer"]}: {task["key"]}    {l["evidence"]}: {{{task["evidence"]}}}',
                               9.5, 13, False, NAVY)])
        block.append(Spacer(1, 13))
        flow.append(KeepTogether(block))
    doc.build(flow)
    if verbose:
        print(path)


def build_all(verbose=True):
    for phase in ("PRE", "POST"):
        for language in ("kk", "ru"):
            for is_teacher in (False, True):
                build(phase, language, is_teacher, verbose)

    for role in ("student", "teacher"):
        writer = PdfWriter()
        for phase in ("PRE", "POST"):
            for language in ("kk", "ru"):
                writer.append(str(OUT / f"diagnostic_{phase.lower()}_{language}_{role}_DRAFT.pdf"))
        path = OUT / f"SAUAT_diagnostics_{role}_kk_ru_DRAFT.pdf"
        with path.open("wb") as stream:
            writer.write(stream)
        if verbose:
            print(path)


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
        print("PASS: all 10 diagnostic PDFs match current Markdown")
    elif not sys.argv[1:]:
        build_all()
    else:
        raise SystemExit("Usage: python tools/render-diagnostics-pdf.py [--check]")
