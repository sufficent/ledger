use rust_xlsxwriter::*;
use rusqlite::Connection;
use crate::models::staff::Staff;
use crate::repository::staff_repo::StaffRepository;
use crate::repository::order_repo::OrderRepository;

/// 生成「月度汇总对比」Excel文件
/// 列: 员工 | {月份1} | {月份2} | ... | 合计
/// 行: 每位员工的各月单量
/// 末尾行: 各月总计
pub fn build_monthly_comparison(
    conn: &Connection,
    periods: &[(i32, i32)],  // [(year, month), ...]
) -> Result<Vec<u8>, String> {
    let staff_list: Vec<Staff> = StaffRepository::get_all(conn)?;

    // 预计算每位员工在每个周期的单量
    // data[staff_idx][period_idx] = total
    let mut data: Vec<Vec<i64>> = Vec::new();

    for staff in &staff_list {
        let mut staff_data: Vec<i64> = Vec::new();
        let mut staff_total: i64 = 0;
        for (y, m) in periods {
            let summary = OrderRepository::get_monthly_summary(conn, *y, *m)?;
            let employee_total = summary.per_staff.iter()
                .find(|s| s.staff_id == staff.id)
                .map(|s| s.total)
                .unwrap_or(0);
            staff_data.push(employee_total);
            staff_total += employee_total;
        }
        staff_data.push(staff_total); // 最后一列是合计
        data.push(staff_data);
    }

    let mut workbook = Workbook::new();
    let worksheet = workbook.add_worksheet()
        .set_name("月度汇总对比")
        .map_err(|e| e.to_string())?;

    let header_format = Format::new()
        .set_bold()
        .set_background_color(Color::RGB(0x4F6EF7))
        .set_font_color(Color::White)
        .set_border(FormatBorder::Thin);

    let data_format = Format::new().set_border(FormatBorder::Thin);
    let total_format = Format::new()
        .set_bold()
        .set_background_color(Color::RGB(0xEEF0FF))
        .set_border(FormatBorder::Thin);

    // 表头: 员工 | 月份1 | 月份2 | ... | 合计
    worksheet.write_with_format(0, 0, "员工", &header_format).map_err(|e| e.to_string())?;
    for (i, (y, m)) in periods.iter().enumerate() {
        let col = (i + 1) as u16;
        worksheet.write_with_format(0, col, &format!("{}年{}月", y, m), &header_format).map_err(|e| e.to_string())?;
    }
    let total_col = (periods.len() + 1) as u16;
    worksheet.write_with_format(0, total_col, "合计", &header_format).map_err(|e| e.to_string())?;

    // 数据行
    let mut period_totals: Vec<i64> = vec![0; periods.len()];
    let mut grand_total: i64 = 0;

    for (staff_idx, staff) in staff_list.iter().enumerate() {
        let row = (staff_idx + 1) as u32;
        worksheet.write_with_format(row, 0, &staff.name, &data_format).map_err(|e| e.to_string())?;

        for (period_idx, _) in periods.iter().enumerate() {
            let val = data[staff_idx][period_idx];
            let col = (period_idx + 1) as u16;
            if val > 0 {
                worksheet.write_with_format(row, col, val as f64, &data_format).map_err(|e| e.to_string())?;
            }
            period_totals[period_idx] += val;
        }

        let staff_total = data[staff_idx][periods.len()];
        grand_total += staff_total;
        if staff_total > 0 {
            worksheet.write_with_format(row, total_col, staff_total as f64, &data_format).map_err(|e| e.to_string())?;
        }
    }

    // 合计行
    let total_row = (staff_list.len() + 1) as u32;
    worksheet.write_with_format(total_row, 0, "合计", &total_format).map_err(|e| e.to_string())?;
    for (i, _) in periods.iter().enumerate() {
        let col = (i + 1) as u16;
        worksheet.write_with_format(total_row, col, period_totals[i] as f64, &total_format).map_err(|e| e.to_string())?;
    }
    worksheet.write_with_format(total_row, total_col, grand_total as f64, &total_format).map_err(|e| e.to_string())?;

    // 列宽
    worksheet.set_column_width(0, 14).map_err(|e| e.to_string())?;
    for i in 0..periods.len() {
        worksheet.set_column_width((i + 1) as u16, 14).map_err(|e| e.to_string())?;
    }
    worksheet.set_column_width(total_col, 14).map_err(|e| e.to_string())?;

    workbook.save_to_buffer().map_err(|e| e.to_string())
}
