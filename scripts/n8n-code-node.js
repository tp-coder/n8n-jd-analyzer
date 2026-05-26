// Pull data from each upstream node by name - robust against Merge output shape

const extracted = $('Extract JD').item.json.output[0].content[0].text;
const scoreData = $('Score Fit').item.json.output[0].content[0].text;
const flagData = $('Flag Risks').item.json.output[0].content[0].text;

const renderList = (arr) =>
    (arr || []).length === 0
    ? '_None listed._'
    : (arr || []).map(item => `- ${item}`).join('\n');

const renderFlags = (arr) => {
    const filtered = (arr || []).filter(item => item.evidence);
    return filtered.length === 0
    ? '_None._'
    : filtered.map((item) => `- **${item.issue}** - \`${item.evidence}\``).join('\n');
}

const md = `# JD Analysis: ${extracted.title || 'Untitled'} @ ${extracted.company || 'Unkown'}

## Snapshot
- **Title:** ${extracted.title || '-'}
- **Company:** ${extracted.company || '-'}
- **Seniority:** ${extracted.seniority || '-'}
- **Location:** ${extracted.location || '-'} (${extracted.remote_stance || '-'})
- **Stack:** ${(extracted.stack ||[]).join(', ') || '-'}
- **Comp disclosed:** ${extracted.comp_disclosed || 'not stated'}

## Fit score: ${scoreData.total}/50

<table border="1" cellpadding="6" cellspacing="0">
    <thead><tr><th>Dimension</th><th>Score</th><th>Rationale</th></tr></thead>
    <tbody>
        <tr><td>Stack fit</td><td>${scoreData.scores.stack_fit}/10</td><td>${scoreData.rationale.stack_fit}</td></tr>
        <tr><td>Seniority fit</td><td>${scoreData.scores.seniority_fit}/10</td><td>${scoreData.rationale.seniority_fit}</td></tr>
        <tr><td>Location fit</td><td>${scoreData.scores.location_fit}/10</td><td>${scoreData.rationale.location_fit}</td></tr>
        <tr><td>LLM-apps alignment</td><td>${scoreData.scores.llm_apps_alignment}/10</td><td>${scoreData.rationale.llm_apps_alignment}</td></tr>
        <tr><td>Team shape fit</td><td>${scoreData.scores.team_shape_fit}/10</td><td>${scoreData.rationale.team_shape_fit}</td></tr>
    </tbody>
</table>

## Yellow flags
${renderFlags(flagData.yellow_flags)}

## Red flags
${renderFlags(flagData.red_flags)}

## Must-haves
${renderList(extracted.must_haves)}

## Nice-to-haves
${renderList(extracted.nice_to_haves)}

## Hiring process
${renderList(extracted.hiring_process)}
`;

return [{ json: { markdown: md } }];
