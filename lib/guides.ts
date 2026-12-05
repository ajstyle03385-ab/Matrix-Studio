import { archetypes, baseMatrix } from './matrix';

export type Guide = { slug:string; short:string; title:string; metaTitle:string; eyebrow:string; description:string; content:string };

// Worked example used across guides; values are computed by the live calculator engine so they never drift.
const EXAMPLE_DATE = '1992-06-15';
const EXAMPLE_LABEL = '15 June 1992';
const ex = baseMatrix(EXAMPLE_DATE);
const t = (n:number) => `${n} · ${archetypes[n].title}`;
const arcanaRows = Object.entries(archetypes).map(([n,a]) => `| ${n} | ${a.title} | ${a.quality} | ${a.question} |`).join('\n');

const disclaimer = 'Destiny Matrix readings are a symbolic tool for self-reflection. They are not medical, financial, legal or relationship advice, and they do not predict events.';

export const guides: Guide[] = [
{
 slug:'destiny-matrix-chart',
 short:'Destiny Matrix chart',
 title:'Destiny Matrix Chart: The Positions Explained',
 metaTitle:'Destiny Matrix Chart Explained: All 17 Positions | Your Matrix Destiny',
 eyebrow:'CHART GUIDE',
 description:'What each position on a Destiny Matrix chart represents, how the numbers are calculated from your birth date, and a fully worked example.',
 content:`## What is a Destiny Matrix chart?

A Destiny Matrix chart is a diagram that arranges numbers from 1 to 22 around two overlapping squares. Every number comes from your date of birth. Because the arithmetic is fixed, the same date always produces the same chart, which makes it easy to check and compare.

The chart on Your Matrix Destiny has **17 positions**: eight on the outer ring, one in the centre and eight on the inner ring. Each number links to one of 22 archetypes, which you can browse in the [22 Arcana guide](/guides/destiny-matrix-22-arcana).

## The four anchor points

Four numbers come straight from the birth date. The others are built from them.

| Position | How it is calculated | What it highlights in our readings |
| --- | --- | --- |
| Day point | Day of birth, reduced to 1–22 | How you express yourself and relate to others |
| Month point | Month of birth | Talents and natural ways of working |
| Year point | Sum of the digits of the year, reduced to 1–22 | The wider background you grew up in |
| Bottom point | Day + month + year points, reduced | Direction and practical next steps |

**Reducing to 22:** whenever a total is above 22, its digits are added together until the result is 22 or lower. For example, 39 becomes 3 + 9 = 12.

## The between-points, centre and inner ring

Between each pair of anchor points sits a point that adds the two neighbours together. That gives four more outer positions.

The **centre** adds all four anchor points. It is the most important number in the chart, and our calculator uses it for the main "Personal qualities" section.

Each **inner-ring** position adds an outer number to the centre. These points are used in the energy table at the bottom of every reading.

## Worked example: ${EXAMPLE_LABEL}

- Day point: 15 → **${ex.outer[0]}**
- Month point: 6 → **${ex.outer[2]}**
- Year point: 1 + 9 + 9 + 2 = 21 → **${ex.outer[4]}**
- Bottom point: ${ex.outer[0]} + ${ex.outer[2]} + ${ex.outer[4]} = 42 → 4 + 2 = **${ex.outer[6]}**
- Centre: ${ex.outer[0]} + ${ex.outer[2]} + ${ex.outer[4]} + ${ex.outer[6]} = 48 → 4 + 8 = **${ex.center}**

So this chart's core theme is **${t(ex.center)}**. Its talents and expression point is ${t(ex.outer[2])}, and its direction point is ${t(ex.outer[6])}.

## Different schools, different charts

Several Destiny Matrix schools exist. Some place extra lines, ages or "programs" on the chart, and some use slightly different rules. Your Matrix Destiny publishes its own method in full, so you can follow every step. Results may not match another calculator, and that is expected.

## Next steps

Enter your own date in the [free Destiny Matrix calculator](/#calculator), then follow [How to Read a Destiny Matrix](/guides/how-to-read-destiny-matrix) to work through your chart one question at a time.

${disclaimer}`,
},
{
 slug:'destiny-matrix-22-arcana',
 short:'22 Arcana',
 title:'Destiny Matrix 22 Arcana: Meaning of Every Number',
 metaTitle:'Destiny Matrix 22 Arcana Meanings (1–22) | Your Matrix Destiny',
 eyebrow:'ARCANA GUIDE',
 description:'All 22 Destiny Matrix numbers in one place: each archetype, its core qualities and a reflection question you can use with your own chart.',
 content:`## Why there are 22 numbers

Every position on a Destiny Matrix chart holds a number from 1 to 22. The system borrows this range from the 22 Major Arcana of the tarot, which is why the numbers are often called "arcana" or "energies".

Your Matrix Destiny gives each number an **original archetype name**, such as The Initiator or The Free Spirit, rather than reusing tarot card names. Each archetype has a quality to notice, a practice to try and a question to ask yourself. These are the same texts you see in your reading.

## The 22 archetypes at a glance

| # | Archetype | Core qualities | Reflection question |
| --- | --- | --- | --- |
${arcanaRows}

## How to use this table with your chart

1. Find your **centre number**. It shows the theme that runs through the whole reading.
2. Look at the **month point** for talents and the **day point** for how you relate to people.
3. Read each archetype's question and write down one real example from your life that fits it, and one that does not.

A number is not a label. Two people with the same centre number can live that theme in completely different ways. The question is more useful than the title.

## Repeated numbers

If the same number appears in several positions, your report points it out: each topic notes when its number **also appears** in another topic. A repeat is not good or bad. It shows a theme that comes up in several areas, which can make it a good place to start.

In the worked example for ${EXAMPLE_LABEL} ([see the chart guide](/guides/destiny-matrix-chart)), ${ex.outer[4]} appears three times on the outer ring, so ${archetypes[ex.outer[4]].title} is a theme worth exploring first.

## Find your numbers

[Calculate your Destiny Matrix](/#calculator) to see which of the 22 archetypes sit in each position of your chart.

${disclaimer}`,
},
{
 slug:'destiny-matrix-karmic-tail',
 short:'Karmic tail',
 title:'Destiny Matrix Karmic Tail: What It Means and How to Reflect on It',
 metaTitle:'Destiny Matrix Karmic Tail Meaning | Your Matrix Destiny',
 eyebrow:'KARMIC TAIL GUIDE',
 description:'What the "karmic tail" means in the Destiny Matrix, where it sits on the chart, and practical ways to reflect on old patterns without fear.',
 content:`## What people mean by "karmic tail"

In popular versions of the Destiny Matrix, the **karmic tail** is a short sequence of numbers at the bottom of the chart. It is usually read as a story about habits and lessons a person carries in from the past. Some practitioners describe it in spiritual terms, while others treat it as a set of family or childhood patterns.

The term is widely searched, and it is often presented in a dramatic way. This guide takes a calmer view. Whatever you believe about karma, it is useful to ask which old patterns still shape your choices.

## Does the Your Matrix Destiny calculator show a karmic tail?

**Not as a separate line yet.** Our calculator currently shows 17 positions and does not calculate a dedicated three-number karmic tail sequence. We would rather say that clearly than show numbers from a formula we have not verified.

The nearest position in our chart is the **bottom point**, the sum of your day, month and year numbers. Several of our reading topics, including **Family stories**, **Patterns & habits** and **What you pass on**, already use the lower half of the chart to explore similar questions.

For ${EXAMPLE_LABEL}, the bottom point is **${t(ex.outer[6])}**.

## Reflection questions for "old patterns"

You can use these with any chart, or with none:

- Which reaction do you repeat even though it no longer helps you?
- Which family rule did you learn early, and would you keep, revise or release it?
- When a familiar problem returns, what usually happens just before it?
- What would a small, safe experiment to break the pattern look like?

## A healthier way to read "karma" themes

- **Avoid fear.** A number cannot sentence you to repeat the past.
- **Look for evidence.** Match a theme to a real situation before you accept it.
- **Choose one action.** Reflection only becomes useful when it changes one small decision.
- **Get proper support** for serious or painful patterns. A chart is not a substitute for a counsellor or therapist.

## Related guides

Learn how the bottom point is calculated in the [Destiny Matrix chart guide](/guides/destiny-matrix-chart), or read [How to Read a Destiny Matrix](/guides/how-to-read-destiny-matrix). You can also [calculate your own chart](/#calculator).

${disclaimer}`,
},
{
 slug:'destiny-matrix-love-line',
 short:'Love line',
 title:'Destiny Matrix Love Line: Reading Relationships in Your Chart',
 metaTitle:'Destiny Matrix Love Line Meaning | Your Matrix Destiny',
 eyebrow:'LOVE LINE GUIDE',
 description:'What the Destiny Matrix "love line" refers to, how our calculator covers relationships today, and questions that make relationship readings genuinely useful.',
 content:`## What is the love line?

Many Destiny Matrix schools draw a diagonal **love line** (sometimes called the relationship line) across the lower right part of the chart. Practitioners read it for patterns in partnership, attraction and how a person gives and receives care.

Different schools use different positions and names for this line, so two calculators can show different "love line" numbers for the same date.

## How our calculator covers relationships

Your Matrix Destiny does **not** yet show a separate love line. We are honest about this because we have not validated a love-line formula. Your reading already includes relationship topics drawn from the 17 chart positions:

- **Relationships**, from your day point, about how you express yourself with others
- **Trust & closeness**, from the point between your day and month numbers
- **Repair after conflict**, about finding a way back to understanding
- **Speaking honestly**, about turning assumptions into clear requests

For ${EXAMPLE_LABEL}, the relationships section uses **${t(ex.outer[0])}**, and Trust & closeness uses **${t(ex.outer[1])}**.

## Compatibility readings for two people

To look at a relationship rather than one person, choose **Compatibility** in the [calculator](/#calculator). It combines both birth dates into a shared chart, with topics such as Affection & connection, Home & daily life and Conflict & repair.

A compatibility chart is a conversation starter. It cannot tell you whether a relationship will last, and it should never replace honest discussion, consent or shared expectations.

## Questions that make a love reading useful

- What makes each of you feel appreciated, in specific everyday actions?
- Which expectation have you never said aloud?
- How does each of you calm down after a disagreement?
- What does a fair share of home responsibilities look like to each of you?

Answer them separately, then compare. The differences matter more than the numbers.

## Related guides

Explore the meaning of each number in the [22 Arcana guide](/guides/destiny-matrix-22-arcana), or read the [money line guide](/guides/destiny-matrix-money-line).

${disclaimer}`,
},
{
 slug:'destiny-matrix-money-line',
 short:'Money line',
 title:'Destiny Matrix Money Line: Money Habits and Your Chart',
 metaTitle:'Destiny Matrix Money Line Meaning | Your Matrix Destiny',
 eyebrow:'MONEY LINE GUIDE',
 description:'What the Destiny Matrix "money line" refers to, which money and work topics our calculator covers, and how to reflect on money habits responsibly.',
 content:`## What is the money line?

In many Destiny Matrix schools, a **money line** (also called the finance or material line) runs across the chart opposite the love line. It is read for themes around work, earning, spending and a sense of having enough.

As with the love line, schools disagree about the exact positions, so different sites show different results.

## Does our calculator show a money line?

**Not as a separate line.** Your Matrix Destiny does not calculate a dedicated money line, and **it never gives financial advice or forecasts**. Instead, your reading includes money and work themes that you can reflect on:

- **Money habits**, from the point between your year and bottom numbers, about habits around resources and what "enough" means to you
- **Work & contribution**, about the settings in which you enjoy contributing
- **Values in action** and **Choosing priorities**, about aligning everyday choices with what matters
- **Shared resources**, in compatibility readings, about comparing attitudes to money as a couple

For ${EXAMPLE_LABEL}, the Money habits topic uses **${t(ex.outer[5])}**, and Work & contribution uses **${t(ex.outer[4])}**.

## Reflecting on money without predictions

A birth date cannot tell you whether you will be wealthy, when to invest or which job to take. What a reading can do is prompt honest questions:

- Which regular expense reflects your values, and which is just habit?
- What did you learn about money growing up, and do you still agree with it?
- Which tasks leave you satisfied even without praise or payment?
- What does "enough" look like for you this year?

For decisions about debt, investing or income, speak to a qualified financial professional.

## Related guides

Read the [love line guide](/guides/destiny-matrix-love-line), see how every position is built in the [chart guide](/guides/destiny-matrix-chart), or [calculate your matrix](/#calculator).

${disclaimer}`,
},
{
 slug:'how-to-read-destiny-matrix',
 short:'How to read a Destiny Matrix',
 title:'How to Read a Destiny Matrix: A Step-by-Step Guide',
 metaTitle:'How to Read a Destiny Matrix Step by Step | Your Matrix Destiny',
 eyebrow:'EDUCATIONAL GUIDE',
 description:'A beginner-friendly, seven-step method for reading your Destiny Matrix chart, from the centre number to a practical one-week experiment.',
 content:`## Before you start

You need your date of birth and about twenty minutes. Open the [free Destiny Matrix calculator](/#calculator), choose **Personal**, enter your first name and birth date, and select **Calculate my matrix**. Keep a notebook nearby, because writing things down is what turns a reading into something useful.

## Step 1: Check the arithmetic

Open **See where your numbers come from** in your report. Confirm the day, month and year points match your date. If something looks wrong, check the date you entered first.

## Step 2: Start with the centre

The centre number is the main theme of the chart. Read its archetype and question in the **Personal qualities** section. Write down one recent situation where that quality showed up, and one where it did not.

## Step 3: Read the three supporting points

- **Talents & expression**: your month point
- **Relationships**: your day point
- **Direction & practice**: your bottom point

Do not try to remember everything. Mark the one sentence in each section that feels most accurate, and the one that feels least accurate.

## Step 4: Look for repeated numbers

Your report notes when a topic's number also appears in another topic. A repeat shows a theme that runs through several areas, which makes it a good focus. In the example chart for ${EXAMPLE_LABEL}, ${ex.outer[4]} (${archetypes[ex.outer[4]].title}) appears three times.

## Step 5: Choose one topic

Your report has more than twenty topics, including Work & contribution, Money habits, Trust & closeness and Rest & rhythm. Choose **one** that relates to something happening in your life right now, and read only that one today.

## Step 6: Use the energy table carefully

The table at the end of your reading maps chart numbers onto seven energy centres. These associations are symbolic and provisional. Use them as prompts about stress and rest, never as health information.

## Step 7: Turn it into a one-week experiment

Pick a single practice from your reading, such as "Protect a short break in tomorrow's schedule". Try it for seven days, then write down what actually changed. Keep what helped and drop what did not. This step matters more than any number.

## Common mistakes

- Treating the chart as a prediction or a verdict on your personality
- Reading every section at once and remembering none of it
- Comparing results from different calculators that use different methods
- Using a child's chart to label their abilities

## Keep learning

- [Destiny Matrix chart: the positions explained](/guides/destiny-matrix-chart)
- [The 22 Arcana](/guides/destiny-matrix-22-arcana)
- [Karmic tail](/guides/destiny-matrix-karmic-tail)
- [Love line](/guides/destiny-matrix-love-line) and [money line](/guides/destiny-matrix-money-line)

${disclaimer}`,
},
];

export function findGuide(slug:string){return guides.find(g=>g.slug===slug);}
