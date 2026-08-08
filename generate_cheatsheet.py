#!/usr/bin/env python3
"""Build the concise 160-question Ukrainian answer key PDF."""

from __future__ import annotations

import html
import json
import subprocess
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
)

ROOT = Path(__file__).resolve().parent
QUESTIONS_JS = ROOT / "questions.js"
OUTPUT = ROOT / "Кардіоінтерн_шпаргалка_160.pdf"

INK = colors.HexColor("#17212B")
DIM = colors.HexColor("#51606E")
LINE = colors.HexColor("#D9E0E5")
PHOS = colors.HexColor("#168B5B")
VIOLET = colors.HexColor("#7457B8")
BG = colors.HexColor("#101418")


def load_questions() -> list[dict]:
    node_code = (
        "global.window={};"
        f"require({json.dumps(str(QUESTIONS_JS))});"
        "process.stdout.write(JSON.stringify(window.QUESTION_BANK));"
    )
    raw = subprocess.check_output(["node", "-e", node_code], text=True)
    data = json.loads(raw)
    if len(data) != 160:
        raise ValueError(f"Expected 160 questions, got {len(data)}")
    return data


def register_fonts() -> None:
    base = Path("/System/Library/Fonts/Supplemental")
    pdfmetrics.registerFont(TTFont("ArialUA", str(base / "Arial.ttf")))
    pdfmetrics.registerFont(TTFont("ArialUA-Bold", str(base / "Arial Bold.ttf")))


def page_header(canvas, doc) -> None:
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(16 * mm, height - 13 * mm, width - 16 * mm, height - 13 * mm)
    canvas.setFillColor(PHOS)
    canvas.setFont("ArialUA-Bold", 7.2)
    canvas.drawString(16 * mm, height - 10 * mm, "КАРДІОІНТЕРН / ШПАРГАЛКА")
    canvas.setFillColor(DIM)
    canvas.setFont("ArialUA", 7.2)
    canvas.drawRightString(width - 16 * mm, height - 10 * mm, "160 ПИТАНЬ · 110 БАЗА + 50 ДОДАНО")
    canvas.line(16 * mm, 12 * mm, width - 16 * mm, 12 * mm)
    canvas.setFont("ArialUA", 7)
    canvas.drawString(16 * mm, 8.5 * mm, "Навчальний матеріал · перевіряйте клінічні рішення за актуальними протоколами")
    canvas.drawRightString(width - 16 * mm, 8.5 * mm, f"{doc.page}")
    canvas.restoreState()


def cover(canvas, doc) -> None:
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(BG)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setStrokeColor(PHOS)
    canvas.setLineWidth(2)
    path = canvas.beginPath()
    points = [(20, 560), (80, 560), (98, 520), (126, 625), (158, 495), (190, 585), (220, 535), (286, 535), (310, 570), (340, 545), (400, 545)]
    path.moveTo(*points[0])
    for x, y in points[1:]:
        path.lineTo(x, y)
    canvas.drawPath(path, stroke=1, fill=0)
    canvas.setFillColor(colors.HexColor("#63717E"))
    canvas.setFont("ArialUA", 8)
    canvas.drawString(18 * mm, 12 * mm, "Підготовлено як навчальний додаток до інтерактивного тренажера")
    canvas.restoreState()


def build_pdf() -> Path:
    register_fonts()
    questions = load_questions()
    width, height = A4
    margin_x = 16 * mm
    header = 18 * mm
    footer = 16 * mm
    gap = 6 * mm
    column_width = (width - 2 * margin_x - gap) / 2

    doc = BaseDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        leftMargin=margin_x,
        rightMargin=margin_x,
        topMargin=header,
        bottomMargin=footer,
        title="Кардіоінтерн — шпаргалка 160 відповідей",
        author="Навчальний тренажер Кардіоінтерн",
        subject="Кардіохірургія та серцево-судинна патологія",
    )
    cover_frame = Frame(margin_x, 20 * mm, width - 2 * margin_x, height - 40 * mm, id="cover")
    left = Frame(margin_x, footer, column_width, height - header - footer, id="left", leftPadding=0, rightPadding=2 * mm, topPadding=2 * mm, bottomPadding=0)
    right = Frame(margin_x + column_width + gap, footer, column_width, height - header - footer, id="right", leftPadding=2 * mm, rightPadding=0, topPadding=2 * mm, bottomPadding=0)
    doc.addPageTemplates([
        PageTemplate(id="Cover", frames=[cover_frame], onPage=cover),
        PageTemplate(id="Body", frames=[left, right], onPage=page_header),
    ])

    styles = getSampleStyleSheet()
    cover_kicker = ParagraphStyle("cover-kicker", fontName="ArialUA-Bold", fontSize=10, leading=13, textColor=colors.HexColor("#4DD0E1"), spaceAfter=18, tracking=1.2)
    cover_title = ParagraphStyle("cover-title", fontName="ArialUA-Bold", fontSize=34, leading=38, textColor=colors.HexColor("#E8EDF2"), spaceAfter=12)
    cover_sub = ParagraphStyle("cover-sub", fontName="ArialUA", fontSize=14, leading=20, textColor=colors.HexColor("#9BA8B4"), spaceAfter=26)
    cover_stat = ParagraphStyle("cover-stat", fontName="ArialUA-Bold", fontSize=18, leading=23, textColor=colors.HexColor("#3DDC97"), spaceAfter=5)
    cover_note = ParagraphStyle("cover-note", fontName="ArialUA", fontSize=10.5, leading=15, textColor=colors.HexColor("#9BA8B4"), spaceBefore=20)
    question_style = ParagraphStyle("question", fontName="ArialUA-Bold", fontSize=9.2, leading=11.4, textColor=INK, spaceAfter=2, alignment=TA_LEFT)
    answer_style = ParagraphStyle("answer", fontName="ArialUA", fontSize=8.7, leading=11.1, textColor=DIM, spaceAfter=7)
    section_style = ParagraphStyle("section", fontName="ArialUA-Bold", fontSize=13, leading=16, textColor=INK, spaceBefore=4, spaceAfter=8)
    source_style = ParagraphStyle("source", fontName="ArialUA", fontSize=8.5, leading=12, textColor=DIM, spaceAfter=6)

    story = [
        Spacer(1, 42 * mm),
        Paragraph("КАРДІОІНТЕРН", cover_kicker),
        Paragraph("Шпаргалка коротких відповідей", cover_title),
        Paragraph("Кардіохірургія та серцево-судинна патологія", cover_sub),
        Paragraph("160 питань", cover_stat),
        Paragraph("110 із наданої бази · 50 додаткових", cover_sub),
        Paragraph("Формат: питання → одна коротка правильна відповідь. Окремі неточності вихідної бази виправлено відповідно до сучасних клінічних настанов.", cover_note),
        NextPageTemplate("Body"),
        PageBreak(),
    ]

    for item in questions:
        marker_color = PHOS if item["source"] == "База PDF" else VIOLET
        marker = "БАЗА" if item["source"] == "База PDF" else "ДОДАНО"
        question = html.escape(item["question"])
        answer = html.escape(item["correct"])
        block = KeepTogether([
            Paragraph(f'<font color="{marker_color.hexval()}">{item["id"]:03d} · {marker}</font>  {question}', question_style),
            Paragraph(f'<font color="{PHOS.hexval()}"><b>Відповідь:</b></font> {answer}', answer_style),
        ])
        story.append(block)

    story.extend([
        PageBreak(),
        Paragraph("Перевірочні джерела", section_style),
        Paragraph("Європейське товариство кардіологів (ESC): Adult Congenital Heart Disease, 2020 — escardio.org/guidelines", source_style),
        Paragraph("ESC/EACTS Guidelines for the Management of Valvular Heart Disease, 2025 — escardio.org/guidelines", source_style),
        Paragraph("ESC Guidelines for Chronic Coronary Syndromes, 2024 — escardio.org/guidelines", source_style),
        Paragraph("ESC Guidelines for Atrial Fibrillation, 2024 — escardio.org/guidelines", source_style),
        Paragraph("ESC Guidelines for Acute Pulmonary Embolism, 2019 — academic.oup.com/eurheartj", source_style),
        Paragraph("ESC Guidelines for Ventricular Arrhythmias and Prevention of Sudden Cardiac Death, 2022 — escardio.org/guidelines", source_style),
        Spacer(1, 8 * mm),
        Paragraph("Примітка", section_style),
        Paragraph("Шпаргалка призначена для повторення матеріалу перед тестуванням. Вона не замінює повні тексти настанов, локальні протоколи, консультацію викладача або клінічне рішення.", source_style),
    ])

    doc.build(story)
    return OUTPUT


if __name__ == "__main__":
    print(build_pdf())
