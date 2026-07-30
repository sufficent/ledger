use rust_xlsxwriter::*;
use rusqlite::{params, Connection};
use crate::repository::order_repo::OrderRepository;
use crate::repository::staff_repo::StaffRepository;

/// 生成「员工维度」Excel —— 每月一个Sheet，日视图格式
pub fn build_employee_range(
    conn: &Connection, staff_id: i64,
    start_year: i32, start_month: i32, end_year: i32, end_month: i32,
) -> Result<Vec<u8>, String> {
    let staff = StaffRepository::get_by_id(conn, staff_id)?;

    let hdr = Format::new().set_bold().set_background_color(Color::RGB(0x4F6EF7))
        .set_font_color(Color::White).set_border(FormatBorder::Thin);
    let cell_fmt = Format::new().set_border(FormatBorder::Thin);
    let total_fmt = Format::new().set_bold().set_background_color(Color::RGB(0xEEF0FF)).set_border(FormatBorder::Thin);
    let rest_fmt = Format::new().set_font_color(Color::RGB(0xBBBBBB)).set_border(FormatBorder::Thin).set_align(FormatAlign::Center);

    // 生成月份列表
    let mut month_list: Vec<(i32, i32)> = Vec::new();
    let (mut cy, mut cm) = (start_year, start_month);
    loop {
        month_list.push((cy, cm));
        if cy == end_year && cm == end_month { break; }
        cm += 1; if cm > 12 { cm = 1; cy += 1; }
    }

    let mut workbook = Workbook::new();

    for (y, m) in &month_list {
        let records = OrderRepository::get_monthly(conn, *y, *m)?;
        let my_records: Vec<_> = records.iter().filter(|r| r.staff_id == staff_id).collect();

        let sheet_name = format!("{}年{}月", y, m);
        let worksheet = workbook.add_worksheet().set_name(&sheet_name).map_err(|e| e.to_string())?;

        // 表头
        worksheet.write_with_format(0, 0, "日期", &hdr).map_err(|e| e.to_string())?;
        worksheet.write_with_format(0, 1, "班/休", &hdr).map_err(|e| e.to_string())?;
        worksheet.write_with_format(0, 2, "日单量", &hdr).map_err(|e| e.to_string())?;
        worksheet.write_with_format(0, 3, "扣罚单", &hdr).map_err(|e| e.to_string())?;
        worksheet.write_with_format(0, 4, "剩余单量", &hdr).map_err(|e| e.to_string())?;

        let mut row: u32 = 1;
        let mut total_daily: i64 = 0;
        let mut total_penalty: i64 = 0;
        let mut total_remaining: i64 = 0;

        for rec in &my_records {
            let date_str = format!("{}月{}日", rec.month, rec.day);
            worksheet.write_with_format(row, 0, &date_str, &cell_fmt).map_err(|e| e.to_string())?;

            if rec.is_rest {
                worksheet.write_with_format(row, 1, "休", &rest_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 2, 0.0, &rest_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 3, 0.0, &rest_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 4, 0.0, &rest_fmt).map_err(|e| e.to_string())?;
            } else {
                worksheet.write_with_format(row, 1, "班", &cell_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 2, rec.daily_order as f64, &cell_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 3, rec.penalty as f64, &cell_fmt).map_err(|e| e.to_string())?;
                worksheet.write_with_format(row, 4, rec.remaining as f64, &cell_fmt).map_err(|e| e.to_string())?;
            }
            total_daily += rec.daily_order as i64;
            total_penalty += rec.penalty as i64;
            total_remaining += rec.remaining as i64;
            row += 1;
        }

        // 合计
        row += 1;
        worksheet.write_with_format(row, 0, "月度合计", &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, 1, "", &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, 2, total_daily as f64, &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, 3, total_penalty as f64, &total_fmt).map_err(|e| e.to_string())?;
        worksheet.write_with_format(row, 4, total_remaining as f64, &total_fmt).map_err(|e| e.to_string())?;

        for i in 0..=4 { worksheet.set_column_width(i, 13).map_err(|e| e.to_string())?; }
    }

    workbook.save_to_buffer().map_err(|e| e.to_string())
}
