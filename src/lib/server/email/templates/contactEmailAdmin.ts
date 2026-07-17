// Admin email template - sent to admin when contact form is submitted
// No file system access needed - template is embedded directly in the JavaScript bundle

export const contactEmailAdmin = `<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Contact Form Submission - {{siteName}}</title>
    <style>
      html {
        background-color: #000000 !important;
      }
      body {
        margin: 0;
        padding: 0;
        background-color: #000000 !important;
        color: #ededed;
        line-height: 1.6;
        overflow-x: hidden;
      }
      .container {
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        background-color: #000000;
        overflow: hidden;
      }
      .header {
        background: #000000;
        color: #ededed;
        padding: 30px;
        text-align: center;
        position: relative;
        overflow: hidden;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      }
      .logo-container {
        margin-bottom: 20px;
        text-align: center;
      }
      .logo-img {
        height: 40px;
        width: auto;
        margin-bottom: 10px;
      }
      .logo-text {
        font-size: 24px;
        font-weight: 600;
        letter-spacing: -0.02em;
        color: #ffffff;
      }
      .content {
        max-width: 600px;
        margin: auto;
        padding: 40px 30px;
        position: relative;
        color: #ededed;
      }
      .greeting {
        font-size: 20px;
        margin-bottom: 25px;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: #ffffff;
      }
      .form-data {
        background-color: #0a0a0a;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 10px;
        padding: 25px;
        margin: 25px 0;
      }
      .form-field {
        margin-bottom: 20px;
      }
      .form-field:last-child {
        margin-bottom: 0;
      }
      .field-label {
        font-weight: 600;
        color: #a1a1a1;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 8px;
        display: block;
      }
      .field-value {
        color: #ededed;
        font-size: 16px;
        line-height: 1.5;
        background-color: rgba(255, 255, 255, 0.06);
        padding: 12px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 6px;
      }
      .message-field {
        white-space: pre-wrap;
        word-wrap: break-word;
      }
      .footer {
        background-color: #000000;
        color: #a1a1a1;
        padding: 25px 30px;
        text-align: center;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
      }
      .footer-text {
        margin: 0;
        font-size: 14px;
      }
      .timestamp {
        margin-top: 15px;
        font-size: 12px;
        color: #a1a1a1;
      }
      .website-link {
        color: #ffffff;
        text-decoration: underline;
        text-underline-offset: 0.2em;
        font-weight: 500;
      }
      .website-link:hover {
        color: #0070f3;
      }
      .muted {
        color: #a1a1a1;
        font-size: 14px;
        margin-top: 25px;
      }
      @media (max-width: 600px) {
        .container {
          margin: 10px;
        }
        .content {
          padding: 25px 20px;
        }
        .header {
          padding: 25px 20px;
        }
        .footer {
          padding: 20px;
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <div class="logo-container">
          <a
            href="{{appUrl}}"
            target="_blank"
            rel="noopener noreferrer"
            style="text-decoration: none;"
          >
            <img src="cid:logo" alt="{{siteName}} Logo" class="logo-img" />
          </a>
        </div>
        <div class="logo-text">New Contact Form Submission</div>
      </div>

      <div class="content">
        <div class="greeting">
          Hello Admin,
        </div>
        <p>You have received a new message through the {{siteName}} contact form.
          Here are the details:</p>

        <div class="form-data">
          <div class="form-field">
            <span class="field-label">Name</span>
            <div class="field-value">{{name}}</div>
          </div>

          <div class="form-field">
            <span class="field-label">Email</span>
            <div class="field-value">{{email}}</div>
          </div>

          <div class="form-field">
            <span class="field-label">Subject</span>
            <div class="field-value">{{subject}}</div>
          </div>

          <div class="form-field">
            <span class="field-label">Message</span>
            <div class="field-value message-field">{{message}}</div>
          </div>
        </div>

        <p class="muted">
          Please respond to this inquiry at your earliest convenience. You can
          reply directly to the sender's email address mentioned above.
        </p>

        <p class="muted" style="margin-top: 15px;">
          Visit our website:
          <a
            href="{{appUrl}}"
            class="website-link"
            target="_blank"
            rel="noopener noreferrer"
          >{{appUrl}}</a>
        </p>
      </div>

      <div class="footer">
        <p class="footer-text">© {{year}} {{siteName}}</p>
        <p class="timestamp">Submitted on: {{submittedAt}}</p>
      </div>
    </div>
  </body>
</html>`;
