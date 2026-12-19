const starters = [
  {
    name: 'Project briefing',
    subject: '{{Project}} · Update for {{Date}}',
    body: `Hi {{Name}},

Here’s where we stand on {{Project}}. {{Status}}

What changed
{{Progress}}

What’s next
{{Next steps}}

Could you {{Request}} by {{Deadline}}? That will help us keep the next milestone on track.

Thanks,
{{Signature}}`
  },
  {
    name: 'After a meeting',
    subject: '{{Topic}} · Decisions and next steps',
    body: `Hi {{Name}},

Thanks for taking the time to discuss {{Topic}}. We agreed to {{Decision}}.

I’ll {{My action}} by {{Date}}. Could you {{Their action}} by {{Deadline}}?

If I missed anything, please reply with a correction so we can work from the same plan.

Best,
{{Signature}}`
  },
  {
    name: 'Job application',
    subject: 'Application for {{Role}} at {{Company}} · {{Signature}}',
    body: `Dear {{Name}},

I’m applying for the {{Role}} position at {{Company}}. What drew me to this role is {{Motivation}}.

In my work on {{Project}}, I {{Achievement}}. I’d bring that experience to your team, particularly to help with {{Team goal}}.

You can see an example of my work here: {{Portfolio link}}

Would you be open to a short conversation about what you’d like the person in this role to accomplish first?

Best regards,
{{Signature}}`
  },
  {
    name: 'Personal outreach',
    subject: 'An idea for {{Company}}',
    body: `Hi {{Name}},

I came across {{Observation}} and thought of a way to help {{Company}} with {{Goal}}.

My suggestion is to {{Idea}}. I’ve tried a similar approach before, and {{Result}}.

Would it be useful if I sent over a short outline of how this could work for your team?

Best,
{{Signature}}`
  },
  {
    name: 'Gentle reminder',
    subject: 'Quick follow-up on {{Topic}}',
    body: `Hi {{Name}},

I’m following up on {{Topic}}. Could you {{Request}} by {{Deadline}}?

That would give me enough time to {{Next step}}. If the timing is tight, let me know what works better for you.

Thanks,
{{Signature}}`
  },
  {
    name: 'Request feedback',
    subject: 'Feedback on {{Project}} by {{Deadline}}',
    body: `Hi {{Name}},

I’ve shared the latest version of {{Project}} here:
{{Link}}

I’d particularly appreciate your perspective on one question: {{Question}}

A few comments by {{Deadline}} would help me decide what to change before the next version.

Thank you,
{{Signature}}`
  }
];

const placeholder = /{{\s*([\w -]+?)\s*}}/g;
function fieldNames(text) {
  return [...new Set(Array.from(text.matchAll(placeholder), match => match[1].trim()).filter(Boolean))];
}

function personalize(text, values) {
  return text.replace(placeholder, (original, name) => values.get(name.trim())?.trim() || original);
}
