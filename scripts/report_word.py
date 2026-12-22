"""Create the editable Word edition from the same content as the PDF report."""
from io import BytesIO
from pathlib import Path
import json

import pymupdf
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE
from docx.shared import Inches, Pt, RGBColor
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'deliverables'
document = Document()
section = document.sections[0]
section.page_width = Inches(8.27)
section.page_height = Inches(11.69)
section.top_margin = Inches(0.55)
section.bottom_margin = Inches(0.65)
section.left_margin = section.right_margin = Inches(0.58)
section.footer_distance = Inches(0.30)
green = RGBColor.from_string('164B38')
dark = RGBColor.from_string('172A24')

normal = document.styles['Normal']
normal.font.name = 'Calibri'
normal.font.size = Pt(10.5)
normal.font.color.rgb = dark
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.line_spacing = 1.08
for name, size in [('Title', 26), ('Heading 1', 23), ('Heading 2', 14)]:
    style = document.styles[name]
    style.font.name = 'Calibri'
    style.font.size = Pt(size)
    style.font.color.rgb = green
    style.font.bold = True
    style.paragraph_format.space_before = Pt(6)
    style.paragraph_format.space_after = Pt(6)

footer = section.footer.paragraphs[0]
footer.paragraph_format.space_after = Pt(0)
footer.add_run('COMSATS University Islamabad  |  Department of Computer Science    ')
field = OxmlElement('w:fldSimple')
field.set(qn('w:instr'), 'PAGE')
footer._p.append(field)
for run in footer.runs:
    run.font.size = Pt(9)
    run.font.color.rgb = green

page_count = 0


def header(title, subtitle=''):
    global page_count
    if page_count:
        document.add_page_break()
    page_count += 1
    document.add_heading(title, 0 if page_count == 1 else 1)
    p = document.add_paragraph(subtitle or 'CampusMart  |  CSC337 Advanced Web Technologies')
    p.paragraph_format.space_after = Pt(12)
    p.runs[0].font.color.rgb = green
    p.runs[0].font.size = Pt(10)


def body(text):
    document.add_paragraph(text)


def project_link(url):
    p = document.add_paragraph('GitHub repository: ')
    relationship = p.part.relate_to(url, RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    hyperlink = OxmlElement('w:hyperlink')
    hyperlink.set(qn('r:id'), relationship)
    run = OxmlElement('w:r')
    properties = OxmlElement('w:rPr')
    color = OxmlElement('w:color')
    color.set(qn('w:val'), '164B38')
    underline = OxmlElement('w:u')
    underline.set(qn('w:val'), 'single')
    properties.append(color)
    properties.append(underline)
    run.append(properties)
    text = OxmlElement('w:t')
    text.text = url
    run.append(text)
    hyperlink.append(run)
    p._p.append(hyperlink)


def sub(text):
    document.add_heading(text, 2)


def table(data, widths):
    t = document.add_table(rows=0, cols=len(widths))
    t.style = 'Table Grid'
    t.autofit = False
    available = 7.09
    for column, width in zip(t.columns, widths):
        column.width = Inches(available * width / sum(widths))
    for i, row in enumerate(data):
        cells = t.add_row().cells
        for j, (cell, text) in enumerate(zip(cells, row)):
            cell.width = Inches(available * widths[j] / sum(widths))
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.space_before = Pt(4)
            run = p.add_run(str(text))
            run.font.size = Pt(9)
            run.bold = i == 0
            if i == 0:
                shading = OxmlElement('w:shd')
                shading.set(qn('w:fill'), 'E8EFE9')
                cell._tc.get_or_add_tcPr().append(shading)
    document.add_paragraph().paragraph_format.space_after = Pt(0)


def picture(source, height, wide=7.09):
    if isinstance(source, Path):
        source = str(source)
    with Image.open(source) as im:
        w, h = im.size
    scale = min(wide / w, height / 72 / h)
    if hasattr(source, 'seek'):
        source.seek(0)
    p = document.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.add_run().add_picture(source, width=Inches(w * scale), height=Inches(h * scale))


def image(name, height=255):
    path = ROOT / 'evidence' / name
    if path.exists():
        picture(path, height)


def diagram(page_index, bounds, height):
    with pymupdf.open(OUT / 'CampusMart Technical Report.pdf') as pdf:
        pixmap = pdf[page_index].get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(*bounds))
        picture(BytesIO(pixmap.tobytes('png')), height)


def folder_tree():
    paths = (ROOT / 'evidence/app-tree.txt').read_text(encoding='utf-8').splitlines()
    split = (len(paths) + 1) // 2
    t = document.add_table(rows=split, cols=2)
    t.autofit = False
    for i, cell_pair in enumerate(row.cells for row in t.rows):
        for j, cell in enumerate(cell_pair):
            index = i + j * split
            cell.width = Inches(3.54)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = Pt(10.8)
            r = p.add_run(paths[index] if index < len(paths) else '')
            r.font.name = 'Consolas'
            r.font.size = Pt(7.6)


def end():
    pass


# Share paragraphs, tables, and original evidence images with the PDF source.
# Only the two vector diagrams require image conversion; the text remains editable.
source = (ROOT / 'scripts/report.py').read_text(encoding='utf-8')
content = source[source.index("header('CampusMart'"):source.index('C.save()')]
begin = content.index('# architecture boxes')
finish = content.index('y=355', begin) + len('y=355')
content = content[:begin] + 'diagram(2, (42, 158, 554, 463), 245)' + content[finish:]
begin = content.index("files=(ROOT/'evidence/app-tree.txt')")
finish = content.index('y-=max(map(len,columns))*12+14', begin) + len('y-=max(map(len,columns))*12+14')
content = content[:begin] + 'folder_tree()' + content[finish:]
begin = content.index('# ER diagram compact')
finish = content.index('y=430', begin) + len('y=430')
content = content[:begin] + 'diagram(8, (42, 158, 554, 390), 215)' + content[finish:]
exec(compile(content, 'shared-report-content', 'exec'), globals())
document.core_properties.title = 'CampusMart Technical Report'
document.core_properties.author = 'Maaz Khan, Muhammad Hamza Habib, Shafi Azam'
document.save(OUT / 'CampusMart Technical Report.docx')
print(OUT / 'CampusMart Technical Report.docx')
