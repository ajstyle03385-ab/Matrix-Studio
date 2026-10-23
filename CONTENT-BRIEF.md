# Density Matrix homepage content brief

Scope: homepage only. Do not automatically apply these requirements to blog articles or other pages.

Write for the existing Density Matrix homepage. Its niche is symbolic birth-date numerology, destiny matrix charts, personal reflection, compatibility conversations, and caregiver prompts. Do not introduce film or television content.

## Homepage requirements

- Aim for 1,500 words; never publish a main guide under 1,000 words merely to meet a deadline.
- Use simple English, active voice, original wording, and a conversational editorial tone. Do not invent firsthand use, credentials, user reviews, or personal experiences.
- Choose one focus keyword. Include it naturally in the title, introduction, relevant subheadings, and conclusion.
- Mention Density Matrix six or seven times across the article, including the introduction and conclusion. The brand is Density Matrix; the subject keyword is destiny matrix.
- Include at least two useful tables, such as calculation steps, reading modes, example results, or feature comparisons.
- Include at least eight relevant FAQs. Only call them Google People Also Ask questions when their exact queries, country, and observation date have been checked. Otherwise label them FAQs.
- Explain actual strengths and limitations. Distinguish verifiable product behavior, editorial suggestions, and symbolic beliefs.
- Link external factual claims directly to checked sources. For this calculator's behavior, verify against its implementation and tests; do not cite another calculator as proof of our formula.
- End with a clear action linking to the calculator or an appropriate published guide.
- Use keyword-rich headings and natural questions. Do not claim they are exact Google queries without verification. Do not insert horizontal rules between sections.

## Metadata and audience

- Keep the complete rendered meta title under 60 characters, including any brand suffix.
- Start the meta description with "Watch" when it accurately describes following a demonstration or worked example. Keep it under 155 characters. Never imply a video exists when it does not.
- Preserve the homepage URL and the reserved `homepage-calculator-guide` CMS identifier. Do not rename published URLs merely to add a year.
- Write for a global English-speaking audience. Add country-specific details only when they change access, payment, language, or another useful part of the experience.
- Verify trends with a named country and date before calling keywords trending. Do not promise coverage of every country's trends or fill articles with country names.

## Adapt entertainment-only requirements

- Replace "where to watch" with "how to use the calculator" and relevant access information.
- Replace cast, episodes, and release timelines with calculation details, mode comparisons, and worked examples.
- Do not invent critic ratings for a numerology tool. Explain supported capabilities and limitations instead.
- Do not describe symbolic number meanings as established facts about personality, relationships, health, or future events.
- Preserve the draft-method disclosure and the site's current access restrictions.

## Current homepage

The built-in guide lives in `lib/home-guide.ts`. The owner can override it with a published homepage guide in `/admin/blog`. Existing published CMS content takes precedence and must not be silently overwritten by a code update.

The rich-text renderer supports pipe-delimited tables with a header separator row. Keep every row's cell count consistent. Preview wide tables on small screens.

Before publication, check word count, brand mentions, metadata lengths, FAQ count, links, worked calculations, and rendered tables. Check deployment separately from local file changes.
