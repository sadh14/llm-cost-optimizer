# Metrics

This is a lead-generation tool that people use a few times a year, so daily active users would be misleading. A visitor who gets one great report and never returns is a success.

## North Star

**Qualified reports per week**: saved reports with at least $1,000 a month of identified savings, from distinct email addresses. It captures the two things the business needs at once: a real user with a meaningful problem and a contact Meterline can talk to. It also rises only if the numbers are credible, because people who do not trust the report will not leave their email.

## Three input metrics

1. **Report completion rate**: visitors who press "Show my savings" divided by visitors. If this is low, the form is too hard. This is where the plain-English box helps most.
2. **Save rate**: saved reports divided by reports generated. It measures trust and the value of the email offer.
3. **Share loop rate**: new reports started by visitors arriving through a shared link divided by shared link views. A value above 0.3 means the growth loop pays for itself.

## What I would instrument first

Events, no personal data: page view, intake box used, intake succeeded or fell back to manual, report generated (with savings band and verdict), share link copied, shared link viewed, lead saved (with spend band and "wants call"), call booked. Then one funnel dashboard with these steps. The intake fallback rate is a free signal of how often the AI feature fails.

## What would make me change direction

- Report completion under 15% after 500 visitors: simplify the form to three questions and rely on usage-CSV import.
- Save rate under 5% after 500 reports: users do not trust or need the report. Test paid-less alternatives (a downloadable PDF or a Slack digest) before building more.
- Fewer than 1 in 20 high-savings leads accepting a call: the tool attracts people who are curious but not buyers. Shift targeting to the Meterline gateway channel and teams over $10k a month.
- Practitioners keep saying "a dollar number alone is not enough" (a real piece of feedback I got): if reports are not trusted without proof, add before-and-after output comparison (the bonus spot-check) before adding anything else.
