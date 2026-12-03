
using API.API.BLL;
using API.API.BLL.Services;
using API.API.DAL.Repositories;
using API.Repository;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.JSInterop.Infrastructure;
using Microsoft.OpenApi;
using Microsoft.OpenApi.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            DotNetEnv.Env.Load();
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.

            builder.Services.AddControllers();
            builder.Services.AddScoped<AssignmentService>();
            builder.Services.AddScoped<AssignmentRepository>();
            builder.Services.AddScoped<ChoreService>();
            builder.Services.AddScoped<ChoreRepository>();

            builder.Services.AddScoped<HouseService>();
            builder.Services.AddScoped<HouseRepository>();
            builder.Services.AddScoped<LocationService>();
            builder.Services.AddScoped<LocationRepository>();
            builder.Services.AddScoped<RoomService>();
            builder.Services.AddScoped<RoomRepository>();
            builder.Services.AddScoped<ScoreService>();
            builder.Services.AddScoped<ScoreRepository>();
            builder.Services.AddScoped<StudentService>();
            builder.Services.AddScoped<StudentRepository>();
            builder.Services.AddScoped<AuthenticationService>();
            builder.Services.AddScoped<EmailService>();
            builder.Services.AddScoped<EmployeeRepository>();
            builder.Services.AddScoped<EmployeeService>();
            builder.Services.AddScoped<AddEmployeesFromCsv>();
            builder.Services.AddScoped<AddPropertysFromCsv>();
            builder.Services.AddScoped<AddBillsFromCsv>();
            builder.Services.AddScoped<BillRepository>();
            builder.Services.AddScoped<BillService>();
            builder.Services.AddScoped<OwnerRepository>();
            builder.Services.AddScoped<OwnerService>();
            builder.Services.AddScoped<AddRoomsAndStudentsFromCsv>();
            builder.Services.AddHttpClient<HueAuthClient>();
            builder.Services.AddScoped<HueConnectionRepository>();

            builder.Services.AddScoped<TemperatureService>();

            builder.Services.AddHttpClient<Client>()
            // The Hue bridge uses a self-signed certificate issued to its id, not to its IP address,
            // so .NET refuses it (RemoteCertificateNameMismatch, RemoteCertificateChainErrors).
            // This client only talks to the bridge on the local network, so we accept its certificate.
            // Only for this client: every other HttpClient keeps the normal checks.
            // Not needed with the Hue Cloud API, which uses normal trusted certificates.
            .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler
            {
                ServerCertificateCustomValidationCallback = (request, certificate, chain, errors) => true
            });

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("Frontend", policy =>
                {
                    policy.WithOrigins(
                        "http://localhost:5173",
                        "http://frontend.satoriservices.nl"
                    )
                    .AllowAnyHeader()
                    .AllowAnyMethod();
                });
            });
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi

            var baseUrl = Environment.GetEnvironmentVariable("API_BASE_URL");
            builder.Services.AddOpenApi(options =>
            {
                // Swagger sends its requests to API_BASE_URL (from .env)
                options.AddDocumentTransformer((document, context, cancellationToken) =>
                {
                    document.Servers = new List<OpenApiServer> { new OpenApiServer { Url = baseUrl } };
                    return Task.CompletedTask;
                });
            });
            var ConnectionString = Environment.GetEnvironmentVariable("DB_CONNECTION");
            var jwtkey = Environment.GetEnvironmentVariable("JWT_KEY");
            builder.Services.AddAutoMapper(cfg => { }, typeof(Mappings));
            builder.Services.AddAuthorization();
            builder.Services.AddDbContext<HousingDbContext>(options =>
            options.UseMySql(
                ConnectionString, ServerVersion.AutoDetect(ConnectionString))
            );

            builder.Services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,

                        ValidIssuer = "StudentHousingAPI",
                        ValidAudience = "StudentHousingFrontend",

                        IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(jwtkey))
                    };
                });

            builder.Services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders =
                    ForwardedHeaders.XForwardedFor |
                    ForwardedHeaders.XForwardedProto;

            });
            var app = builder.Build();
            app.UseForwardedHeaders();
            app.UseDefaultFiles();
            // no-cache: Cloudflare and browsers must check for a newer version of the
            // html/js/css on every load, so a deploy shows up right away
            app.UseStaticFiles(new StaticFileOptions
            {
                OnPrepareResponse = context =>
                {
                    context.Context.Response.Headers.CacheControl = "no-cache";
                }
            });

            // `dotnet API.dll --migrate` applies pending EF Core migrations and exits
            // (the Dockerfile runs this before starting the API).
            if (args.Contains("--migrate"))
            {
                using var scope = app.Services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<HousingDbContext>();
                db.Database.Migrate();
                Console.WriteLine("Database migrations applied.");
                return;
            }

            // Configure the HTTP request pipeline.
            
                app.MapOpenApi();
                app.UseSwaggerUI(options =>
                {
                    options.SwaggerEndpoint("/openapi/v1.json", "API v1");
                });


            app.UseAuthentication();
            app.UseAuthorization();


            app.MapControllers().RequireAuthorization();

            app.Run();
        }
    }
}
