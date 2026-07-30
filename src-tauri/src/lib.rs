mod db;
mod models;
mod repository;
mod commands;
mod export;

use tauri::Manager;
use db::Database;
use commands::staff_commands::*;
use commands::order_commands::*;
use commands::summary_commands::*;
use commands::export_commands::*;
use commands::utility_commands::*;
use commands::salary_commands::*;
use commands::config_commands::*;

/// 应用入口 — 初始化Tauri，注册插件和命令
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let app_dir = app.path().app_data_dir()
                .expect("无法获取应用数据目录");
            let database = Database::new(&app_dir)
                .expect("数据库初始化失败");
            app.manage(database);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // 员工管理
            get_all_staff,
            get_active_staff,
            add_staff,
            update_staff,
            toggle_staff_active,
            delete_staff,
            verify_system_password,
            // 订单记录
            get_monthly_records,
            get_daily_summary,
            get_all_records,
            add_order_record,
            update_order_record,
            update_order_record_full,
            update_order_penalty,
            delete_order_record,
            batch_delete_order_records,
            copy_previous_month,
            // 统计汇总
            get_monthly_summary,
            get_monthly_trend,
            get_employee_monthly_compare,
            get_multi_employee_trend,
            get_dashboard_data,
            get_current_year_month,
            // 扣罚单
            get_penalty,
            set_penalty,
            get_summary_with_penalty,
            // 备份恢复
            backup_database,
            restore_database,
            // Excel导出
            export_monthly_detail,
            export_employee_range,
            // 薪资管理
            get_salary_data,
            get_all_rest_days,
            set_rest_days,
            // Excel导出
            export_monthly_detail,
            export_employee_range,
            // 系统配置
            get_config,
            set_config_value,
            // Excel导出
            export_monthly_comparison,
        ])
        .run(tauri::generate_context!())
        .expect("启动应用失败");
}
