package za.co.readwritekids.util;

import java.time.Year;

/**
 * Branded HTML shell for every ReadWrite Kids email, modelled on the ServiceMarket EmailTemplate:
 * a coloured header, a white rounded card and a muted footer. Callers build only the inner body
 * with the helpers below.
 *
 * <p>Table-based markup with inline styles, because that is what email clients render reliably.
 * Colours match the web app (tailwind.config.js).
 *
 * <p>Every helper escapes the text it is given. Only {@link #wrap} inserts its argument as is,
 * so build bodies from these helpers and never from raw user input.
 */
public final class EmailTemplate {

    private static final String BLUE = "#1f4fd8";      // primary-600: header, buttons
    private static final String DEEP_BLUE = "#14338f"; // accent-600: headings
    private static final String SUN = "#ffc933";       // sun-400: header accent
    private static final String INK = "#17224d";
    private static final String INK_SOFT = "#4b5784";
    private static final String SKY = "#e6f4ff";       // page background
    private static final String FONT = "Andika,'Trebuchet MS',Arial,sans-serif";

    private EmailTemplate() {}

    /** The full document: header, card holding {@code bodyHtml}, footer. */
    public static String wrap(String bodyHtml) {
        return """
            <!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ReadWrite Kids</title></head>
            <body style="margin:0;padding:0;background-color:%s;font-family:%s;">
              <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background-color:%s;padding:32px 16px;">
                <tr><td align="center">
                  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 0 rgba(20,51,143,0.15);">
                    <tr><td style="background-color:%s;padding:22px 32px;">
                      <span style="font-size:26px;vertical-align:middle;">&#129417;</span>
                      <span style="color:#ffffff;font-size:22px;font-weight:700;vertical-align:middle;">ReadWrite</span><span style="color:%s;font-size:22px;font-weight:700;vertical-align:middle;"> Kids</span>
                    </td></tr>
                    <tr><td style="padding:32px;">
                      %s
                    </td></tr>
                    <tr><td style="padding:20px 32px;background-color:#f7f9ff;border-top:1px solid #dbe6ff;">
                      <p style="margin:0 0 6px;color:%s;font-size:12px;text-align:center;">You are receiving this because this address is used for a ReadWrite Kids grown-up account.</p>
                      <p style="margin:0;color:%s;font-size:12px;text-align:center;">&copy; %d ReadWrite Kids</p>
                    </td></tr>
                  </table>
                </td></tr>
              </table>
            </body></html>
            """.formatted(SKY, FONT, SKY, BLUE, SUN, bodyHtml, INK_SOFT, INK_SOFT, Year.now().getValue());
    }

    /** Large heading at the top of the card. */
    public static String heading(String text) {
        return """
            <p style="margin:0 0 16px;color:%s;font-size:22px;font-weight:700;">%s</p>
            """.formatted(DEEP_BLUE, escape(text));
    }

    /** A body paragraph. */
    public static String paragraph(String text) {
        return """
            <p style="margin:0 0 16px;color:%s;font-size:16px;line-height:1.6;">%s</p>
            """.formatted(INK, escape(text));
    }

    /** Smaller, softer text, for safety notes. */
    public static String note(String text) {
        return """
            <p style="margin:0 0 12px;color:%s;font-size:13px;line-height:1.5;">%s</p>
            """.formatted(INK_SOFT, escape(text));
    }

    /** The main call-to-action button, plus the link written out for clients that block buttons. */
    public static String button(String label, String href) {
        String url = escape(href);
        return """
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td align="center">
              <table role="presentation" cellpadding="0" cellspacing="0" style="border-radius:999px;background-color:%s;">
                <tr><td align="center" style="padding:14px 34px;">
                  <a href="%s" target="_blank" style="color:#ffffff;font-size:17px;font-weight:700;text-decoration:none;display:block;">%s</a>
                </td></tr>
              </table>
            </td></tr></table>
            <p style="margin:0 0 20px;color:%s;font-size:12px;line-height:1.5;word-break:break-all;">If the button does not work, copy this link into your browser:<br><a href="%s" style="color:%s;">%s</a></p>
            """.formatted(BLUE, url, escape(label), INK_SOFT, url, BLUE, url);
    }

    /** Minimal HTML escaping for text placed into markup or attributes. */
    public static String escape(String value) {
        if (value == null) return "";
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
