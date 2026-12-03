using System.Net;
using System.Net.Mail;

namespace API.API.BLL.Services
{
    // Sends emails through Gmail.
    // SMTP_USER = the Gmail address, SMTP_PASSWORD = a Google app password (from .env / Dokploy).
    public class EmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task Send(string to, string subject, string body)
        {
            string user = _config["SMTP_USER"];

            using (SmtpClient client = new SmtpClient("smtp.gmail.com", 587))
            {
                client.EnableSsl = true;
                client.Credentials = new NetworkCredential(user, _config["SMTP_PASSWORD"]);

                MailMessage message = new MailMessage(user, to, subject, body);
                await client.SendMailAsync(message);
            }
        }
    }
}
