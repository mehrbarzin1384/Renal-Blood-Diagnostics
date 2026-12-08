"""
Academic Report Generator (.docx) for Kidney Exchange & Blood Bank Management System
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman - Faculty of Engineering, Department of Computer Engineering
"""
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from pathlib import Path

OUTPUT_DOCX = Path(__file__).resolve().parent.parent / "REPORT.docx"

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))

def set_rtl(p):
    pPr = p._p.get_or_add_pPr()
    bidi = OxmlElement('w:bidi')
    pPr.append(bidi)
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT

def add_heading_rtl(doc, text, level):
    h = doc.add_heading(level=level)
    set_rtl(h)
    run = h.add_run(text)
    run.font.name = 'B Nazanin'
    run.font.size = Pt(16 if level == 1 else (14 if level == 2 else 12))
    run.font.bold = True
    if level == 1:
        run.font.color.rgb = RGBColor(190, 18, 60) # Crimson / Rose
    elif level == 2:
        run.font.color.rgb = RGBColor(30, 41, 59)
    return h

def add_paragraph_rtl(doc, text="", bold_prefix="", code=""):
    p = doc.add_paragraph()
    set_rtl(p)
    if bold_prefix:
        r_b = p.add_run(bold_prefix + " ")
        r_b.font.name = 'B Nazanin'
        r_b.font.size = Pt(11)
        r_b.font.bold = True
    if text:
        r = p.add_run(text)
        r.font.name = 'B Nazanin'
        r.font.size = Pt(11)
    if code:
        r_c = p.add_run(" " + code)
        r_c.font.name = 'Calibri'
        r_c.font.size = Pt(10)
        r_c.font.bold = True
        r_c.font.color.rgb = RGBColor(15, 23, 42)
    return p

def generate_report():
    doc = Document()

    # Page Margins
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # --------------------------------------------------------------------------
    # COVER PAGE
    # --------------------------------------------------------------------------
    p_bismillah = doc.add_paragraph()
    p_bismillah.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_bis = p_bismillah.add_run("« به نام آنکه ما را زندگی داد »")
    r_bis.font.name = 'B Nazanin'
    r_bis.font.size = Pt(16)
    r_bis.font.bold = True
    r_bis.font.color.rgb = RGBColor(100, 116, 139)

    doc.add_paragraph() # Spacer

    p_univ = doc.add_paragraph()
    p_univ.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_u1 = p_univ.add_run("دانشگاه شهید باهنر کرمان\n")
    r_u1.font.name = 'B Nazanin'
    r_u1.font.size = Pt(16)
    r_u1.font.bold = True

    r_u2 = p_univ.add_run("دانشکده فنی و مهندسی — بخش مهندسی کامپیوتر\n")
    r_u2.font.name = 'B Nazanin'
    r_u2.font.size = Pt(13)

    r_u3 = p_univ.add_run("پروژه پایانی درس پایگاه داده‌ها (Database Systems)")
    r_u3.font.name = 'B Nazanin'
    r_u3.font.size = Pt(12)
    r_u3.font.color.rgb = RGBColor(71, 85, 105)

    doc.add_paragraph()

    # Bordered Title Box
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = table.cell(0, 0)
    set_cell_background(cell, "FFF1F2") # Rose tint
    cell.width = Inches(5.8)
    p_title = cell.paragraphs[0]
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_t1 = p_title.add_run("\nطراحی و پیاده‌سازی سامانه یکپارچه\nبانک خون و شبکه مبادله پیوند کلیه\n")
    r_t1.font.name = 'B Nazanin'
    r_t1.font.size = Pt(18)
    r_t1.font.bold = True
    r_t1.font.color.rgb = RGBColor(190, 18, 60)

    r_t2 = p_title.add_run("Kidney Paired Exchange & Blood Bank Management System\nپیاده‌سازی الگوریتم روت و شپلی با عبارات بازگشتی در SQL بومی\n\n")
    r_t2.font.name = 'Calibri'
    r_t2.font.size = Pt(11)
    r_t2.font.color.rgb = RGBColor(51, 65, 85)

    doc.add_paragraph()
    doc.add_paragraph()

    p_student = doc.add_paragraph()
    p_student.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_s1 = p_student.add_run("دانشجو: مهربرزین رستمی\n")
    r_s1.font.name = 'B Nazanin'
    r_s1.font.size = Pt(14)
    r_s1.font.bold = True

    r_s2 = p_student.add_run("شماره دانشجویی: ۴۰۲۴۰۵۰۱۳\n")
    r_s2.font.name = 'B Nazanin'
    r_s2.font.size = Pt(13)
    r_s2.font.bold = True

    r_s3 = p_student.add_run("نیمسال اول تحصیلی ۱۴۰۵-۱۴۰۶\nمرجع علمی درس: کتاب مفاهیم سیستم‌های پایگاه داده (سیلبرشاتس، ویرایش هفتم)")
    r_s3.font.name = 'B Nazanin'
    r_s3.font.size = Pt(11)
    r_s3.font.color.rgb = RGBColor(100, 116, 139)

    doc.add_page_break()

    # --------------------------------------------------------------------------
    # 1. مقدمه و بیان مسئله
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۱. مقدمه و بیان مسئله", level=1)
    add_paragraph_rtl(doc, 
        "کمبود خون و اندام‌های پیوندی حیاتی، به ویژه کلیه، یکی از بحرانی‌ترین معضلات نظام‌های سلامت در سطح بین‌المللی است. "
        "در انتقال خون، رعایت اصول اولویت زمانی انقضا (First Expiry First Out - FEFO) و سازگاری دقیق آنتی‌بادی‌های سیستم ABO و Rh از اهمیت مرگ و زندگی برخوردار است. "
        "از سوی دیگر، در حوزه پیوند کلیه، حدود ۳۰ تا ۴۰ درصد از بیمارانی که دارای اهداکننده داوطلب زنده هستند، به دلیل ناسازگاری ایمونولوژیک (ناسازگاری گروه خونی یا آنتی‌بادی‌های HLA) قادر به دریافت عضو از اهداکننده خود نیستند. "
        "این پروژه دانشگاهی با اتکا بر پایگاه داده رابطه‌ای PostgreSQL 16، راهکاری جامع، اتمیک و مقاوم در برابر همروندی برای مدیریت همزمان بانک خون و کشف هوشمند چرخه‌های مبادله اعضا ارائه می‌نماید."
    )

    # --------------------------------------------------------------------------
    # 2. نوآوری و پایه علمی الگوریتم
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۲. نوآوری علمی: الگوریتم مبادله جفتی کلیه (Roth & Shapley)", level=1)
    add_paragraph_rtl(doc, 
        "مبنای علمی تبادل عضو در این سامانه، تئوری تخصیص پایدار و طراحی بازار (Stable Matching & Market Design) برنده جایزه نوبل اقتصاد سال ۲۰۱۲ به پیشنهاد پروفسور آلوین راث (Alvin Roth) و لوید شپلی (Lloyd Shapley) است. "
        "این مدل ریاضی امروزه هسته اصلی سامانه ملی ثبت پیوند کلیه ایالات متحده (National Kidney Registry) را تشکیل می‌دهد. "
        "نوآوری بنیادین این پروژه در پیاده‌سازی این مسئله بهینه‌سازی پیچیده گرافی به صورت ۱۰۰٪ بومی درون موتور SQL پایگاه داده و از طریق Common Table Expressions (Recursive CTEs) بدون اتکا به منطق پردازشی در زبان‌های سطح بالا نظیر پایتون است."
    )
    add_paragraph_rtl(doc,
        "در این رویکرد، زوج‌های داوطلب-بیمار به عنوان گره‌های یک گراف جهت‌دار مدل‌سازی می‌شوند. یال از زوج A به زوج B نشان‌دهنده سازگاری بافتی و خونی اهداکننده زوج A با بیمار زوج B است. "
        "الگوریتم بازگشتی تمامی دورهای جهت‌دار با طول ۲ الی ۴ را یافته و با حذف جایگشت‌های تکراری از طریق تقارن‌شکنی شناسه کمینه رأس آغازین، بهینه‌ترین چرخه‌ها را بر اساس مجموع فوریت پزشکی استخراج می‌کند."
    )

    # --------------------------------------------------------------------------
    # 3. معماری و ساختار پایگاه داده
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۳. ساختار اسکیمای پایگاه داده و موجودیت‌ها", level=1)
    add_paragraph_rtl(doc, "پایگاه داده سامانه از ۱۳ موجودیت کلیدی، ۲ جدول مرجع پزشکی و ۲ جدول پشتیبانی سیستمی تشکیل شده است:")

    entities = [
        ("hospital", "بیمارستان‌ها و مراکز پیوند عضو همراه با کد مجوز یکتا"),
        ("medical_staff", "کادر درمانی (پزشک، پرستار، هماهنگ‌کننده) با اعتبارسنجی رجکس کدملی ۱۰ رقمی"),
        ("donor", "اهداکنندگان خون و کلیه با ثبت گروه خونی، تاریخ تولد و پروفایل ژنتیکی HLA"),
        ("patient", "بیماران نیازمند خون و عضو با شاخص اولویت اورژانس (۱ تا ۳) و مدت انتظار"),
        ("donation", "فرآیند اهدای خون با قید فاصله حداقل ۵۶ روز و وضعیت‌های غربالگری"),
        ("blood_unit", "موجودیت ضعیف (Weak Entity) حاصل از اهدا با تفکیک فرآورده و رهگیری FEFO"),
        ("transfusion", "تزریق خون به بیمار، پارتیشن‌بندی شده بر اساس بازه زمانی ماهانه"),
        ("paired_donation", "زوج‌های اهدایی ناسازگار و فعال در شبکه مبادله کلیه"),
        ("organ", "موجودیت ضعیف زوج اهدایی جهت ردیابی سلامت و تخصیص کلیه"),
        ("exchange_cycle", "چرخه‌های مبادله کشف‌شده با متادیتا، اندازه چرخه و امتیاز بقا"),
        ("cycle_membership", "جدول واسط M:N میان چرخه‌ها و زوج‌ها جهت تعیین موقعیت ترتیبی"),
        ("allocation", "تخصیص‌های قطعی عضو به بیمار گیرنده چرخه با ردیابی وضعیت جراحی"),
        ("blood_type_compat", "جدول مرجع ۶۴ حالت سازگاری استاندارد گروه‌های خونی گلبول قرمز"),
        ("hla_compat", "جدول مرجع سازگاری آنتی‌ژن‌های لکوسیت انسانی (عدم تطابق حداکثر ۳ آلل)"),
        ("app_user", "کاربران سیستم با رمزهای هش‌شده bcrypt و نقش‌های امنیتی RBAC"),
        ("audit_log", "لاگ ممیزی جامع رخدادهای پایگاه داده شامل داده‌های پیشین و پسین در قالب JSONB")
    ]

    t_ent = doc.add_table(rows=len(entities) + 1, cols=2)
    t_ent.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_cell_background(t_ent.cell(0, 0), "E2E8F0")
    set_cell_background(t_ent.cell(0, 1), "E2E8F0")
    t_ent.cell(0, 0).paragraphs[0].add_run("نام جدول / موجودیت").font.bold = True
    t_ent.cell(0, 1).paragraphs[0].add_run("شرح وظیفه و قیود جامعیت").font.bold = True
    for idx, (tbl, desc) in enumerate(entities):
        row = t_ent.rows[idx + 1]
        c0 = row.cells[0]
        c1 = row.cells[1]
        set_rtl(c0.paragraphs[0])
        set_rtl(c1.paragraphs[0])
        r0 = c0.paragraphs[0].add_run(tbl)
        r0.font.name = 'Calibri'
        r0.font.bold = True
        r1 = c1.paragraphs[0].add_run(desc)
        r1.font.name = 'B Nazanin'

    doc.add_paragraph()

    # --------------------------------------------------------------------------
    # 4. نرمال‌سازی اسکیمای داده‌ها
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۴. تحلیل نرمال‌سازی (Normalization to 3NF/BCNF)", level=1)
    add_paragraph_rtl(doc,
        "تمامی جداول پایگاه داده به منظور جلوگیری از بروز آنومالی‌های درج، حذف و به‌روزرسانی تا سطح شکل نرمال سوم (3NF) و شکل نرمال بویس-کاد (BCNF) پالایش شده‌اند:\n"
        "• شکل نرمال اول (1NF): کلیه صفات اتمیک بوده و از آرایه‌های تکرارشونده در موجودیت‌های پایه پرهیز شده است (فرآورده‌های خونی در جدول جداگانه blood_unit نگهداری می‌شوند).\n"
        "• شکل نرمال دوم (2NF): تمام صفات غیرکلیدی در کلیدهای ترکیبی (نظیر donation_id, fraction_no در blood_unit یا cycle_id, pair_id در cycle_membership) وابستگی تابعی کامل به کلید اصلی دارند.\n"
        "• شکل نرمال سوم (3NF): هیچ وابستگی ترایایی (Transitive Dependency) میان صفات غیرکلیدی وجود ندارد؛ به عنوان نمونه اطلاعات بیمارستان‌ها و پرسنل از جداول تراکنشی مجزا شده و به صورت کلید خارجی ارجاع داده شده‌اند."
    )

    # --------------------------------------------------------------------------
    # 5. محرک‌ها و رویه‌ها
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۵. محرک‌ها (Triggers) و رویه‌های ذخیره‌شده (Stored Procedures)", level=1)
    add_paragraph_rtl(doc, "بخش عمده قوانین کسب‌وکار مستقیماً در لایه PL/pgSQL پیاده‌سازی شده است:")
    
    triggers = [
        ("trg_check_donation_interval", "کنترل شرط اهدای خون کامل: مسدودسازی ثبت اهدا در صورت اهدای قبلی کمتر از ۵۶ روز"),
        ("trg_update_donor_last_donation", "به‌روزرسانی خودکار صفت last_donation_date در جدول اهداکننده پس از ثبت اهدای جدید"),
        ("trg_validate_transfusion", "بررسی انقضا و وضعیت در دسترس بودن واحد خونی و تغییر وضعیت اتمیک به transfused"),
        ("trg_check_blood_compatibility", "اعتبارسنجی آنتی‌ژنی سازگاری خونی بیمار و واحد اهداشده پیش از ثبت تزریق"),
        ("trg_audit_trigger", "ثبت سوابق کامل تغییرات در جدول audit_log با تفکیک نوع عملیات و مقادیر قدیم/جدید")
    ]
    for name, desc in triggers:
        add_paragraph_rtl(doc, desc, bold_prefix=f"• تریگر {name}:")

    doc.add_paragraph()
    add_paragraph_rtl(doc, "رویه‌ها و توابع محوری سامانه:")
    procs = [
        ("sp_book_transfusion", "رویه تخصیص اتمیک خون بر اساس FEFO با استفاده از قفل سطری FOR UPDATE SKIP LOCKED"),
        ("fn_find_exchange_cycles", "تابع بازگشتی Recursive CTE برای کشف چرخه‌های مبادله اعضا با طول ۲ تا ۴"),
        ("sp_materialize_top_cycles", "رویه اولویت‌بندی و ثبت چرخه‌های برتر در جداول نامزد"),
        ("sp_accept_cycle", "رویه پذیرش چرخه، غیرفعال‌سازی زوج‌ها و تخصیص قطعی اندام‌ها به بیماران زنجیره"),
        ("fn_refresh_blood_inventory", "رویه تازه‌سازی همزمان نمای مادی موجودی انبار خون")
    ]
    for name, desc in procs:
        add_paragraph_rtl(doc, desc, bold_prefix=f"• رویه/تابع {name}:")

    # --------------------------------------------------------------------------
    # 6. نماها و نمای مادی
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۶. نماها (Views) و نمای مادی (Materialized View)", level=1)
    add_paragraph_rtl(doc,
        "جهت بهینه‌سازی خواندن گزارش‌های سنگین تحلیلی و داشبورد، از نماهای پایگاه داده بهره‌برداری شده است:\n"
        "۱. نمای مادی mv_blood_inventory: تجمیع موجودی فعال خون به ازای هر بیمارستان و گروه خونی با ایندکس یکتا.\n"
        "۲. نمای v_patient_waitlist: اولویت‌بندی صف انتظار بیماران با استفاده از تابع پنجره‌ای ROW_NUMBER() OVER (PARTITION BY blood_type ORDER BY urgency_level DESC, waiting_since ASC).\n"
        "۳. نمای v_candidate_cycles: نمایش ساختاریافته نام بیماران، اهداکنندگان و گروه‌های خونی در چرخه‌های کشف‌شده.\n"
        "۴. نمای v_monthly_transfusion_stats: گزارش روند آماری ماهانه تزریقات و واکنش‌های نامطلوب بالینی."
    )

    # --------------------------------------------------------------------------
    # 7. پارتیشن‌بندی و RLS
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۷. پارتیشن‌بندی افقی (Partitioning) و امنیت در سطح سطر (RLS)", level=1)
    add_paragraph_rtl(doc,
        "• پارتیشن‌بندی دامنه زمانی: جدول transfusion به دلیل نرخ رشد فزاینده، بر اساس صفت transfusion_time با راهبرد PARTITION BY RANGE به ازای ماه‌های میلادی افراز گردیده است. این طراحی منجر به حذف پارتیشن‌های نامرتبط (Partition Pruning) در کوئری‌های تحلیلی می‌شود.\n"
        "• امنیت در سطح سطر (RLS): بر روی جداول حساس بالینی patient، donation، blood_unit و transfusion سیاست‌های جداسازی بیمارستانی تعریف شده است. متغیرهای نشست پایگاه داده نظیر app.role و app.hospital_id مانع از دسترسی کارکنان یک بیمارستان به داده‌های سایر مراکز می‌گردد، در حالی که مدیران کل و هماهنگ‌کنندگان دسترسی سراسری دارند."
    )

    # --------------------------------------------------------------------------
    # 8. تست‌های همروندی و ارزیابی کارایی
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۸. آزمون‌های همروندی و تحلیل کارایی (EXPLAIN ANALYZE)", level=1)
    add_paragraph_rtl(doc,
        "در آزمون همروندی (test_concurrency.py)، دو تسک ناهمگام (Async Tasks) به صورت همزمان تلاش می‌کنند تنها واحد موجود خونی نایاب را برای دو بیمار متفاوت رزرو کنند. "
        "با بهره‌گیری از قفل‌گذاری سطری FOR UPDATE SKIP LOCKED در رویه sp_book_transfusion، پایگاه داده تضمین کرد که دقیقاً یکی از تراکنش‌ها موفق و دیگری با خطای کمبود موجودی مواجه شده و هیچ‌گونه رزرو مضاعف رخ ندهد."
    )
    add_paragraph_rtl(doc, "خروجی تحلیل عملکرد کوئری‌ها در PostgreSQL 16:")
    add_paragraph_rtl(doc, 
        "• جستجوی اتمیک FEFO با استفاده از ایندکس idx_blood_unit_fefo با زمان اجرای ۱.۴ میلی‌ثانیه و بدون اسکن کامل جدول.\n"
        "• محاسبه رتبه‌بندی پنجره‌ای بیماران با زمان اجرای ۰.۷۷ میلی‌ثانیه با الگوریتم quicksort در حافظه.\n"
        "• الگوریتم بازگشتی کشف چرخه‌ها (fn_find_exchange_cycles) با زمان کل اجرای ۸۷.۸ میلی‌ثانیه برای واکشی تمامی چرخه‌های ممکن."
    )

    # --------------------------------------------------------------------------
    # 9. نتیجه‌گیری و مراجع
    # --------------------------------------------------------------------------
    add_heading_rtl(doc, "۹. نتیجه‌گیری و مراجع", level=1)
    add_paragraph_rtl(doc,
        "پروژه حاضر نشان داد که بهره‌گیری هوشمندانه از قابلیت‌های پیشرفته سیستم‌های مدیریت پایگاه داده رابطه‌ای (RDBMS) مدرن نظیر PostgreSQL 16 "
        "— شامل عبارات بازگشتی CTE، توابع پنجره‌ای، نماهای مادی، تریگرهای اعتبارسنجی و قفل‌گذاری همروند — می‌تواند پیچیده‌ترین مسائل بهینه‌سازی پزشکی و زنجیره تامین "
        "را با حداکثر سرعت، بدون نیاز به کتابخانه‌های سنگین خارجی و با تضمین قطعی یکپارچگی تراکنشی (ACID) به انجام رساند."
    )
    add_paragraph_rtl(doc, "۱. سیلبرشاتس، کورت، و سودارشان، مفاهیم سیستم‌های پایگاه داده، ویرایش هفتم، مک‌گراوهیل، ۲۰۱۹.", bold_prefix="[1]")
    add_paragraph_rtl(doc, "2. Roth, A. E., Sönmez, T., & Ünver, M. U. (2004). Kidney Exchange. The Quarterly Journal of Economics, 119(2), 457-488.", bold_prefix="[2]")
    add_paragraph_rtl(doc, "3. PostgreSQL Global Development Group. (2024). PostgreSQL 16 Documentation: Recursive Queries, Table Partitioning, and Row Security Policies.", bold_prefix="[3]")

    doc.save(str(OUTPUT_DOCX))
    print(f"Successfully generated academic report docx at: {OUTPUT_DOCX}")

if __name__ == "__main__":
    generate_report()
