using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MovieApp.Migrations
{
    /// <inheritdoc />
    public partial class PreventDuplicateShowTimes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ShowTimes_MovieId",
                table: "ShowTimes");

            migrationBuilder.CreateIndex(
                name: "IX_ShowTimes_MovieId_Date_Time",
                table: "ShowTimes",
                columns: new[] { "MovieId", "Date", "Time" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ShowTimes_MovieId_Date_Time",
                table: "ShowTimes");

            migrationBuilder.CreateIndex(
                name: "IX_ShowTimes_MovieId",
                table: "ShowTimes",
                column: "MovieId");
        }
    }
}
