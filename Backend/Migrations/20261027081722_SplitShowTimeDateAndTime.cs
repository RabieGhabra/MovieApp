using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MovieApp.Migrations
{
    public partial class SplitShowTimeDateAndTime : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateOnly>(
                name: "Date",
                table: "ShowTimes",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "Time",
                table: "ShowTimes",
                type: "time(0)",
                nullable: true);

            migrationBuilder.Sql(@"
                UPDATE [ShowTimes]
                SET
                    [Date] = CAST([StartTime] AS date),
                    [Time] = CAST([StartTime] AS time(0));
            ");

            migrationBuilder.AlterColumn<DateOnly>(
                name: "Date",
                table: "ShowTimes",
                type: "date",
                nullable: false,
                oldClrType: typeof(DateOnly),
                oldType: "date",
                oldNullable: true);

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "Time",
                table: "ShowTimes",
                type: "time(0)",
                nullable: false,
                oldClrType: typeof(TimeOnly),
                oldType: "time(0)",
                oldNullable: true);

            migrationBuilder.DropColumn(
                name: "StartTime",
                table: "ShowTimes");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "StartTime",
                table: "ShowTimes",
                type: "datetime2",
                nullable: true);

            migrationBuilder.Sql(@"
                UPDATE [ShowTimes]
                SET [StartTime] =
                    CAST(
                        CAST([Date] AS datetime2) +
                        CAST([Time] AS datetime2)
                    AS datetime2);
            ");

            migrationBuilder.AlterColumn<DateTime>(
                name: "StartTime",
                table: "ShowTimes",
                type: "datetime2",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: true);

            migrationBuilder.DropColumn(
                name: "Date",
                table: "ShowTimes");

            migrationBuilder.DropColumn(
                name: "Time",
                table: "ShowTimes");
        }
    }
}
