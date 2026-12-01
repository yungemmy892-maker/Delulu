export type LegalDoc = { title: string; updated: string; intro: string; short: string[]; sections: [string, string][] };
const updated = "1 December 2026";
export const LEGAL: Record<"terms" | "privacy" | "cookies", LegalDoc> = {
  terms: { title: "Terms & Conditions", updated, intro: "These terms apply when you use the DELU website and apply to the DELU internship programme. Please read them before you apply.", short: ["You must be 18+ (or have a parent's permission) and give us accurate information.", "Applying doesn't guarantee a place — we may accept or decline at our discretion.", "Don't misuse the site. We only use what you send us to assess your application."], sections: [
    ["1. Accepting these terms", "By using this website or submitting an application, you agree to these terms and to our Privacy Policy. If you do not agree, please do not apply."],
    ["2. Who can apply", "You must be 18 or older, or have the permission of a parent or guardian. You must be legally allowed to take part in the programme where you live."],
    ["3. Your application", "Information you give us must be accurate and your own. Submitting an application does not guarantee a place. We may accept, decline or close applications at our discretion and are not obliged to explain individual decisions."],
    ["4. The programme", "Programme dates, location, structure and any stipend may change. Details are confirmed in writing to successful applicants before they start."],
    ["5. Fees and payments", "Any registration fee is shown at checkout before you pay. Payments are processed by our payment provider. Refund requests are considered case by case — contact us and we will help."],
    ["6. Your content", "Links, portfolios and written answers you send remain yours. You allow us to use them only to assess your application and contact you about it."],
    ["6. Acceptable use", "Do not misuse the website: no attempts to break, overload or gain unauthorised access to it, no automated bulk submissions, and no false or misleading applications."],
    ["7. Our content", "The DELU name, design and website content belong to DELU or its licensors. You may not copy or reuse them without permission."],
    ["8. Liability", "The website is provided as is. To the fullest extent the law allows, DELU is not liable for losses arising from your use of the website or from decisions about applications. Nothing here limits rights you have under law that cannot be excluded."],
    ["9. Changes", "We may update these terms. The date at the top shows when they last changed. Continued use means you accept the updated terms."],
    ["10. Contact", "Questions about these terms? Reply to any email we send you, and we will get back to you."],
  ]},
  privacy: { title: "Privacy Policy", updated, intro: "We respect your privacy. This policy explains what personal information DELU collects, why, and the choices you have.", short: ["We collect only what we need to review your registration and run the programme.", "We never sell your personal information — only our team and trusted providers see it.", "You can ask to see, correct or delete your data at any time."], sections: [
    ["1. What we collect", "When you apply: your first and last name, email, country, city, how you heard about the internship, your motivation, an optional portfolio link, and the time you accepted our terms. When you read the site we count anonymous visitors using a random ID that is not linked to you. If you pay, our payment provider handles your card or bank details — we only receive a confirmation and a reference, never your card number."],
    ["2. Why we collect it", "To review your application, contact you about it, run the programme, and improve how we recruit. We process your information because you ask us to (consent and steps taken at your request)."],
    ["3. Who sees it", "Only DELU administrators. We use trusted providers to run the service, such as hosting and email delivery. They may process your data only on our instructions. We do not sell your personal information."],
    ["4. Admin security records", "For the security of our admin area, we record the browser, device type and approximate location of administrator sign-ins."],
    ["5. How long we keep it", "We keep applications for as long as needed to run the current programme cycle and up to 12 months afterwards, unless you ask us to delete them sooner."],
    ["6. Your rights", "You can ask to see, correct or delete the information we hold about you, or withdraw your application at any time. Contact us by replying to any email from us."],
    ["7. Security", "We use access controls, hashed passwords and rate limiting to protect data. No system is perfectly secure, but we work to protect yours."],
    ["8. Children", "The programme is not intended for anyone under 18 without a parent or guardian's permission. We do not knowingly collect information from children."],
    ["9. Changes", "We may update this policy and will change the date above when we do."],
  ]},
  cookies: { title: "Cookie Policy", updated, intro: "This website uses very little tracking. Here is exactly what is stored in your browser.", short: ["No advertising and no third-party tracking.", "Visitors get no cookies — just an anonymous ID that disappears when you close the tab.", "Team members get one secure sign-in cookie."], sections: [
    ["1. Essential cookie (admins only)", "When a DELU administrator signs in we set one secure, HTTP-only cookie to keep them signed in. Visitors and applicants do not receive it."],
    ["2. Visitor count", "To show our team how many people are on the site right now, your browser keeps a random, anonymous ID in session storage. It is not a cookie, is not linked to you, and disappears when you close the tab."],
    ["3. Convenience storage", "The admin sign-in page may remember the last email used, in local storage on the administrator's own device."],
    ["4. What we do not use", "No advertising cookies, no cross-site tracking and no third-party analytics."],
    ["5. Your choices", "You can clear storage or block cookies in your browser settings at any time. The public site will keep working."],
  ]},
};
