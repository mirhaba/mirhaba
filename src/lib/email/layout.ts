// The look of emails the app sends itself. Same design as Supabase's sign-up and sign-in emails:
// when supabase/templates/magic-link.html changes, change this too.
// Pure functions, no imports: tested in tests/email.test.ts.

export type EmailContent = {
  lang: "tr" | "sq";
  /** Site origin, for the header picture and the link at the bottom. */
  siteUrl: string;
  /** The line inboxes show next to the subject. */
  preview: string;
  title: string;
  paragraphs: string[];
  button: { label: string; href: string };
  /** Small line under the button. */
  note: string;
  /** Below the card: why this person got the email. */
  footer: string;
};

const CONTACT = "hello@mirhaba.app";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Texts are escaped: they can be edited in Admin → UI text. */
export function emailHtml({ lang, siteUrl, preview, title, paragraphs, button, note, footer }: EmailContent): string {
  const site = escapeHtml(siteUrl);
  const body = paragraphs
    .map(
      (p, i) =>
        `<p class="body" style="margin:0 0 ${i === paragraphs.length - 1 ? 28 : 16}px;color:#4A4550;font-size:17px;line-height:26px">${escapeHtml(p)}</p>`,
    )
    .join("\n                ");
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="supported-color-schemes" content="light dark" />
    <title>Mirhaba</title>
    <style>
      :root { color-scheme: light dark; supported-color-schemes: light dark; }
      @media (max-width: 480px) {
        .pad { padding-left: 24px !important; padding-right: 24px !important; }
      }
      @media (prefers-color-scheme: dark) {
        .page { background-color: #1E1A22 !important; }
        .card { background-color: #29242E !important; }
        .text { color: #FBF9F8 !important; }
        .body { color: #D9D3DC !important; }
        .muted { color: #B5AEBB !important; }
      }
    </style>
  </head>
  <body class="page" style="margin:0;padding:0;background-color:#F2EEEE;-webkit-text-size-adjust:100%">
    <div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:#F2EEEE">${escapeHtml(preview)}</div>
    <table class="page" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F2EEEE;font-family:'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
      <tr>
        <td align="center" style="padding:24px 12px 32px">
          <table class="card" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#FFFFFF;border-radius:24px;overflow:hidden">
            <tr>
              <td bgcolor="#1E1A22" style="background-color:#1E1A22;border-radius:24px 24px 0 0;color:#FBF9F8;font-size:24px;line-height:32px;font-weight:700;text-align:center">
                <img src="${site}/brand/email-header.png" width="560" alt="Mirhaba" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:24px 24px 0 0" />
              </td>
            </tr>
            <tr>
              <td class="pad" style="padding:36px 40px 32px">
                <h1 class="text" style="margin:0 0 12px;color:#1E1A22;font-size:32px;line-height:38px;font-weight:700;letter-spacing:-0.02em">${escapeHtml(title)}</h1>
                ${body}
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" bgcolor="#C1272D" style="background-color:#C1272D;border-radius:999px">
                      <a href="${escapeHtml(button.href)}" style="display:block;padding:17px 24px;color:#FFFFFF;font-size:18px;line-height:22px;font-weight:700;text-decoration:none;border-radius:999px">${escapeHtml(button.label)}</a>
                    </td>
                  </tr>
                </table>
                <p class="muted" style="margin:16px 0 0;color:#6B6572;font-size:14px;line-height:21px;text-align:center">${escapeHtml(note)}</p>
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
            <tr>
              <td class="muted pad" align="center" style="padding:24px 40px 0;color:#6B6572;font-size:13px;line-height:20px">
                <p style="margin:0 0 10px">${escapeHtml(footer)}</p>
                <p style="margin:0"><a class="text" href="${site}" style="color:#1E1A22;font-weight:700;text-decoration:none">mirhaba.app</a> &nbsp;·&nbsp; <a class="text" href="mailto:${CONTACT}" style="color:#1E1A22;font-weight:700;text-decoration:none">${CONTACT}</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
}

/** Plain-text version, for mail apps that don't show HTML (and for spam filters). */
export function emailText({ title, paragraphs, button, note, footer }: EmailContent): string {
  return [title, ...paragraphs, `${button.label}: ${button.href}`, note, footer, CONTACT].join("\n\n") + "\n";
}
