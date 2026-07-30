use rust_xlsxwriter::*;
use crate::repository::order_repo::OrderRepository;
use rusqlite::Connection;
use std::collections::BTreeMap;

/// 生成「月度明细」Excel —— 日视图矩阵格式
/// 行=日期，列=成员，单元格显示 日单量/扣罚单/剩余单量
pub fn build_monthly_detail(conn: &Connection, year: i32, month: i32) -> Result<Vec<u8>, String> {
    let records = OrderRepository::get_monthly(conn, year, month)?;
    let summary = OrderRepository::get_monthly_summary(conn, year, month)?;

    // 收集成员列表（按staff_id排序）
    let mut staff_map: BTreeMap<i64, String> = BTreeMap::new();
    for s in &summary.per_staff { staff_map.insert(s.staff_id, s.staff_name.clone()); }

    // 按日期分组
    let mut day_map: BTreeMap<i32, Vec<&crate::models::order_record::OrderRecord>> = BTreeMap::new();
    for rec in &records {
        day_map.entry(rec.day).or_default().push(rec);
    }

    let mut workbook = Workbook::new();
    let sheet_name = format!("{}年{}月明细", year, month);
    let worksheet = workbook.add_worksheet().set_name(&sheet_name).map_err(|e| e.to_string())?;

    let hdr = Format::new().set_bold().set_background_color(Color::RGB(0x4F6EF7))
        .set_font_color(Color::White).set_border(FormatBorder::Thin);
    let cell_fmt = Format::new().set_border(FormatBorder::Thin).set_align(FormatAlign::VerticalCenter).set_text_wrap();
    let total_fmt = Format::new().set_bold().set_background_color(Color::RGB(0xEEF0FF)).set_border(FormatBorder::Thin);
    let rest_fmt = Format::new().set_font_color(Color::RGB(0xBBBBBB)).set_border(FormatBorder::Thin).set_align(FormatAlign::Center);

    // 表头: 日期 | 成员1 | 成员2 | ... | 日单合计 | 扣罚 | 剩余
    let mut col: u16 = 0;
    worksheet.write_with_format(0, col, "日期", &hdr).map_err(|e| e.to_string())?; col += 1;
    let staff_ids: Vec<i64> = staff_map.keys().copied().collect();
    for &sid in &staff_ids {
        worksheet.write_with_format(0, col, staff_map[&sid].as_str(), &hdr).map_err(|e| e.to_string())?;
        col += 1;
    }
    let total_start = col;
    worksheet.write_with_format(0, col, "日单合计", &hdr).map_err(|e| e.to_string())?; col += 1;
    worksheet.write_with_format(0, col, "扣罚", &hdr).map_err(|e| e.to_string())?; col += 1;
    worksheet.write_with_format(0, col, "剩余", &hdr).map_err(|e| e.to_string())?; col += 1;
    let total_cols = col;

    // 数据行
    let mut row: u32 = 1;
    for (day, day_recs) in &day_map {
        col = 0;
        worksheet.write_with_format(row, col, &format!("{}月{}日", month, day), &cell_fmt).map_err(|e| e.to_string())?; col += 1;

        let mut day_daily: i64 = 0;
        let mut day_penalty: i64 = 0;
        let mut day_remaining: i64 = 0;

        for &sid in &staff_ids {
            if let Some(rec) = day_recs.iter().find(|r| r.staff_id == sid) {
                if rec.is_rest {
                    worksheet.write_with_format(row, col, "休", &rest_fmt).map_err(|e| e.to_string())?;
                } else if rec.penalty > 0 {
                    let txt = format!("日{}\n扣{}\n剩{}", rec.daily_order, rec.penalty, rec.remaining);
                    worksheet.write_with_format(row, col, &txt, &cell_fmt).map_err(|e| e.to_string())?;
                } else {
                    worksheet.write_with_format(row, col, rec.remaining as f64, &cell_fmt).map_err(|e| e.to_string())?;
                }
                day_daily += rec.daily_order as i64;
                day_penalty += rec.penalty as i64;
                day_remaining += rec.remaining as i64;
            }
            col += 1;
        }

        worksheet.write_with_format(row, total_start, day_daily as f64, &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, total_start + 1, if day_penalty > 0 { day_penalty as f64 } else { 0.0 }, &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, total_start + 2, day_remaining as f64, &total_fmt).map_err(|e| e.to_string())?;
        row += 1;
    }

    // 月合计行
    row += 1;
    col = 0;
    worksheet.write_with_format(row, col, "月合计", &total_fmt).map_err(|e| e.to_string())?; col += 1;

    for &sid in &staff_ids {
        let total = summary.per_staff.iter().find(|s| s.staff_id == sid).map(|s| s.total).unwrap_or(0);
        worksheet.write_with_format(row, col, total as f64, &total_fmt).map_err(|e| e.to_string())?;
        col += 1;
    }
    // 总计
    let grand_daily: i64 = records.iter().map(|r| r.daily_order as i64).sum();
    worksheet.write_with_format(row, total_start, grand_daily as f64, &total_fmt).map_err(|e| e.to_string())?;
    worksheet.write_with_format(row, total_start + 1, summary.grand_penalty as f64, &total_fmt).map_err(|e| e.to_string())?;
    worksheet.write_with_format(row, total_start + 2, summary.grand_total as f64, &total_fmt).map_err(|e| e.to_string())?;

    // 列宽
    worksheet.set_column_width(0, 10).map_err(|e| e.to_string())?;
    for i in 1..staff_ids.len() as u16 + 1 { worksheet.set_column_width(i, 12).map_err(|e| e.to_string())?; }
    for i in total_start..total_cols { worksheet.set_column_width(i, 10).map_err(|e| e.to_string())?; }

    workbook.save_to_buffer().map_err(|e| e.to_string())
}
