using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;
using MovieApp.Data;
using MovieApp.Models;
using MovieApp.DTOs;

namespace MovieApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly MovieDbContext _context;
    private readonly PasswordHasher<User> _passwordHasher = new();
    private readonly IConfiguration _configuration;

    public AuthController(MovieDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("Email and password are required.");
        }

        var email = request.Email.Trim().ToLowerInvariant();

        const string emailPattern =
            @"\A[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+\z";

        if (!Regex.IsMatch(email, emailPattern))
            return BadRequest("Invalid email format.");

        var password = request.Password;

        if (password.Length < 8)
            return BadRequest("Password must be at least 8 characters.");

        if (password.Any(c => c > 127))
            return BadRequest("Password must contain English characters only.");

        if (password.Any(char.IsWhiteSpace))
            return BadRequest("Password cannot contain spaces.");

        if (!Regex.IsMatch(password, @"[A-Z]"))
            return BadRequest("Password must contain at least one uppercase letter.");

        if (!Regex.IsMatch(password, @"[a-z]"))
            return BadRequest("Password must contain at least one lowercase letter.");

        const string specialCharacters = """!@#$%^&*(),.?":{}|<>_-+=~`[]\/;'""";

        if (!password.Any(specialCharacters.Contains))
            return BadRequest("Password must contain at least one special character.");

        var exists = await _context.Users.AnyAsync(u => u.Email == email);

        if (exists)
            return Conflict("Email already exists.");

        var newUser = new User
        {
            Email = email,
            Username = email
        };

        newUser.PasswordHash = _passwordHasher.HashPassword(newUser, password);

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Account registered successfully."
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) &&
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("Email and password are required.");
        }

        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest("Email is required.");

        if (string.IsNullOrWhiteSpace(request.Password))
            return BadRequest("Password is required.");

        var email = request.Email.Trim().ToLowerInvariant();

        const string emailPattern =
            @"\A[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+\z";

        if (!Regex.IsMatch(email, emailPattern))
            return BadRequest("Invalid email format.");

        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email);

        if (existingUser == null)
            return Unauthorized("Incorrect email or password.");

        var result = _passwordHasher.VerifyHashedPassword(
            existingUser,
            existingUser.PasswordHash,
            request.Password
        );

        if (result == PasswordVerificationResult.Failed)
            return Unauthorized("Incorrect email or password.");

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            existingUser.PasswordHash = _passwordHasher.HashPassword(
                existingUser,
                request.Password
            );

            await _context.SaveChangesAsync();
        }

        var jwtKey = _configuration["Jwt:Key"];

        if (string.IsNullOrWhiteSpace(jwtKey) ||
            Encoding.UTF8.GetByteCount(jwtKey) < 32)
        {
            return StatusCode(
                500,
                "JWT key is missing or too short. Configure Jwt:Key."
            );
        }

        var claims = new[]
        {
            new Claim(
                ClaimTypes.NameIdentifier,
                existingUser.Id.ToString()
            ),
            new Claim(
                ClaimTypes.Name,
                existingUser.Email ?? string.Empty
            ),
            new Claim(
                ClaimTypes.Email,
                existingUser.Email ?? string.Empty
            )
        };

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtKey)
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credentials
        );

        var tokenString = new JwtSecurityTokenHandler()
            .WriteToken(token);

        return Ok(new
        {
            message = "Login successful.",
            email = existingUser.Email,
            token = tokenString
        });
    }

    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userId, out var id))
            return Unauthorized("Invalid user.");

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return NotFound("User not found.");

        return Ok(new
        {
            email = user.Email,
            fullName = user.FullName,
            phoneNumber = user.PhoneNumber
        });
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(UpdateProfileRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userId, out var id))
            return Unauthorized("Invalid user.");

        // Full name validation

        if (string.IsNullOrWhiteSpace(request.FullName))
            return BadRequest("Full name is required.");

        var fullName = request.FullName.Trim();

        if (fullName.Length < 2 || fullName.Length > 100)
            return BadRequest("Full name must be between 2 and 100 characters.");

        if (!Regex.IsMatch(fullName, @"\A[A-Za-z ]+\z"))
            return BadRequest("Full name must contain English letters and spaces only.");

        if (fullName.Contains("  "))
            return BadRequest("Full name cannot contain consecutive spaces.");

        // Phone number validation

        if (string.IsNullOrWhiteSpace(request.PhoneNumber))
            return BadRequest("Phone number is required.");

        var phoneNumber = request.PhoneNumber.Trim();

        if (!Regex.IsMatch(phoneNumber, @"\A\+?[0-9]{7,15}\z"))
            return BadRequest("Phone number must contain 7 to 15 digits and may start with +.");

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return NotFound("User not found.");

        user.FullName = fullName;
        user.PhoneNumber = phoneNumber;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Profile updated successfully.",
            fullName = user.FullName,
            phoneNumber = user.PhoneNumber
        });
    }
}
